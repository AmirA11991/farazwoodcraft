'use client'

import { useState, useTransition } from 'react'
import { createOrder } from '@/lib/actions'
import { toast } from 'sonner'
import PriceEstimator from './PriceEstimator'

interface Service {
  id: string
  title: string
  priceNote?: string | null
}

interface OrderTabsProps {
  services: Service[]
}

const TAB_CABINET = 'cabinet'
const TAB_SERVICES = 'services'

export default function OrderTabs({ services }: OrderTabsProps) {
  const [activeTab, setActiveTab] = useState<'cabinet' | 'services'>(TAB_CABINET)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [formData, setFormData] = useState({ customerName: '', phone: '', notes: '' })
  const [isSubmitting, startSubmit] = useTransition()

  const serviceList: Service[] = services.length > 0 ? services : [
    { id: 'ds1', title: 'کابینت آشپزخانه MDF', priceNote: 'شروع از ۸,۵۰۰,۰۰۰ تومان به ازای هر متر طول' },
    { id: 'ds2', title: 'کمد دیواری و کمد لباس', priceNote: 'شروع از ۶,۸۰۰,۰۰۰ تومان به ازای متر مربع' },
    { id: 'ds3', title: 'روکش وکیوم (PVC ممبران)', priceNote: 'از ۴۵۰,۰۰۰ تومان به ازای هر متر مربع' },
    { id: 'ds4', title: 'میز ناهارخوری و مبلمان چوبی', priceNote: 'بسته به ابعاد - از ۱۲ میلیون تومان' },
  ]

  async function handleServiceSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!selectedService) {
      toast.error('لطفاً یک خدمت را انتخاب کنید')
      return
    }
    if (!formData.customerName.trim() || !formData.phone.trim()) {
      toast.error('نام و شماره تماس الزامی است')
      return
    }

    const fd = new FormData()
    fd.append('customerName', formData.customerName.trim())
    fd.append('phone', formData.phone.trim())
    fd.append('type', 'service')
    fd.append('notes', formData.notes.trim())
    fd.append('details', JSON.stringify({ service: selectedService.title, notes: formData.notes.trim() }))

    startSubmit(async () => {
      const res = await createOrder(fd)
      if (res.success) {
        toast.success(`سفارش خدمت شما ثبت شد. کد پیگیری: ${res.ref}`, { duration: 8000 })
        setFormData({ customerName: '', phone: '', notes: '' })
        setSelectedService(null)
      } else {
        toast.error(res.error || 'خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.')
      }
    })
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b border-[#262626] mb-8">
        <button
          onClick={() => setActiveTab(TAB_CABINET)}
          className={`px-6 py-3 text-sm font-medium tracking-tight border-b-2 transition-colors ${activeTab === TAB_CABINET
            ? 'border-[#c5a26f] text-white'
            : 'border-transparent text-[#a3a3a3] hover:text-[#d1d1d1]'
          }`}
        >
          کابینت و کارهای چوبی
        </button>
        <button
          onClick={() => setActiveTab(TAB_SERVICES)}
          className={`px-6 py-3 text-sm font-medium tracking-tight border-b-2 transition-colors ${activeTab === TAB_SERVICES
            ? 'border-[#c5a26f] text-white'
            : 'border-transparent text-[#a3a3a3] hover:text-[#d1d1d1]'
          }`}
        >
          سفارش کارهای خدماتی
        </button>
      </div>

      {/* CABINET TAB */}
      {activeTab === TAB_CABINET && (
        <div>
          <div className="mb-6">
            <div className="uppercase text-xs tracking-[1.5px] text-[#c5a26f]">تخمین دقیق قیمت</div>
            <h2 className="text-3xl font-semibold tracking-tight mt-1">محاسبه قیمت کابینت و کارهای چوبی</h2>
            <p className="text-[#a3a3a3] mt-2 text-sm max-w-xl">ابعاد، متریال و امکانات را وارد کنید. قیمت تقریبی (با نصب) نمایش داده می‌شود و می‌توانید مستقیم سفارش دهید.</p>
          </div>
          <PriceEstimator />
          <div className="mt-4 text-[11px] text-[#737373]">
            شماره تماس برای هماهنگی سریع: <a href="tel:09122809688" className="text-[#c5a26f] hover:underline">۰۹۱۲-۲۸۰۹۶۸۸</a>
          </div>
        </div>
      )}

      {/* SERVICES TAB */}
      {activeTab === TAB_SERVICES && (
        <div>
          <div className="mb-6">
            <div className="uppercase text-xs tracking-[1.5px] text-[#c5a26f]">خدمات تخصصی</div>
            <h2 className="text-3xl font-semibold tracking-tight mt-1">ثبت سفارش کارهای خدماتی</h2>
            <p className="text-[#a3a3a3] mt-2 text-sm">یکی از خدمات زیر را انتخاب کنید، سپس فرم را تکمیل نمایید. کارشناسان ما ظرف ۲۴ ساعت تماس می‌گیرند.</p>
          </div>

          {/* Service selector cards - clean, not stacked forms */}
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {serviceList.map((svc) => {
              const isSelected = selectedService?.id === svc.id
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelectedService(svc)}
                  className={`text-right card p-6 rounded-2xl border transition-all ${isSelected
                    ? 'border-[#c5a26f] ring-1 ring-[#c5a26f]/30'
                    : 'border-transparent hover:border-[#333]'
                  }`}
                >
                  <div className="font-semibold text-xl tracking-tight">{svc.title}</div>
                  {svc.priceNote && <div className="text-sm mt-1.5 text-[#c5a26f]">{svc.priceNote}</div>}
                  <div className="mt-4 text-xs text-[#a3a3a3]">{isSelected ? 'انتخاب شد ✓' : 'برای سفارش کلیک کنید ←'}</div>
                </button>
              )
            })}
          </div>

          {/* Unified service order form */}
          <div className="card p-7 md:p-8 rounded-3xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-lg">فرم ثبت درخواست خدمت</h3>
                {selectedService && (
                  <div className="text-[#c5a26f] text-sm mt-0.5">{selectedService.title}</div>
                )}
              </div>
              {!selectedService && <div className="text-xs text-[#737373]">ابتدا یک خدمت را از بالا انتخاب کنید</div>}
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label">نام و نام خانوادگی *</label>
                  <input
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="input"
                    required
                    placeholder="مثال: علی رضایی"
                  />
                </div>
                <div>
                  <label className="label">شماره تماس (واتساپ/تلگرام) *</label>
                  <input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    type="tel"
                    className="input"
                    placeholder="۰۹۱۲-۲۸۰۹۶۸۸"
                    required
                  />
                  <div className="text-[10px] text-[#737373] mt-1">کارشناسان ما با این شماره تماس خواهند گرفت.</div>
                </div>
              </div>

              <div>
                <label className="label">توضیحات و جزئیات پروژه</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="textarea"
                  rows={4}
                  placeholder="مثال: ۱۵ متر کابینت MDF برای آشپزخانه ۳ در ۴، رنگ سفید براق، نیاز به بازدید"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !selectedService}
                className="btn btn-primary w-full py-3 disabled:opacity-60"
              >
                {isSubmitting ? 'در حال ثبت درخواست...' : selectedService ? `ثبت سفارش برای ${selectedService.title}` : 'ابتدا خدمت را انتخاب کنید'}
              </button>
            </form>

            <div className="mt-4 text-xs text-center text-[#737373]">
              سفارش شما در پنل ثبت می‌شود. تماس سریع: <a href="tel:09122809688" className="text-[#c5a26f] hover:underline">۰۹۱۲-۲۸۰۹۶۸۸</a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
