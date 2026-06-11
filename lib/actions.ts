'use server'

import { prisma } from './prisma'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import fs from 'fs/promises'
import path from 'path'

// Normalize Persian/Arabic digits to ASCII so phone validation + DB never break on RTL keyboards
function normalizeDigits(input: string | null | undefined): string {
  if (!input) return ''
  return String(input)
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString())
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString())
    .trim()
}

// ============== DEFAULT PRICE CONFIG (internal to server actions module - 'use server' only allows exporting async fns) ==============
const DEFAULT_PRICE_CONFIG = {
  mdf16mmPrice: 920000,
  mdf18mmPrice: 1050000,
  pvcSheetPrice: 680000,
  laborCabinetPerM2: 1350000,
  laborWardrobePerM2: 980000,
  singleDoorExtra: 420000,
  drawerExtra: 310000,
  softCloseExtra: 85000,
  designPremium: 1.18,
  minimumPrice: 8500000,
}

// ============== TYPES ==============
export type OrderStatus = 'NEW' | 'REVIEWING' | 'IN_PROGRESS' | 'COMPLETED' | 'DELIVERED'

export type OrderType = 'cabinet' | 'service'

export interface CabinetOrderDetails {
  projectType: string
  length: number
  width?: number
  material: string
  design: string
  doors: number
  drawers: number
  hasSoftClose: boolean
  hasPremiumDesign?: boolean
  calculatedPrice: number
  breakdown?: Record<string, number>
}

export interface ServiceOrderDetails {
  service: string
  area?: number
  quantity?: number
  notes?: string
}

// ============== SCHEMAS ==============
const OrderSchema = z.object({
  customerName: z.string().min(2, 'نام و نام خانوادگی الزامی است'),
  phone: z.string().min(10, 'شماره تماس معتبر وارد کنید').regex(/^[\d\s+]+$/, 'فقط عدد وارد کنید'),
  address: z.string().optional(),
  type: z.enum(['cabinet', 'service']),
  notes: z.string().optional(),
  // details will be validated on client mostly, passed as JSON string
  details: z.any(),
  estimatedPrice: z.number().optional(),
})

const StatusUpdateSchema = z.object({
  id: z.string(),
  status: z.enum(['NEW', 'REVIEWING', 'IN_PROGRESS', 'COMPLETED', 'DELIVERED']),
  adminNotes: z.string().optional(),
})

// ============== PRICE CALCULATION (uses DB config with safe fallback) ==============
export async function calculatePrice(input: {
  projectType: string
  length: number
  material: string
  doors: number
  drawers: number
  hasSoftClose: boolean
  hasPremiumDesign?: boolean
}) {
  let config = DEFAULT_PRICE_CONFIG
  try {
    const dbConfig = await prisma.priceConfig.findUnique({ where: { id: 'config' } })
    if (dbConfig) config = dbConfig as any
  } catch (e) {
    // DB not ready / not seeded yet - estimator still works with defaults
    console.warn('Price config from DB unavailable, using defaults for calculation.')
  }

  const {
    mdf16mmPrice, mdf18mmPrice, laborCabinetPerM2, laborWardrobePerM2,
    singleDoorExtra, drawerExtra, softCloseExtra, designPremium, minimumPrice
  } = config

  let materialPricePerM2 = mdf16mmPrice
  if (input.material.includes('۱۸')) materialPricePerM2 = mdf18mmPrice

  // Approximate surface area. For kitchen we use length (linear meters) × typical depth 0.65 + height factor
  // For simplicity and transparency we calculate "effective area"
  const depthFactor = 0.72 // typical
  const heightFactor = 1.1
  const area = Math.max(1.2, input.length * depthFactor * heightFactor)

  let labor = laborCabinetPerM2
  if (input.projectType.includes('کمد')) labor = laborWardrobePerM2

  let price = area * (materialPricePerM2 * 0.6 + labor) // material is only for visible surfaces roughly

  // Add-ons
  price += input.doors * singleDoorExtra
  price += input.drawers * drawerExtra
  if (input.hasSoftClose) price += (input.doors + input.drawers) * softCloseExtra * 0.6

  // Design premium
  if (input.hasPremiumDesign) price = price * designPremium

  // Minimum
  price = Math.max(price, minimumPrice)

  // Round nicely
  price = Math.round(price / 100000) * 100000

  return {
    price,
    breakdown: {
      area: Math.round(area * 100) / 100,
      materialBase: Math.round(area * materialPricePerM2 * 0.6),
      labor: Math.round(area * labor),
      doors: input.doors * singleDoorExtra,
      drawers: input.drawers * drawerExtra,
      softClose: input.hasSoftClose ? Math.round((input.doors + input.drawers) * softCloseExtra * 0.6) : 0,
    }
  }
}

