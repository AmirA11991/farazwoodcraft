import Header from '@/components/Header'
import Footer from '@/components/Footer'
import PriceEstimator from '@/components/PriceEstimator'
import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'

// Revalidate every 5 minutes for fresh data on homepage
export const revalidate = 300
export const dynamic = 'force-dynamic'

async function getHomeData() {
  try {
    const [portfolio, articles, services, products] = await Promise.all([
      prisma.portfolioItem.findMany({ take: 6, orderBy: { createdAt: 'desc' } }),
      prisma.article.findMany({ where: { published: true }, take: 4, orderBy: { createdAt: 'desc' } }),
      prisma.service.findMany({ take: 4 }),
      prisma.product.findMany({ take: 4, orderBy: { createdAt: 'desc' } }),
    ])
    return { portfolio, articles, services, products }
  } catch (e) {
    // Allow build without a live database (will show empty sections)
    console.warn('Database not available during build. Using empty data.')
    return { portfolio: [], articles: [], services: [], products: [] }
  }
}

export default async function Home() {
  const { portfolio, articles, services, products } = await getHomeData()

  return (
    <>
      <Header />

      {/* HERO */}
      <section id="home" className="relative h-[100dvh] min-h-[680px] flex items-center justify-center bg-black overflow-hidden">
        {/* Always-visible elegant dark base (so hero never looks "empty" if image blocked/slow) */}
        <div className="absolute inset-0 bg-[#0a0a0a]" />
        <div className="absolute inset-0 bg-[radial-gradient(#262626_0.8px,transparent_1px)] bg-[length:5px_5px] opacity-50" />
        
        {/* Background image - nature / forest related (per request) */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=2000&fit=crop" 
            alt="طبیعت و چوب - صنایع چوبی فراز" 
            className="object-cover w-full h-full opacity-70"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/88" />
        </div>

        <div className="relative z-10 max-w-5xl px-6 text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs tracking-[3px] mb-6 text-[#f4f1e9]">از سال ۱۳۹۲ • تهران</div>
          
          <h1 className="text-6xl md:text-7xl font-semibold tracking-[-3.2px] leading-[0.92] text-white mb-6">
            بهترین خدمات<br />در کمترین زمان
          </h1>
          <p className="max-w-lg mx-auto text-xl md:text-2xl text-[#e8e0d1] tracking-[-0.3px]">
            طراحی و ساخت کابینت، کمد و کارهای چوبی لوکس با دقت و کیفیت بی‌نظیر
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link href="/order" className="btn btn-primary px-10 py-3.5 text-base">
              ثبت سفارش و تخمین قیمت
            </Link>
            <Link href="/samples" className="btn btn-secondary px-8 py-3.5 text-base border-[#f4f1e9]/40 text-[#f4f1e9]">
              مشاهده نمونه کارها
            </Link>
          </div>
          <div className="mt-8 text-xs text-[#a3a3a3] tracking-widest">۵ سال گارانتی • بازدید و مشاوره رایگان</div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-xs tracking-[3px] text-[#737373] flex flex-col items-center">
          اسکرول کنید
          <div className="h-px w-6 bg-[#424242] mt-2" />
        </div>
      </section>

      {/* TRUST BAR */}
      <div className="border-b border-[#262626] py-4 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center items-center gap-x-10 gap-y-3 text-xs tracking-widest text-[#737373]">
          <div>بیش از ۸۵۰ پروژه موفق</div>
          <div>۱۰+ سال تجربه</div>
          <div>یراق‌آلات درجه یک اروپایی</div>
          <div>نصب حرفه‌ای با ضمانت</div>
        </div>
      </div>

      {/* SAMPLES / PORTFOLIO */}
      <section id="samples" className="section max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="uppercase tracking-[2px] text-xs text-[#737373]">کارهای ما</div>
            <h2 className="text-4xl tracking-[-1.5px] font-semibold mt-1">نمونه کارها</h2>
          </div>
          <Link href="/samples" className="text-sm text-[#a3a3a3] hover:text-white hidden sm:block">مشاهده همه ←</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolio.length > 0 ? portfolio.map((item) => (
            <div key={item.id} className="group card overflow-hidden rounded-2xl">
              <div className="img-container aspect-[16/10] bg-zinc-900">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="p-5">
                <div className="text-xs text-[#c5a26f] mb-1">{item.category}</div>
                <h3 className="font-medium text-lg tracking-tight">{item.title}</h3>
                {item.description && <p className="text-sm text-[#a3a3a3] mt-1 line-clamp-2">{item.description}</p>}
              </div>
            </div>
          )) : (
            // Fallback with reliable images so page always looks populated
            [
              { title: 'کابینت مدرن سفید', cat: 'کابینت آشپزخانه', img: 'https://picsum.photos/id/1015/800/600' },
              { title: 'کمد دیواری ریلی', cat: 'کمد دیواری', img: 'https://picsum.photos/id/160/800/600' },
              { title: 'میز ناهارخوری چوبی', cat: 'میز و صندلی', img: 'https://picsum.photos/id/29/800/600' },
            ].map((demo, i) => (
              <div key={i} className="group card overflow-hidden rounded-2xl">
                <div className="img-container aspect-[16/10] bg-zinc-900">
                  <img src={demo.img} alt={demo.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <div className="text-xs text-[#c5a26f] mb-1">{demo.cat}</div>
                  <h3 className="font-medium text-lg tracking-tight">{demo.title}</h3>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="text-center mt-8 sm:hidden">
          <Link href="/samples" className="text-sm text-[#a3a3a3]">مشاهده همه نمونه‌کارها ←</Link>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="section bg-[#111] border-y border-[#262626]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="uppercase tracking-[2px] text-xs text-[#737373]">آنچه انجام می‌دهیم</div>
              <h2 className="text-4xl tracking-[-1.5px] font-semibold mt-1">کارهای خدماتی</h2>
            </div>
            <Link href="/services" className="text-sm hidden sm:block text-[#a3a3a3] hover:text-white">همه خدمات ←</Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(services.length > 0 ? services : [
              { id: 'd1', title: 'کابینت آشپزخانه MDF', image: 'https://picsum.photos/id/1015/800/600', description: 'طراحی و ساخت کابینت آشپزخانه با MDF ضد آب درجه یک، یراق آلات باکیفیت، اندازه‌گیری و نصب حرفه‌ای.', priceNote: 'شروع از ۸,۵۰۰,۰۰۰ تومان به ازای هر متر طول', ctaText: 'ثبت سفارش کابینت آشپزخانه' },
              { id: 'd2', title: 'کمد دیواری و کمد لباس', image: 'https://picsum.photos/id/160/800/600', description: 'کمد دیواری ریلی و لولایی مدرن و کلاسیک با فضای داخلی بهینه. روکش‌های متنوع PVC و هایگلاس.', priceNote: 'شروع از ۶,۸۰۰,۰۰۰ تومان به ازای متر مربع', ctaText: 'ثبت سفارش کمد دیواری' },
              { id: 'd3', title: 'روکش وکیوم (PVC ممبران)', image: 'https://picsum.photos/id/201/800/600', description: 'اجرای روکش وکیوم PVC روی MDF با دستگاه تمام اتوماتیک. تنوع رنگ و طرح بسیار بالا برای درب و پنل.', priceNote: 'از ۴۵۰,۰۰۰ تومان به ازای هر متر مربع', ctaText: 'ثبت سفارش روکش PVC' },
              { id: 'd4', title: 'میز ناهارخوری و مبلمان', image: 'https://picsum.photos/id/29/800/600', description: 'میز و صندلی ناهارخوری، میز تلویزیون و کنسول با چوب طبیعی و MDF روکش چوب. کیفیت ساخت بسیار بالا.', priceNote: 'بسته به ابعاد - از ۱۲ میلیون تومان', ctaText: 'ثبت سفارش میز و مبلمان' },
            ] as any[]).map((service) => (
              <div key={service.id} className="card overflow-hidden rounded-2xl flex flex-col">
                {service.image && (
                  <div className="img-container aspect-[16/10] bg-zinc-900">
                    <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="font-semibold text-xl tracking-tight mb-3">{service.title}</div>
                  <p className="text-sm text-[#a3a3a3] flex-1 line-clamp-3">{service.description}</p>
                  {service.priceNote && (
                    <div className="mt-4 text-sm text-[#c5a26f]">{service.priceNote}</div>
                  )}
                  <Link href="/order" className="mt-5 text-sm btn btn-secondary w-full justify-center">
                    {service.ctaText || 'ثبت سفارش'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICE ESTIMATOR + ORDER */}
      <section id="order" className="section max-w-7xl mx-auto px-6">
        <div className="mb-10 text-center">
          <div className="uppercase tracking-[2px] text-xs text-[#737373]">شفاف و دقیق</div>
          <h2 className="text-4xl font-semibold tracking-[-1.8px] mt-2">تخمین قیمت لحظه‌ای + ثبت سفارش</h2>
          <p className="mt-3 max-w-md mx-auto text-[#a3a3a3]">
            ابعاد و مشخصات را وارد کنید، قیمت تقریبی را ببینید و سفارش خود را ثبت کنید.
          </p>
        </div>

        <PriceEstimator />

        <div className="text-center mt-8 text-xs text-[#737373]">
          قیمت‌ها به‌روز هستند و بر اساس تنظیمات مدیر محاسبه می‌شوند. قیمت نهایی پس از بازدید اعلام می‌گردد.
        </div>
      </section>

      {/* SHOP PREVIEW */}
      <section id="shop" className="section bg-[#111] border-y border-[#262626]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-8">
            <div>
              <div className="text-xs tracking-[2px] text-[#737373]">محصولات آماده</div>
              <h2 className="text-4xl tracking-[-1.5px] font-semibold mt-1">فروشگاه محصولات چوبی</h2>
            </div>
            <Link href="/shop" className="text-sm text-[#a3a3a3] hover:text-white hidden sm:block">مشاهده فروشگاه ←</Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(products.length > 0 ? products : [
              { id: 'p1', name: 'میز ناهارخوری ۴ نفره بلوط', category: 'میز ناهارخوری', price: 18500000, image: 'https://picsum.photos/id/29/800/800' },
              { id: 'p2', name: 'کمد ۳ درب ریلی مدرن', category: 'کمد دیواری', price: 24800000, image: 'https://picsum.photos/id/160/800/800' },
              { id: 'p3', name: 'میز تلویزیون دیواری مینیمال', category: 'میز تلویزیون', price: 9200000, image: 'https://picsum.photos/id/201/800/800' },
              { id: 'p4', name: 'کتابخانه ۵ طبقه چوبی', category: 'کتابخانه', price: 14700000, image: 'https://picsum.photos/id/1015/800/800' },
            ] as any[]).map((p) => (
              <div key={p.id} className="card rounded-2xl overflow-hidden flex flex-col">
                <div className="img-container aspect-square bg-zinc-900">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-[#c5a26f]">{p.category}</div>
                  <div className="font-medium text-lg tracking-tight mt-0.5">{p.name}</div>
                  <div className="mt-auto pt-4 flex items-baseline justify-between">
                    <span className="text-lg font-medium tabular-nums">{formatPrice(p.price)}</span>
                    <Link href="/shop" className="text-xs text-[#a3a3a3] hover:text-white">جزئیات →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-center mt-6 text-[#525252]">برای خرید محصولات آماده از طریق واتساپ یا تلگرام سفارش دهید.</div>
        </div>
      </section>

      {/* ARTICLES */}
      <section className="section max-w-7xl mx-auto px-6">
        <div className="flex items-baseline justify-between mb-8">
          <div>
            <div className="uppercase tracking-[2px] text-xs text-[#737373]">دانش و تجربه</div>
            <h2 className="text-4xl tracking-[-1.5px] font-semibold mt-1">آخرین مقالات</h2>
          </div>
          <Link href="/articles" className="text-sm text-[#a3a3a3] hover:text-white hidden sm:block">همه مقالات ←</Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {articles.length > 0 ? articles.map((article) => (
            <Link key={article.id} href={`/articles/${article.slug}`} className="group block card p-6 rounded-2xl h-full">
              {article.image && (
                <div className="mb-5 -mx-1 overflow-hidden rounded-xl aspect-video bg-zinc-950">
                  <img src={article.image} alt="" className="w-full h-full object-cover group-hover:scale-[1.03] transition" />
                </div>
              )}
              <h3 className="font-medium text-[17px] tracking-tight leading-tight line-clamp-2">{article.title}</h3>
              <p className="mt-2.5 text-sm text-[#a3a3a3] line-clamp-3">{article.excerpt}</p>
              <div className="mt-5 text-xs text-[#737373]">ادامه مطلب →</div>
            </Link>
          )) : (
            // Nice demo articles (realistic slugs)
            [
              { title: 'راهنمای انتخاب MDF مناسب برای کابینت', excerpt: 'MDF خوب چه ویژگی‌هایی دارد؟ تفاوت ۱۶ و ۱۸ میلی‌متر و انتخاب روکش.', slug: 'guide-mdf-kitchen-cabinet', img: 'https://picsum.photos/id/1015/800/450' },
              { title: 'تفاوت کابینت مدرن و کلاسیک', excerpt: 'سبک طراحی، رنگ، دستگیره و هزینه. کدام برای خانه شما مناسب‌تر است؟', slug: 'modern-vs-classic-cabinet', img: 'https://picsum.photos/id/160/800/450' },
            ].map((a, i) => (
              <Link key={i} href={`/articles/${a.slug}`} className="group block card p-6 rounded-2xl h-full">
                <div className="mb-5 -mx-1 overflow-hidden rounded-xl aspect-video bg-zinc-950">
                  <img src={a.img} alt="" className="w-full h-full object-cover group-hover:scale-[1.03] transition" />
                </div>
                <h3 className="font-medium text-[17px] tracking-tight leading-tight line-clamp-2">{a.title}</h3>
                <p className="mt-2.5 text-sm text-[#a3a3a3] line-clamp-3">{a.excerpt}</p>
                <div className="mt-5 text-xs text-[#737373]">ادامه مطلب →</div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#111] py-16 border-t border-[#262626]">
        <div className="max-w-xl mx-auto text-center px-6">
          <h3 className="text-3xl tracking-[-1px] font-semibold">آماده‌اید پروژه‌تان را شروع کنید؟</h3>
          <p className="mt-3 text-[#a3a3a3]">مشاوره و بازدید رایگان • پاسخگویی سریع در واتساپ و تلگرام</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <Link href="/order" className="btn btn-primary px-9">ثبت سفارش آنلاین</Link>
            <a href="https://wa.me/989122809688" target="_blank" className="btn btn-secondary px-9">تماس واتساپ</a>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
