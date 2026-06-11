import Link from 'next/link'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-black border-t border-[#262626] text-[#a3a3a3] pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-12">
        {/* Brand */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#f4f1e9] flex items-center justify-center">
              <span className="text-[#111] font-semibold text-lg tracking-[-1.5px]">ف</span>
            </div>
            <span className="font-semibold text-xl text-[#f5f5f5]">صنایع چوبی فراز</span>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed">
            طراحی و ساخت کابینت، کمد دیواری و مبلمان چوبی لوکس با بیش از یک دهه تجربه. 
            کیفیت، دقت و زیبایی در هر جزئیات.
          </p>
          <div className="mt-6 text-xs tracking-[2px] text-[#525252]">تهران • کرج • حومه</div>
        </div>

        {/* Links */}
        <div className="md:col-span-3 text-sm">
          <div className="font-medium text-[#f5f5f5] mb-4 text-xs tracking-widest">دسترسی سریع</div>
          <div className="flex flex-col gap-y-2.5">
            <Link href="/samples" className="hover:text-[#f5f5f5] transition-colors">نمونه کارها</Link>
            <Link href="/services" className="hover:text-[#f5f5f5] transition-colors">کارهای خدماتی</Link>
            <Link href="/shop" className="hover:text-[#f5f5f5] transition-colors">فروشگاه محصولات</Link>
            <Link href="/articles" className="hover:text-[#f5f5f5] transition-colors">مقالات و راهنما</Link>
            <Link href="/order" className="hover:text-[#f5f5f5] transition-colors">ثبت سفارش</Link>
          </div>
        </div>

        {/* Contact */}
        <div className="md:col-span-4 text-sm">
          <div className="font-medium text-[#f5f5f5] mb-4 text-xs tracking-widest">تماس با ما</div>
          <div className="space-y-2.5">
            <a href="tel:09122809688" className="block hover:text-[#f5f5f5] transition-colors">۰۹۱۲-۲۸۰۹۶۸۸</a>
            <a href="https://wa.me/989122809688" target="_blank" className="block hover:text-[#f5f5f5] transition-colors">واتساپ: ۰۹۱۲-۲۸۰۹۶۸۸</a>
            <a href="https://t.me/farazwoodcraft" target="_blank" className="block hover:text-[#f5f5f5] transition-colors">تلگرام: @farazwoodcraft</a>
            <div className="pt-1 text-[#737373]">تهران، سعادت‌آباد، خیابان ۲۴، پلاک ۱۲</div>
            <div className="text-xs pt-3 text-[#525252]">شنبه تا پنجشنبه ۹ تا ۱۸</div>
          </div>
        </div>
      </div>

      <div className="mt-16 pt-8 border-t border-[#1f1f1f] text-center text-xs text-[#525252]">
        © {year} صنایع چوبی فراز. تمام حقوق محفوظ است. ساخته شده با دقت و کیفیت.
      </div>
    </footer>
  )
}