// ============== CREATE ORDER ==============
export async function createOrder(formData: FormData) {
  const raw = {
    customerName: (formData.get('customerName') as string || '').trim(),
    phone: normalizeDigits(formData.get('phone') as string),
    address: formData.get('address') as string | undefined,
    type: formData.get('type') as OrderType,
    notes: formData.get('notes') as string | undefined,
    details: JSON.parse((formData.get('details') as string) || '{}'),
    estimatedPrice: formData.get('estimatedPrice') ? Number(formData.get('estimatedPrice')) : undefined,
  }

  const parsed = OrderSchema.safeParse(raw)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const order = await prisma.order.create({
      data: {
        customerName: parsed.data.customerName,
        phone: parsed.data.phone,
        address: parsed.data.address?.trim() || null,
        type: parsed.data.type,
        details: parsed.data.details,
        estimatedPrice: parsed.data.estimatedPrice,
        notes: parsed.data.notes?.trim() || null,
        status: 'NEW',
      },
    })

    revalidatePath('/admin')
    revalidatePath('/admin/orders')

    return {
      success: true,
      orderId: order.id,
      ref: 'FRZ-' + order.id.slice(0, 8).toUpperCase(),
    }
  } catch (e) {
    console.error('createOrder error:', e)
    return { success: false, error: 'خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.' }
  }
}

// ============== ADMIN: UPDATE ORDER STATUS ==============
export async function updateOrderStatus(id: string, status: OrderStatus, adminNotes?: string) {
  const parsed = StatusUpdateSchema.safeParse({ id, status, adminNotes })
  if (!parsed.success) return { success: false, error: 'داده نامعتبر' }

  try {
    await prisma.order.update({
      where: { id },
      data: {
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes || undefined,
      },
    })
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    return { success: false, error: 'خطا در به‌روزرسانی' }
  }
}

// ============== ADMIN: LIST ORDERS ==============
export async function getOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
}

// ============== ADMIN PRODUCTS ==============
const ProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  price: z.coerce.number().min(100000),
  image: z.string().url().or(z.string().startsWith('/')),
  description: z.string().min(10),
  specs: z.string().min(5),
  category: z.string().optional(),
  inStock: z.boolean().default(true),
})

export async function getProducts() {
  return prisma.product.findMany({ orderBy: { createdAt: 'desc' } })
}

export async function createOrUpdateProduct(formData: FormData) {
  const id = (formData.get('id') as string) || ''
  const rawData = {
    name: (formData.get('name') as string || '').trim(),
    slug: (formData.get('slug') as string || '').trim(),
    price: formData.get('price'),
    image: (formData.get('image') as string || '').trim(),
    description: (formData.get('description') as string || '').trim(),
    specs: (formData.get('specs') as string || '').trim(),
    category: (formData.get('category') as string || '').trim() || null,
    inStock: formData.get('inStock') === 'on',
  }

  const parsed = ProductSchema.safeParse(rawData)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message }

  try {
    if (id) {
      // Reliable update by id (supports changing slug too)
      await prisma.product.update({ where: { id }, data: parsed.data as any })
    } else {
      const existing = await prisma.product.findUnique({ where: { slug: parsed.data.slug } })
      if (existing) {
        await prisma.product.update({ where: { slug: parsed.data.slug }, data: parsed.data as any })
      } else {
        await prisma.product.create({ data: parsed.data as any })
      }
    }
    revalidatePath('/admin')
    revalidatePath('/shop')
    return { success: true }
  } catch (e: any) {
    console.error('createOrUpdateProduct error:', e)
    const msg = e?.code === 'P2002' ? 'اسلاگ تکراری است' : 'خطا در ذخیره محصول'
    return { success: false, error: msg }
  }
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } }).catch(() => {})
  revalidatePath('/admin')
  revalidatePath('/shop')
  return { success: true }
}

// ============== SERVICES ==============
export async function getServices() {
  return prisma.service.findMany({ orderBy: { title: 'asc' } })
}

export async function createOrUpdateService(formData: FormData) {
  const id = (formData.get('id') as string) || ''
  const data: any = {
    title: (formData.get('title') as string || '').trim(),
    slug: (formData.get('slug') as string || '').trim(),
    description: (formData.get('description') as string || '').trim(),
    priceNote: (formData.get('priceNote') as string) || null,
    image: (formData.get('image') as string) || '/images/service-kitchen.jpg',
    ctaText: (formData.get('ctaText') as string) || 'ثبت سفارش این خدمت',
  }

  if (!data.title || !data.slug || !data.description) {
    return { success: false, error: 'عنوان، اسلاگ و توضیحات الزامی هستند' }
  }

  try {
    if (id) {
      await prisma.service.update({ where: { id }, data })
    } else {
      const existing = await prisma.service.findUnique({ where: { slug: data.slug } })
      if (existing) {
        await prisma.service.update({ where: { slug: data.slug }, data })
      } else {
        await prisma.service.create({ data })
      }
    }
    revalidatePath('/admin')
    revalidatePath('/services')
    return { success: true }
  } catch (e: any) {
    console.error('createOrUpdateService error:', e)
    return { success: false, error: 'خطا در ذخیره خدمت' }
  }
}

export async function deleteService(id: string) {
  await prisma.service.delete({ where: { id } }).catch(() => {})
  revalidatePath('/admin')
  revalidatePath('/services')
  return { success: true }
}

// ============== PORTFOLIO ==============
export async function getPortfolio() {
  return prisma.portfolioItem.findMany({ orderBy: { createdAt: 'desc' } })
}

