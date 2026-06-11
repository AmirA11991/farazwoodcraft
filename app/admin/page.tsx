import { prisma } from '@/lib/prisma'
import { getOrders, getPriceConfig } from '@/lib/actions'
import AdminTabs from './_components/AdminTabs'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  let orders: any[] = []
  let products: any[] = []
  let services: any[] = []
  let portfolio: any[] = []
  let articles: any[] = []
  let priceConfig: any = null

  try {
    const [o, p, s, pf, a, pc] = await Promise.all([
      getOrders(),
      prisma.product.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.service.findMany(),
      prisma.portfolioItem.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.article.findMany({ orderBy: { createdAt: 'desc' } }),
      getPriceConfig(),
    ])
    orders = o
    products = p
    services = s
    portfolio = pf
    articles = a
    priceConfig = pc
  } catch (e) {
    console.warn('Admin dashboard: DB not connected yet.')
  }

  const stats = {
    totalOrders: orders.length,
    newOrders: orders.filter(o => o.status === 'NEW').length,
    inProgress: orders.filter(o => o.status === 'IN_PROGRESS' || o.status === 'REVIEWING').length,
    products: products.length,
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">داشبورد مدیریت</h1>
        <p className="text-[#a3a3a3] mt-1">مدیریت سفارش‌ها، محصولات، خدمات، مقالات و تنظیمات</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="card p-5 rounded-2xl">
          <div className="text-xs text-[#737373]">کل سفارش‌ها</div>
          <div className="text-4xl font-semibold tabular-nums mt-1">{stats.totalOrders}</div>
        </div>
        <div className="card p-5 rounded-2xl">
          <div className="text-xs text-[#737373]">جدید</div>
          <div className="text-4xl font-semibold tabular-nums mt-1 text-[#93c5fd]">{stats.newOrders}</div>
        </div>
        <div className="card p-5 rounded-2xl">
          <div className="text-xs text-[#737373]">در حال انجام</div>
          <div className="text-4xl font-semibold tabular-nums mt-1 text-[#fcd34d]">{stats.inProgress}</div>
        </div>
        <div className="card p-5 rounded-2xl">
          <div className="text-xs text-[#737373]">محصولات</div>
          <div className="text-4xl font-semibold tabular-nums mt-1">{stats.products}</div>
        </div>
      </div>

      {/* Tabbed sections - completely separated, clean UX */}
      <AdminTabs
        orders={orders}
        products={products}
        services={services}
        portfolio={portfolio}
        articles={articles}
        priceConfig={priceConfig}
      />
    </div>
  )
}
