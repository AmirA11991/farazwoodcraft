'use client'

import { useState, useTransition } from 'react'
import { createOrUpdateArticle, deleteArticle, uploadAdminImage } from '@/lib/actions'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/Modal'

type Article = {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  image: string | null
  published: boolean
}

export default function AdminArticles({ initialArticles }: { initialArticles: Article[] }) {
  const [articles, setArticles] = useState(initialArticles)
  const [editing, setEditing] = useState<Partial<Article> | null>(null)
  const [formImage, setFormImage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isPending, startTransition] = useTransition()

  function openEdit(a: Partial<Article> | null) {
    setEditing(a || { content: '# عنوان\n\nمتن مقاله...' })
    setFormImage(a?.image || '')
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
      const res = await createOrUpdateArticle(fd)
      if (res.success) {
        toast.success('مقاله ذخیره شد')
        window.location.reload()
      } else {
        toast.error(res.error || 'خطا')
      }
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('مقاله حذف شود؟')) return
    startTransition(async () => {
      await deleteArticle(id)
      setArticles(a => a.filter(x => x.id !== id))
      toast.success('حذف شد')
    })
  }

  return (
    <>
      <button onClick={() => openEdit({ content: '# عنوان\n\nمتن مقاله...' })} className="btn btn-secondary text-xs mb-4">+ مقاله جدید</button>

      <div className="space-y-3">
        {articles.map(a => (
          <div key={a.id} className="card p-4 rounded-2xl flex justify-between items-center text-sm gap-4">
            <div>
              <div className="font-medium">{a.title}</div>
              <div className="text-xs text-[#737373] line-clamp-1">{a.excerpt}</div>
            </div>
            <div className="flex gap-3 text-xs shrink-0">
              <button onClick={() => openEdit(a)} className="text-[#a3a3a3] hover:text-white">ویرایش</button>
              <button onClick={() => handleDelete(a.id)} className="text-red-400/80 hover:text-red-400">حذف</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => { setEditing(null); setFormImage('') }} title="ویرایش مقاله" className="max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {editing?.id && <input type="hidden" name="id" value={editing.id} />}
          <input name="title" defaultValue={editing?.title} placeholder="عنوان" className="input" required />
          <div className="grid grid-cols-2 gap-4">
            <input name="slug" defaultValue={editing?.slug} placeholder="اسلاگ (english-kebab)" className="input" required />
            <div className="flex gap-1">
              <input name="image" value={formImage} onChange={(e) => setFormImage(e.target.value)} placeholder="تصویر شاخص (URL)" className="input flex-1" />
              <label className="btn btn-secondary text-xs cursor-pointer flex items-center">
                {isUploading ? '...' : 'آپلود'}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} disabled={isUploading} />
              </label>
            </div>
          </div>
          {formImage && <div className="w-full max-w-[240px] aspect-video rounded overflow-hidden"><img src={formImage} className="w-full h-full object-cover" alt="" /></div>}
          <textarea name="excerpt" defaultValue={editing?.excerpt} placeholder="خلاصه کوتاه" className="textarea h-16" required />
          <div>
            <label className="label">محتوا (Markdown)</label>
            <textarea name="content" defaultValue={editing?.content} className="textarea font-mono text-xs h-64" required />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={editing?.published ?? true} className="accent-[#c5a26f]" /> منتشر شود
          </label>
          <button disabled={isPending || isUploading} className="btn btn-primary w-full">ذخیره مقاله</button>
          <p className="text-[11px] text-[#737373]">از Markdown برای فرمت‌دهی استفاده کنید (# عنوان، **bold**، لیست و غیره). تصویر آپلود شده در /uploads ذخیره و همیشه نمایش داده می‌شود.</p>
        </form>
      </Modal>
    </>
  )
}
