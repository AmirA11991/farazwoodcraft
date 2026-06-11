import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const metadata = {
  title: 'نمونه کارها | صنایع چوبی فراز',
  description: 'مجموعه‌ای از بهترین پروژه‌های کابینت آشپزخانه، کمد دیواری، کتابخانه و میزهای چوبی لوکس ساخته شده توسط صنایع چوبی فراز.',
}

export const revalidate = 3600

export default async function SamplesPage() {
  let items: any[] = []
  try {
    items = await prisma.portfolioItem.findMany({ orderBy: { createdAt: 'desc' } })
  } catch {}

  const categories = Array.from(new Set(items.map(i => i.category)))

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-20">
        <div className="mb-10">
          <Link href="/" className="text-xs text-[#a3a3a3] hover:text-white">← بازگشت به خانه</Link>
          <h1 className="text-5xl font-semibold tracking-[-2px] mt-3">نمونه کارها</h1>
          <p className="text-[#a3a3a3] mt-2 max-w-md">هر پروژه، داستانی از دقت، کیفیت و زیبایی.</p>
        </div>

        {/* Filter note: For full interactivity a client component can be added later */}
        <div className="flex flex-wrap gap-2 mb-8">
          <div className="filter-btn active">همه</div>
          {categories.map(cat => (
            <div key={cat} className="filter-btn">{cat}</div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.length > 0 ? items.map(item => (
            <div key={item.id} className="card overflow-hidden rounded-3xl group">
              <div className="img-container aspect-[15/10] bg-black">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6">
                <div className="uppercase text-xs tracking-widest text-[#c5a26f] mb-1.5">{item.category}</div>
                <h3 className="font-semibold text-2xl tracking-[-0.6px]">{item.title}</h3>
                {item.description && <p className="mt-3 text-[#a3a3a3] text-[15px]">{item.description}</p>}
              </div>
            </div>
          )) : (
            // Demo samples so the gallery page always looks rich (stable)
            [
              { title: 'کابینت مدرن سفید براق آشپزخانه', cat: 'کابینت آشپزخانه', img: 'https://picsum.photos/id/1015/800/600', desc: 'آشپزخانه مدرن با دستگیره‌های مخفی و نورپردازی LED' },
              { title: 'کمد دیواری ریلی اتاق خواب مستر', cat: 'کمد دیواری', img: 'https://picsum.photos/id/160/800/600', desc: 'کمد ۴ درب ریلی با آینه و فضای داخلی کامل' },
              { title: 'کابینت کلاسیک چوبی با دستگیره طلایی', cat: 'کابینت آشپزخانه', img: 'https://picsum.photos/id/201/800/600', desc: 'سبک کلاسیک با روکش چوب طبیعی بلوط' },
              { title: 'میز ناهارخوری ۶ نفره چوب راش', cat: 'میز و صندلی', img: 'https://picsum.photos/id/29/800/600', desc: 'میز با پایه‌های خراطی شده و صندلی‌های هماهنگ' },
              { title: 'کتابخانه و ویترین دکوراتیو لوکس', cat: 'کتابخانه و ویترین', img: 'https://picsum.photos/id/160/800/600', desc: 'ترکیب چوب و شیشه با نورپردازی گرم' },
              { title: 'جزیره آشپزخانه با کابینت دورنگ', cat: 'کابینت آشپزخانه', img: 'https://picsum.photos/id/1015/800/600', desc: 'جزیره مرکزی با نورپردازی و کابینت‌های دو رنگ' },
            ].map((demo, idx) => (
              <div key={idx} className="card overflow-hidden rounded-3xl group">
                <div className="img-container aspect-[15/10] bg-black">
                  <img src={demo.img} alt={demo.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <div className="uppercase text-xs tracking-widest text-[#c5a26f] mb-1.5">{demo.cat}</div>
                  <h3 className="font-semibold text-2xl tracking-[-0.6px]">{demo.title}</h3>
                  <p className="mt-3 text-[#a3a3a3] text-[15px]">{demo.desc}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
