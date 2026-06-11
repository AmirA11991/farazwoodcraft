import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import OrderTabs from '@/components/OrderTabs'

export const metadata = {
  title: 'ثبت سفارش | صنایع چوبی فراز',
  description: 'ثبت سفارش کابینت، کمد و کارهای خدماتی. تخمین قیمت لحظه‌ای و ارسال درخواست. دو بخش مجزا برای کارهای چوبی و خدمات.',
}

export const dynamic = 'force-dynamic'

export default async function OrderPage() {
  let services: any[] = []
  try {
    services = await prisma.service.findMany({ orderBy: { title: 'asc' } })
  } catch {}

  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-24">
        <div className="mb-9">
          <Link href="/" className="text-xs text-[#a3a3a3]">← بازگشت</Link>
          <h1 className="text-5xl tracking-[-2.2px] font-semibold mt-2">ثبت سفارش</h1>
          <p className="text-[#a3a3a3] mt-2">سفارش خود را در دو بخش مجزا ثبت کنید. کارشناسان ما حداکثر طی ۲۴ ساعت تماس می‌گیرند.</p>
          <div className="mt-2 text-xs text-[#c5a26f]">تماس مستقیم: <a href="tel:09122809688" className="underline">۰۹۱۲-۲۸۰۹۶۸۸</a></div>
        </div>

        <OrderTabs services={services} />

        <div className="mt-12 text-xs text-center text-[#737373] border-t border-[#262626] pt-6">
          اطلاعات شما محرمانه است. پس از ثبت، کد پیگیری دریافت می‌کنید و وضعیت سفارش در پنل پیگیری می‌شود.
        </div>
      </div>
      <Footer />
    </>
  )
}
