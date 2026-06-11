'use client'

import { useState, useTransition } from 'react'
import { createPortfolioItem, deletePortfolioItem, uploadAdminImage } from '@/lib/actions'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/Modal'

type Item = {
  id: string
  title: string
  category: string
  image: string
  description: string | null
}

export default function AdminPortfolio({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState(initialItems)
  const [editing, setEditing] = useState<Partial<Item> | null>(null)
  const [formImage, setFormImage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isPending, startTransition] = useTransition()

  function openEdit(item: Partial<Item> | null) {
    setEditing(item || {})
    setFormImage(item?.image || '')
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
    e.target.value = ''
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (formImage) fd.set('image', formImage)
    startTransition(async () => {
      const res = await createPortfolioItem(fd)
      if (res.success) {
        toast.success(editing?.id ? 'نمونه کار به‌روزرسانی شد' : 'نمونه کار اضافه شد')
        window.location.reload()
      } else toast.error(res.error)
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('حذف؟')) return
    startTransition(async () => {
      await deletePortfolioItem(id)
      setItems(i => i.filter(x => x.id !== id))
      toast.success('حذف شد')
    })
  }

  return (
    <>
      <button onClick={() => openEdit({})} className="btn btn-secondary text-xs mb-4">+ نمونه کار جدید</button>

      <div className="grid grid-cols-1 gap-3">
        {items.map(item => (
          <div key={item.id} className="card p-4 rounded-2xl flex gap-4 text-sm">
            <img src={item.image} className="w-20 h-16 object-cover rounded-xl bg-black" alt="" />
            <div className="flex-1">
              <div className="font-medium">{item.title}</div>
              <div className="text-xs text-[#c5a26f]">{item.category}</div>
            </div>
            <div className="flex gap-3 text-xs pt-1">
              <button onClick={() => openEdit(item)} className="text-[#a3a3a3] hover:text-white">ویرایش</button>
              <button onClick={() => handleDelete(item.id)} className="text-[#a3a3a3] hover:text-red-400">حذف</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => { setEditing(null); setFormImage('') }} title="نمونه کار">
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {editing?.id && <input type="hidden" name="id" value={editing.id} />}
          <input name="title" defaultValue={editing?.title} placeholder="عنوان" className="input" required />
          <input name="category" defaultValue={editing?.category} placeholder="دسته‌بندی (کابینت آشپزخانه)" className="input" required />
          <div className="flex gap-2">
            <input name="image" value={formImage} onChange={e => setFormImage(e.target.value)} placeholder="آدرس تصویر (یا آپلود کنید)" className="input flex-1" required />
            <label className="btn btn-secondary text-xs cursor-pointer flex items-center">
              {isUploading ? '...' : 'آپلود'}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} disabled={isUploading} />
            </label>
          </div>
          {formImage && <div className="w-32 h-20 rounded overflow-hidden border"><img src={formImage} className="w-full h-full object-cover" /></div>}
          <textarea name="description" defaultValue={editing?.description || ''} placeholder="توضیح کوتاه" className="textarea" />
          <button disabled={isPending || isUploading} className="btn btn-primary w-full">ذخیره</button>
          <p className="text-[10px] text-[#737373]">آپلود تصویر آن را در پوشه uploads ذخیره می‌کند تا همیشه در سایت نمایش داده شود.</p>
        </form>
      </Modal>
    </>
  )
}
