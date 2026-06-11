import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const metadata = {
  title: 'کارهای خدماتی | صنایع چوبی فراز',
  description: 'کابینت آشپزخانه، کمد دیواری، روکش PVC ممبران، میز و مبلمان چوبی. خدمات حرفه‌ای با ضمانت.',
}

export const revalidate = 3600

// Simple category matcher for showing related portfolio samples per service
function getRelatedSamples(all: any[], serviceTitle: string, serviceSlug: string) {
  const t = (serviceTitle + ' ' + serviceSlug).toLowerCase()
  let keywords: string[] = []
  if (t.includes('کابینت') || t.includes('kitchen')) keywords = ['کابینت', 'آشپزخانه']
  else if (t.includes('کمد') || t.includes('wardrobe')) keywords = ['کمد']
  else if (t.includes('میز') || t.includes('table')) keywords = ['میز', 'صندلی', 'تلویزیون']
  else if (t.includes('pvc') || t.includes('روکش')) keywords = ['کابینت', 'کمد']
  else keywords = ['کابینت', 'کمد']

  return all.filter(item => 
    keywords.some(k => item.category?.includes(k) || item.title?.includes(k))
  ).slice(0, 3)
}

export default async function ServicesPage() {
  let services: any[] = []
  let allPortfolio: any[] = []
  try {
    const [s, p] = await Promise.all([
      prisma.service.findMany({ orderBy: { title: 'asc' } }),
      prisma.portfolioItem.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
    ])
    services = s
    allPortfolio = p
  } catch {}

  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto px-6 pt-12 pb-20">
        <Link href="/" className="text-xs text-[#a3a3a3]">← خانه</Link>
        <h1 className="text-5xl font-semibold tracking-[-2px] mt-3">کارهای خدماتی</h1>
        <p className="mt-3 text-lg text-[#a3a3a3]">از طراحی تا نصب، همه چیز با دقت و کیفیت.</p>

        <div className="mt-10 space-y-10">
          {(services.length > 0 ? services : [
            { id: 's1', title: 'کابینت آشپزخانه MDF', slug: 'kitchen-cabinet-mdf', image: 'https://picsum.photos/id/1015/1200/700', description: 'طراحی و ساخت کابینت آشپزخانه با MDF ضد آب درجه یک، یراق آلات بلوم یا مشابه، با امکان انتخاب رنگ و دستگیره. شامل اندازه‌گیری، طراحی سه‌بعدی و نصب حرفه‌ای.', priceNote: 'شروع از ۸,۵۰۰,۰۰۰ تومان به ازای هر متر طول کابینت', ctaText: 'ثبت سفارش کابینت آشپزخانه' },
            { id: 's2', title: 'کمد دیواری و کمد لباس', slug: 'wardrobe', image: 'https://picsum.photos/id/160/1200/700', description: 'کمد دیواری ریلی و لولایی با طراحی مدرن و کلاسیک. استفاده از MDF و نئوپان با روکش‌های متنوع PVC و هایگلاس. فضای داخلی بهینه‌سازی شده.', priceNote: 'شروع از ۶,۸۰۰,۰۰۰ تومان به ازای متر مربع', ctaText: 'ثبت سفارش کمد دیواری' },
            { id: 's3', title: 'روکش وکیوم (PVC ممبران)', slug: 'pvc-membrane', image: 'https://picsum.photos/id/201/1200/700', description: 'اجرای روکش وکیوم PVC روی MDF و نئوپان با دستگاه تمام اتوماتیک. مناسب برای درب کابینت، کمد و پنل‌های دکوراتیو. تنوع رنگ و طرح بسیار بالا.', priceNote: 'از ۴۵۰,۰۰۰ تومان به ازای هر متر مربع', ctaText: 'ثبت سفارش روکش PVC' },
            { id: 's4', title: 'میز ناهارخوری و میز تلویزیون', slug: 'dining-table', image: 'https://picsum.photos/id/29/1200/700', description: 'میز و صندلی ناهارخوری چوبی، میز تلویزیون، کنسول و میزهای خاص با چوب راش، بلوط یا MDF روکش چوب طبیعی. کیفیت ساخت بسیار بالا.', priceNote: 'بسته به ابعاد و متریال - از ۱۲ میلیون تومان', ctaText: 'ثبت سفارش میز و مبلمان' },
          ] as any[]).map((s) => {
            const related = services.length > 0 ? getRelatedSamples(allPortfolio, s.title, s.slug) : []
            return (
              <div key={s.id} className="card rounded-3xl overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  {/* Service image */}
                  {s.image && (
                    <div className="md:w-5/12">
                      <div className="img-container aspect-[16/10] md:aspect-auto md:h-full bg-zinc-900">
                        <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  )}

                  <div className="p-8 md:p-10 flex-1 flex flex-col">
                    <div>
                      <div className="text-[#c5a26f] text-sm tracking-widest mb-2">خدمت تخصصی</div>
                      <h2 className="text-3xl font-semibold tracking-[-1px] leading-tight">{s.title}</h2>
                      {s.priceNote && <div className="text-[#c5a26f] mt-3 text-sm">{s.priceNote}</div>}
                    </div>

                    <p className="mt-6 text-[15px] leading-relaxed text-[#d1d1d1]">{s.description}</p>

                    <Link href="/order" className="inline-block mt-auto pt-6 btn btn-primary w-fit">
                      {s.ctaText || 'ثبت سفارش'}
                    </Link>
                  </div>
                </div>

                {/* Related sample works (only when real data) */}
                {related.length > 0 && (
                  <div className="border-t border-[#262626] p-8 md:px-10 bg-[#0a0a0a]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm uppercase tracking-[1.5px] text-[#737373]">نمونه کارهای مرتبط</div>
                      <Link href="/samples" className="text-xs text-[#a3a3a3] hover:text-white">مشاهده همه گالری ←</Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {related.map((item: any) => (
                        <Link key={item.id} href="/samples" className="group block">
                          <div className="img-container aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-900">
                            <img 
                              src={item.image} 
                              alt={item.title} 
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition" 
                            />
                          </div>
                          <div className="mt-2.5 text-sm">
                            <div className="text-[#c5a26f] text-xs tracking-wider">{item.category}</div>
                            <div className="font-medium tracking-tight mt-0.5 line-clamp-1">{item.title}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-14 text-center">
          <Link href="/order" className="btn btn-accent">ثبت سفارش و دریافت مشاوره رایگان</Link>
        </div>
      </div>
      <Footer />
    </>
  )
}