export async function createPortfolioItem(formData: FormData) {
  const id = (formData.get('id') as string) || ''
  const data = {
    title: (formData.get('title') as string || '').trim(),
    category: (formData.get('category') as string || '').trim(),
    image: (formData.get('image') as string || '').trim(),
    description: (formData.get('description') as string) || null,
  }
  if (!data.title || !data.category || !data.image) return { success: false, error: 'همه فیلدها الزامی است' }

  try {
    if (id) {
      await prisma.portfolioItem.update({ where: { id }, data })
    } else {
      await prisma.portfolioItem.create({ data })
    }
    revalidatePath('/admin')
    revalidatePath('/samples')
    return { success: true }
  } catch (e) {
    console.error('createPortfolioItem error:', e)
    return { success: false, error: 'خطا در ذخیره نمونه‌کار (عنوان تکراری؟)' }
  }
}

export async function deletePortfolioItem(id: string) {
  await prisma.portfolioItem.delete({ where: { id } }).catch(() => {})
  revalidatePath('/admin')
  revalidatePath('/samples')
  return { success: true }
}

// ============== ARTICLES ==============
export async function getArticles(publishedOnly = false) {
  return prisma.article.findMany({
    where: publishedOnly ? { published: true } : {},
    orderBy: { createdAt: 'desc' },
  })
}

export async function getArticleBySlug(slug: string) {
  return prisma.article.findUnique({ where: { slug } })
}

export async function createOrUpdateArticle(formData: FormData) {
  const id = (formData.get('id') as string) || ''
  const data: any = {
    title: (formData.get('title') as string || '').trim(),
    slug: (formData.get('slug') as string || '').trim(),
    excerpt: (formData.get('excerpt') as string || '').trim(),
    content: (formData.get('content') as string || '').trim(),
    image: (formData.get('image') as string) || null,
    published: formData.get('published') === 'on',
  }

  if (!data.title || !data.slug || !data.excerpt || !data.content) {
    return { success: false, error: 'عنوان، اسلاگ، خلاصه و محتوا الزامی هستند' }
  }

  try {
    if (id) {
      await prisma.article.update({ where: { id }, data })
    } else {
      const existing = await prisma.article.findUnique({ where: { slug: data.slug } })
      if (existing) {
        await prisma.article.update({ where: { slug: data.slug }, data })
      } else {
        await prisma.article.create({ data })
      }
    }
    revalidatePath('/admin')
    revalidatePath('/articles')
    return { success: true }
  } catch (e: any) {
    console.error('createOrUpdateArticle error:', e)
    const msg = e?.code === 'P2002' ? 'اسلاگ تکراری است' : 'خطا در ذخیره مقاله (اسلاگ تکراری؟)'
    return { success: false, error: msg }
  }
}

export async function deleteArticle(id: string) {
  await prisma.article.delete({ where: { id } }).catch(() => {})
  revalidatePath('/admin')
  revalidatePath('/articles')
  return { success: true }
}

// ============== PRICE SETTINGS ==============
export async function getPriceConfig() {
  try {
    const cfg = await prisma.priceConfig.findUnique({ where: { id: 'config' } })
    return cfg || DEFAULT_PRICE_CONFIG
  } catch {
    return DEFAULT_PRICE_CONFIG
  }
}

export async function updatePriceConfig(formData: FormData) {
  const data: any = {}
  const fields = ['mdf16mmPrice', 'mdf18mmPrice', 'pvcSheetPrice', 'laborCabinetPerM2', 'laborWardrobePerM2',
    'singleDoorExtra', 'drawerExtra', 'softCloseExtra', 'designPremium', 'minimumPrice']

  for (const f of fields) {
    const val = formData.get(f)
    if (val) data[f] = parseFloat(val as string)
  }

  try {
    // upsert so first-time admin save works even if row missing (no prior seed)
    await prisma.priceConfig.upsert({
      where: { id: 'config' },
      update: data,
      create: { id: 'config', ...DEFAULT_PRICE_CONFIG, ...data },
    })
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    return { success: false, error: 'خطا در ذخیره تنظیمات' }
  }
}

// ============== IMAGE UPLOAD (for admin forms - saves to public/uploads so images are immediately visible) ==============
export async function uploadAdminImage(formData: FormData) {
  try {
    const file = formData.get('file') as File | null
    if (!file) return { success: false, error: 'فایلی انتخاب نشده' }
    if (!file.type.startsWith('image/')) return { success: false, error: 'فقط فایل تصویر مجاز است' }
    if (file.size > 5 * 1024 * 1024) return { success: false, error: 'حجم تصویر حداکثر ۵ مگابایت' }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const ext = safeName.includes('.') ? safeName.split('.').pop()!.toLowerCase() : 'jpg'
    const filename = `admin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadsDir, { recursive: true })

    const filePath = path.join(uploadsDir, filename)
    await fs.writeFile(filePath, buffer)

    return { success: true, url: `/uploads/${filename}` }
  } catch (e) {
    console.error('uploadAdminImage error:', e)
    return { success: false, error: 'خطا در آپلود تصویر' }
  }
}
