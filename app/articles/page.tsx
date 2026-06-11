import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatPersianDate } from '@/lib/utils'

export const metadata = {
  title: 'مقالات و راهنما | صنایع چوبی فراز',
  description: 'مقالات تخصصی درباره کابینت، MDF، نگهداری چوب، سبک‌های مدرن و کلاسیک و نکات حرفه‌ای نجاری.',
}

export const revalidate = 3600

export default async function ArticlesPage() {
  let articles: any[] = []
  try {
    articles = await prisma.article.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    })
  } catch {}

  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto px-6 pt-12 pb-20">
        <Link href="/" className="text-xs text-[#a3a3a3]">← خانه</Link>
        <h1 className="text-5xl font-semibold tracking-[-2px] mt-3">مقالات</h1>
        <p className="mt-2 text-[#a3a3a3]">دانش و تجربه ما در اختیار شما</p>

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          {articles.length > 0 ? articles.map((a) => (
            <Link key={a.id} href={`/articles/${a.slug}`} className="group block card p-7 rounded-3xl">
              {a.image && <div className="aspect-[16/9] -mx-2 mb-6 overflow-hidden rounded-2xl bg-zinc-950"><img src={a.image} className="object-cover w-full h-full" alt="" /></div>}
              <div className="text-xs text-[#737373]">{formatPersianDate(a.createdAt)}</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight group-hover:text-[#c5a26f] transition">{a.title}</h2>
              <p className="mt-3 text-[#a3a3a3]">{a.excerpt}</p>
              <div className="mt-5 text-sm text-[#c5a26f]">ادامه مطلب →</div>
            </Link>
          )) : (
            // Demo articles (links use real slugs so they resolve after seed)
            [
              { title: 'راهنمای انتخاب MDF مناسب برای کابینت آشپزخانه', excerpt: 'MDF خوب چه ویژگی‌هایی دارد؟ تفاوت MDF ۱۶ و ۱۸ میلی‌متر چیست و چطور روکش مناسب انتخاب کنیم؟', slug: 'guide-mdf-kitchen-cabinet', img: 'https://picsum.photos/id/1015/800/450' },
              { title: 'تفاوت کابینت مدرن و کلاسیک چیست؟', excerpt: 'سبک طراحی، رنگ، دستگیره، نورپردازی و هزینه. راهنمای کامل انتخاب سبک کابینت.', slug: 'modern-vs-classic-cabinet', img: 'https://picsum.photos/id/160/800/450' },
              { title: 'یراق‌آلات کابینت: بلوم، هتیچ یا ایرانی؟', excerpt: 'تفاوت یراق‌آلات وارداتی و ایرانی، عمر مفید، قیمت و توصیه‌های عملی برای پروژه شما.', slug: 'hardware-comparison-blum-hetich', img: 'https://picsum.photos/id/201/800/450' },
            ].map((a, i) => (
              <Link key={i} href={`/articles/${a.slug}`} className="group block card p-7 rounded-3xl">
                <div className="aspect-[16/9] -mx-2 mb-6 overflow-hidden rounded-2xl bg-zinc-950"><img src={a.img} className="object-cover w-full h-full" alt="" /></div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight group-hover:text-[#c5a26f] transition">{a.title}</h2>
                <p className="mt-3 text-[#a3a3a3]">{a.excerpt}</p>
                <div className="mt-5 text-sm text-[#c5a26f]">ادامه مطلب →</div>
              </Link>
            ))
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
