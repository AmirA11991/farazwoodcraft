'use client'

import { useState, useTransition } from 'react'
import { createOrUpdateProduct, deleteProduct, uploadAdminImage } from '@/lib/actions'
import { formatPrice } from '@/lib/utils'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/Modal'

type Product = {
  id: string
  name: string
  slug: string
  price: number
  image: string
  description: string
  specs: string
  category: string | null
  inStock: boolean
}

export default function AdminProducts({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts)
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [formImage, setFormImage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isPending, startTransition] = useTransition()

  function openEdit(p: Partial<Product> | null) {
    setEditing(p || {})
    setFormImage(p?.image || '')
  }

  async function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await uploadAdminImage(fd)
    setIsUploading(false)
    if (res.success && res.url) {
      setFormImage(res.url)
      toast.success('تصویر آپلود شد')
    } else {
      toast.error(res.error || 'آپلود ناموفق')
    }
    // reset file input
    e.target.value = ''
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    // ensure latest image (from upload or manual)
    if (formImage) fd.set('image', formImage)

    startTransition(async () => {
      const res = await createOrUpdateProduct(fd)
      if (res.success) {
        toast.success('محصول ذخیره شد')
        window.location.reload()
      } else {
        toast.error(res.error || 'خطا')
      }
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('حذف شود؟')) return
    startTransition(async () => {
      await deleteProduct(id)
      setProducts(p => p.filter(x => x.id !== id))
      toast.success('حذف شد')
    })
  }

  return (
    <>
      <button onClick={() => openEdit({})} className="btn btn-secondary text-xs mb-4">+ محصول جدید</button>

      <div className="space-y-3 text-sm">
        {products.map(p => (
          <div key={p.id} className="card p-4 flex gap-4 items-start rounded-2xl">
            <div className="w-16 h-16 bg-zinc-900 rounded-xl overflow-hidden flex-shrink-0">
              <img src={p.image} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-[#a3a3a3] truncate">{p.slug} • {formatPrice(p.price)}</div>
            </div>
            <div className="flex gap-2 text-xs shrink-0 pt-1">
              <button onClick={() => openEdit(p)} className="hover:text-white text-[#a3a3a3]">ویرایش</button>
              <button onClick={() => handleDelete(p.id)} className="hover:text-red-400 text-[#a3a3a3]">حذف</button>
            </div>
          </div>
        ))}
        {products.length === 0 && <div className="text-[#737373] text-xs">محصولی وجود ندارد.</div>}
      </div>

      <Modal open={!!editing} onClose={() => { setEditing(null); setFormImage('') }} title={editing?.id ? 'ویرایش محصول' : 'محصول جدید'}>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {editing?.id && <input type="hidden" name="id" value={editing.id} />}
          <div>
            <label className="label">نام محصول</label>
            <input name="name" defaultValue={editing?.name} className="input" required />
          </div>
          <div>
            <label className="label">اسلاگ (انگلیسی-خط‌دار، یکتا)</label>
            <input name="slug" defaultValue={editing?.slug} placeholder="مثال: dining-table-oak" className="input" required />
            <p className="text-[10px] text-[#737373] mt-1">برای محصول جدید الزامی است. برای ویرایش می‌توانید تغییر دهید (مراقب لینک‌ها باشید).</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">قیمت (تومان)</label>
              <input name="price" type="number" defaultValue={editing?.price} className="input" required />
            </div>
            <div>
              <label className="label">دسته‌بندی</label>
              <input name="category" defaultValue={editing?.category || ''} className="input" />
            </div>
          </div>
          <div>
            <label className="label">تصویر محصول</label>
            <div className="flex gap-2">
              <input 
                name="image" 
                value={formImage} 
                onChange={(e) => setFormImage(e.target.value)} 
                className="input flex-1" 
                placeholder="URL یا بعد از آپلود پر می‌شود" 
                required 
              />
              <label className="btn btn-secondary text-xs cursor-pointer whitespace-nowrap flex items-center">
                {isUploading ? 'در حال آپلود...' : 'آپلود تصویر'}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} disabled={isUploading} />
              </label>
            </div>
            <p className="text-[10px] text-[#737373] mt-1">می‌توانید URL مستقیم بگذارید یا فایل آپلود کنید (در /uploads ذخیره می‌شود و همیشه قابل مشاهده است).</p>
            {formImage && (
              <div className="mt-2 w-24 h-16 rounded overflow-hidden border border-[#333]">
                <img src={formImage} className="w-full h-full object-cover" alt="preview" />
              </div>
            )}
          </div>
          <div>
            <label className="label">توضیحات</label>
            <textarea name="description" defaultValue={editing?.description} className="textarea" required />
          </div>
          <div>
            <label className="label">مشخصات (هر خط یک مورد)</label>
            <textarea name="specs" defaultValue={editing?.specs} className="textarea" required />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" name="inStock" defaultChecked={editing?.inStock ?? true} className="accent-[#c5a26f]" id="inStock" />
            <label htmlFor="inStock" className="text-sm">موجود در انبار</label>
          </div>

          <button type="submit" disabled={isPending || isUploading} className="btn btn-primary w-full mt-2">ذخیره محصول</button>
        </form>
      </Modal>
    </>
  )
}
