'use client'

import { useState, useTransition } from 'react'
import { createOrUpdateService, deleteService, uploadAdminImage } from '@/lib/actions'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/Modal'

type Service = {
  id: string
  title: string
  slug: string
  description: string
  priceNote: string | null
  image: string | null
  ctaText: string | null
}

export default function AdminServices({ initialServices }: { initialServices: Service[] }) {
  const [services, setServices] = useState(initialServices)
  const [editing, setEditing] = useState<Partial<Service> | null>(null)
  const [formImage, setFormImage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isPending, startTransition] = useTransition()

  function openEdit(s: Partial<Service> | null) {
    setEditing(s || {})
    setFormImage(s?.image || '')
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
      const res = await createOrUpdateService(fd)
      if (res.success) {
        toast.success('ذخیره شد')
        window.location.reload()
      } else toast.error(res.error || 'خطا')
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('حذف خدمت؟')) return
    startTransition(async () => {
      await deleteService(id)
      setServices(s => s.filter(x => x.id !== id))
      toast.success('حذف شد')
    })
  }

  return (
    <>
      <button onClick={() => openEdit({})} className="btn btn-secondary text-xs mb-4">+ خدمت جدید</button>

      <div className="space-y-3 text-sm">
        {services.map(s => (
          <div key={s.id} className="card p-3 flex gap-3 rounded-2xl items-center">
            {s.image && <img src={s.image} className="w-16 h-12 object-cover rounded-xl bg-black shrink-0" alt="" />}
            <div className="flex-1 min-w-0">
              <div className="font-medium">{s.title}</div>
              <div className="text-xs text-[#a3a3a3] mt-0.5 line-clamp-1">{s.priceNote || s.description?.slice(0, 70)}</div>
            </div>
            <div className="flex gap-3 text-xs shrink-0">
              <button onClick={() => openEdit(s)} className="hover:text-white text-[#a3a3a3]">ویرایش</button>
              <button onClick={() => handleDelete(s.id)} className="hover:text-red-400 text-[#a3a3a3]">حذف</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => { setEditing(null); setFormImage('') }} title={editing?.id ? 'ویرایش خدمت' : 'خدمت جدید'}>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {editing?.id && <input type="hidden" name="id" value={editing.id} />}
          <div>
            <label className="label">عنوان</label>
            <input name="title" defaultValue={editing?.title} className="input" required />
          </div>
          <div>
            <label className="label">اسلاگ (مثال: kitchen-cabinet)</label>
            <input name="slug" defaultValue={editing?.slug} className="input" required />
          </div>
          <div>
            <label className="label">توضیحات کامل</label>
            <textarea name="description" defaultValue={editing?.description} className="textarea" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">یادداشت قیمت</label>
              <input name="priceNote" defaultValue={editing?.priceNote || ''} className="input" />
            </div>
            <div>
              <label className="label">متن دکمه</label>
              <input name="ctaText" defaultValue={editing?.ctaText || ''} className="input" />
            </div>
          </div>
          <div>
            <label className="label">تصویر</label>
            <div className="flex gap-2">
              <input name="image" value={formImage} onChange={e=>setFormImage(e.target.value)} defaultValue={editing?.image || ''} className="input flex-1" placeholder="/uploads/... یا URL" />
              <label className="btn btn-secondary text-xs cursor-pointer flex items-center">
                {isUploading ? '...' : 'آپلود'}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} disabled={isUploading} />
              </label>
            </div>
            {formImage && <div className="mt-1 w-28 h-16 rounded overflow-hidden border"><img src={formImage} className="w-full h-full object-cover"/></div>}
          </div>
          <button type="submit" disabled={isPending || isUploading} className="btn btn-primary w-full">ذخیره</button>
        </form>
      </Modal>
    </>
  )
}
