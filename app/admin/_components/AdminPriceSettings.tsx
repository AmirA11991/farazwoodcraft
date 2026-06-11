'use client'

import { useTransition } from 'react'
import { updatePriceConfig } from '@/lib/actions'
import { toast } from 'sonner'

type PriceConfig = {
  mdf16mmPrice: number
  mdf18mmPrice: number
  pvcSheetPrice: number
  laborCabinetPerM2: number
  laborWardrobePerM2: number
  singleDoorExtra: number
  drawerExtra: number
  softCloseExtra: number
  designPremium: number
  minimumPrice: number
} | null

export default function AdminPriceSettings({ initialConfig }: { initialConfig: PriceConfig }) {
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)

    startTransition(async () => {
      const res = await updatePriceConfig(fd)
      if (res.success) {
        toast.success('تنظیمات قیمت به‌روزرسانی شد')
      } else {
        toast.error(res.error || 'خطا')
      }
    })
  }

  // Always have values (sensible defaults when DB not seeded yet)
  const defaults = { mdf16mmPrice: 920000, mdf18mmPrice: 1050000, pvcSheetPrice: 680000, laborCabinetPerM2: 1350000, laborWardrobePerM2: 980000, singleDoorExtra: 420000, drawerExtra: 310000, softCloseExtra: 85000, designPremium: 1.18, minimumPrice: 8500000 }
  const c = { ...defaults, ...(initialConfig || {}) } as any

  return (
    <form onSubmit={handleSubmit} className="card p-7 rounded-3xl grid md:grid-cols-2 gap-x-8 gap-y-5 text-sm">
      {[
        ['mdf16mmPrice', 'قیمت MDF ۱۶mm (هر متر)', c.mdf16mmPrice],
        ['mdf18mmPrice', 'قیمت MDF ۱۸mm (هر متر)', c.mdf18mmPrice],
        ['pvcSheetPrice', 'قیمت روکش PVC (هر متر)', c.pvcSheetPrice],
        ['laborCabinetPerM2', 'دستمزد کابینت (هر متر)', c.laborCabinetPerM2],
        ['laborWardrobePerM2', 'دستمزد کمد (هر متر)', c.laborWardrobePerM2],
        ['singleDoorExtra', 'هزینه هر درب اضافه', c.singleDoorExtra],
        ['drawerExtra', 'هزینه هر کشو اضافه', c.drawerExtra],
        ['softCloseExtra', 'هزینه هر مکانیزم آرام‌بند', c.softCloseExtra],
        ['designPremium', 'ضریب طراحی پریمیوم (۱.۱۸ = +۱۸٪)', c.designPremium],
        ['minimumPrice', 'حداقل قیمت سفارش', c.minimumPrice],
      ].map(([name, label, value]) => (
        <div key={name as string}>
          <label className="label">{label}</label>
          <input 
            type="number" 
            step="0.01" 
            name={name as string} 
            defaultValue={value} 
            className="input" 
          />
        </div>
      ))}

      <div className="md:col-span-2 pt-3">
        <button disabled={isPending} type="submit" className="btn btn-accent w-full">
          {isPending ? 'در حال ذخیره...' : 'ذخیره تنظیمات قیمت'}
        </button>
        <p className="text-center text-xs mt-3 text-[#737373]">تغییرات بلافاصله در فرم تخمین قیمت اعمال می‌شود.</p>
      </div>
    </form>
  )
}
