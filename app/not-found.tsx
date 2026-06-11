import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <Header />
      <div className="min-h-[60vh] flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-white/5 text-xs tracking-[2px] text-[#c5a26f] mb-6">خطای ۴۰۴</div>
          <h1 className="text-6xl font-semibold tracking-[-2.5px]">صفحه یافت نشد</h1>
          <p className="mt-4 text-[#a3a3a3] text-lg">صفحه‌ای که به دنبال آن هستید وجود ندارد یا منتقل شده است.</p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="btn btn-primary px-8">بازگشت به خانه</Link>
            <Link href="/order" className="btn btn-secondary px-8">ثبت سفارش</Link>
            <Link href="/articles" className="btn btn-secondary px-8">مقالات</Link>
          </div>

          <div className="mt-10 text-xs text-[#737373]">
            برای راهنمایی با ما تماس بگیرید: <a href="tel:09122809688" className="text-[#c5a26f] hover:underline">۰۹۱۲-۲۸۰۹۶۸۸</a>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
