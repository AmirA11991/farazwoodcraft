'use client'

import { useState, useTransition } from 'react'
import { calculatePrice, createOrder } from '@/lib/actions'
import { formatPrice } from '@/lib/utils'
import { toast } from 'sonner'
import { Button } from './ui/Button'

interface CalcResult {
  price: number
  breakdown: Record<string, number>
}

const projectTypes = [
  'کابینت آشپزخانه',
  'کمد دیواری اتاق خواب',
  'کمد دیواری نوجوان',
  'کتابخانه و ویترین',
  'میز تلویزیون و کنسول',
]

const materials = [
  'MDF ۱۶ میلی‌متر',
  'MDF ۱۸ میلی‌متر',
]

export default function PriceEstimator() {
  const [projectType, setProjectType] = useState(projectTypes[0])
  const [length, setLength] = useState(3.5)
  const [material, setMaterial] = useState(materials[1])
  const [doors, setDoors] = useState(6)
  const [drawers, setDrawers] = useState(3)
  const [hasSoftClose, setHasSoftClose] = useState(true)
  const [hasPremium, setHasPremium] = useState(false)

  const [result, setResult] = useState<CalcResult | null>(null)
  const [isCalculating, startCalc] = useTransition()
  const [isSubmitting, startSubmit] = useTransition()

  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    address: '',
    notes: '',
  })

  async function handleCalculate() {
    startCalc(async () => {
      try {
        const res = await calculatePrice({
          projectType,
          length: Number(length),
          material,
          doors: Number(doors),
          drawers: Number(drawers),
          hasSoftClose,
          hasPremiumDesign: hasPremium,
        })
        setResult(res)
      } catch (e) {
        toast.error('خطا در محاسبه قیمت')
      }
    })
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault()

    if (!result) {
      toast.error('ابتدا قیمت را محاسبه کنید')
      return
    }
    if (!formData.customerName || !formData.phone) {
      toast.error('نام و شماره تماس الزامی است')
      return
    }

    const details = {
      projectType,
      length: Number(length),
      material,
      design: hasPremium ? 'لوکس / مدرن' : 'استاندارد',
      doors: Number(doors),
      drawers: Number(drawers),
      hasSoftClose,
      hasPremiumDesign: hasPremium,
      calculatedPrice: result.price,
      breakdown: result.breakdown,
    }

    const fd = new FormData()
    fd.append('customerName', formData.customerName)
    fd.append('phone', formData.phone)
    fd.append('address', formData.address)
    fd.append('type', 'cabinet')
    fd.append('notes', formData.notes)
    fd.append('details', JSON.stringify(details))
    fd.append('estimatedPrice', String(result.price))

    startSubmit(async () => {
      const res = await createOrder(fd)
      if (res.success) {
        toast.success(`سفارش شما با موفقیت ثبت شد. کد پیگیری: ${res.ref}`, { duration: 8000 })
        // Reset
        setResult(null)
        setFormData({ customerName: '', phone: '', address: '', notes: '' })
      } else {
        toast.error(res.error || 'خطا در ثبت سفارش')
      }
    })
  }

  return (
    <div className="grid lg:grid-cols-5 gap-8">
      {/* Form */}
      <div className="lg:col-span-3 card p-7 md:p-9">
        <h3 className="text-xl font-semibold mb-6">تخمین قیمت کابینت و کارهای چوبی</h3>

        <div className="space-y-5">
          <div>
            <label className="label">نوع پروژه</label>
            <select 
              value={projectType} 
              onChange={(e) => { setProjectType(e.target.value); setResult(null) }} 
              className="input"
            >
              {projectTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">طول کار (متر)</label>
              <input 
                type="number" step="0.1" min="1" max="12"
                value={length} 
                onChange={(e) => { setLength(parseFloat(e.target.value)); setResult(null) }} 
                className="input" 
              />
              <p className="text-[11px] mt-1 text-[#737373]">برای کابینت معمولاً طول دیوارها را وارد کنید</p>
            </div>
            <div>
              <label className="label">نوع متریال</label>
              <select value={material} onChange={(e) => {setMaterial(e.target.value); setResult(null)}} className="input">
                {materials.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">تعداد درب</label>
              <input type="number" min="0" value={doors} onChange={(e) => {setDoors(parseInt(e.target.value)); setResult(null)}} className="input" />
            </div>
            <div>
              <label className="label">تعداد کشو</label>
              <input type="number" min="0" value={drawers} onChange={(e) => {setDrawers(parseInt(e.target.value)); setResult(null)}} className="input" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-1">
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input 
                type="checkbox" 
                checked={hasSoftClose} 
                onChange={(e) => {setHasSoftClose(e.target.checked); setResult(null)}}
                className="accent-[#c5a26f] w-4 h-4" 
              />
              یراق‌آلات آرام‌بند (Soft Close)
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input 
                type="checkbox" 
                checked={hasPremium} 
                onChange={(e) => {setHasPremium(e.target.checked); setResult(null)}}
                className="accent-[#c5a26f] w-4 h-4" 
              />
              طراحی لوکس / پریمیوم (+۱۸٪)
            </label>
          </div>

          <Button 
            onClick={handleCalculate} 
            disabled={isCalculating} 
            className="w-full mt-2"
            variant="accent"
          >
            {isCalculating ? 'در حال محاسبه...' : 'محاسبه قیمت تقریبی'}
          </Button>
        </div>

        {/* Result */}
        {result && (
          <div className="mt-7 pt-6 border-t border-[#262626]">
            <div className="flex justify-between items-baseline">
              <div>
                <div className="text-xs text-[#a3a3a3]">قیمت تقریبی (با احتساب نصب)</div>
                <div className="price-display text-4xl font-semibold tabular-nums tracking-tighter mt-1 text-[#f4f1e9]">
                  {formatPrice(result.price)}
                </div>
              </div>
              <div className="text-right text-xs text-[#737373]">
                حداقل قیمت: {formatPrice(8500000)}
              </div>
            </div>

            <div className="mt-4 text-[13px] text-[#a3a3a3] grid grid-cols-2 gap-x-6 gap-y-1">
              <div>مساحت تقریبی: <span className="text-[#f5f5f5]">{result.breakdown.area} متر</span></div>
              <div>درب: <span className="text-[#f5f5f5]">{formatPrice(result.breakdown.doors)}</span></div>
              <div>کشو: <span className="text-[#f5f5f5]">{formatPrice(result.breakdown.drawers)}</span></div>
              {result.breakdown.softClose > 0 && (
                <div>آرام‌بند: <span className="text-[#f5f5f5]">{formatPrice(result.breakdown.softClose)}</span></div>
              )}
            </div>
            <p className="text-[11px] text-[#737373] mt-3 leading-snug">
              این قیمت تقریبی است. قیمت نهایی پس از بازدید و اندازه‌گیری دقیق اعلام می‌شود.
            </p>
          </div>
        )}
      </div>

      {/* Order Form */}
      <div className="lg:col-span-2">
        <form onSubmit={handleSubmitOrder} className="card p-7 md:p-8 sticky top-24">
          <h4 className="font-semibold mb-5">ثبت سفارش</h4>

          <div className="space-y-4">
            <div>
              <label className="label">نام و نام خانوادگی *</label>
              <input 
                name="customerName" 
                value={formData.customerName} 
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} 
                className="input" 
                required 
              />
            </div>
            <div>
              <label className="label">شماره تماس (واتساپ / تلگرام) *</label>
              <input 
                name="phone" 
                type="tel" 
                value={formData.phone} 
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                className="input" 
                placeholder="۰۹۱۲..." 
                required 
              />
            </div>
            <div>
              <label className="label">آدرس (اختیاری)</label>
              <input 
                name="address" 
                value={formData.address} 
                onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                className="input" 
              />
            </div>
            <div>
              <label className="label">توضیحات اضافی</label>
              <textarea 
                name="notes" 
                value={formData.notes} 
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })} 
                className="textarea" 
                placeholder="رنگ مورد نظر، سبک طراحی..."
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting || !result} 
            className="w-full mt-6"
            variant="primary"
          >
            {isSubmitting ? 'در حال ثبت...' : result ? 'ثبت سفارش و درخواست بازدید' : 'ابتدا قیمت را محاسبه کنید'}
          </Button>

          <p className="text-center text-[11px] mt-4 text-[#737373]">
            پس از ثبت سفارش، کارشناسان ما در اسرع وقت با شما تماس می‌گیرند.
          </p>
        </form>
      </div>
    </div>
  )
}
