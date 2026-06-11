import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import { formatPersianDate } from '@/lib/utils'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export const revalidate = 3600
export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

// Demo fallback content so article links from /articles never 404 even before DB seed or if article unpublished.
const DEMO_ARTICLES: Record<string, { title: string; excerpt: string; content: string; image?: string }> = {
  'guide-mdf-kitchen-cabinet': {
    title: 'راهنمای انتخاب MDF مناسب برای کابینت آشپزخانه',
    excerpt: 'MDF خوب چه ویژگی‌هایی دارد؟ تفاوت MDF ۱۶ و ۱۸ میلی‌متر چیست و چطور روکش مناسب انتخاب کنیم؟',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1200',
    content: `# راهنمای انتخاب MDF مناسب برای کابینت آشپزخانه

انتخاب متریال درست، مهم‌ترین بخش ساخت یک کابینت باکیفیت و بادوام است.

## MDF چیست؟

MDF (Medium Density Fiberboard) تخته فیبر با چگالی متوسط است که از الیاف چوب و رزین ساخته می‌شود. سطح صاف و یکنواخت آن باعث می‌شود روکش‌های مختلف به خوبی روی آن بنشینند.

## MDF ۱۶ یا ۱۸ میلی‌متر؟

- **MDF ۱۶ میلی‌متر**: سبک‌تر، مناسب برای درب‌های کابینت و پنل‌های دیواری. قیمت مناسب‌تر.
- **MDF ۱۸ میلی‌متر**: محکم‌تر و مقاوم‌تر در برابر پیچ و فشار. توصیه ما برای بدنه کابینت و کمدهای بزرگ.

## انواع روکش

1. **PVC وکیوم (ممبران)**: تنوع رنگ و طرح بسیار بالا، قابل شستشو، مناسب آشپزخانه.
2. **هایگلاس**: براق و لوکس، نیاز به مراقبت بیشتر از اثر انگشت.
3. **روکش چوب طبیعی**: گرم و اصیل، نیاز به نگهداری دوره‌ای.

## نکته‌های مهم هنگام سفارش

- از MDF با استاندارد E1 یا بهتر استفاده کنید (کمترین فرمالدئید).
- یراق‌آلات باکیفیت (ریل، لولا، آرام‌بند) عمر کابینت را چند برابر می‌کند.
- حتماً از نصاب حرفه‌ای استفاده کنید.

در صنایع چوبی فراز ما فقط از MDF درجه یک ایرانی و وارداتی با گواهی استاندارد استفاده می‌کنیم.`,
  },
  'modern-vs-classic-cabinet': {
    title: 'تفاوت کابینت مدرن و کلاسیک چیست؟ کدام برای خانه شما مناسب‌تر است؟',
    excerpt: 'سبک طراحی، رنگ، دستگیره، نورپردازی و هزینه. راهنمای کامل انتخاب سبک کابینت.',
    image: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?q=80&w=1200',
    content: `# مدرن یا کلاسیک؟

انتخاب سبک کابینت یکی از تصمیم‌های مهم در بازسازی یا ساخت خانه جدید است.

## کابینت مدرن

**ویژگی‌ها:**
- خطوط صاف و ساده
- دستگیره مخفی یا بدون دستگیره (Push-to-open)
- رنگ‌های روشن و خنثی (سفید، طوسی، کرم، مشکی مات)
- نورپردازی LED داخلی و زیر کابینتی
- یراق‌آلات باکیفیت و مینیمال

**مزایا:** تمیزتر به نظر می‌رسد، نور بیشتر، مناسب آشپزخانه‌های کوچک و متوسط.

## کابینت کلاسیک

**ویژگی‌ها:**
- قاب و ستون‌های تزئینی
- دستگیره‌های فلزی برجسته (طلایی، برنز، مشکی)
- رنگ‌های گرم چوبی و کرم
- تاج و زیرچراغی
- پنل‌های برجسته روی درب

**مزایا:** حس گرما و لوکس، ماندگارتر از نظر مد، مناسب خانه‌های بزرگ و ویلایی.

## کدام را انتخاب کنیم؟

- آشپزخانه کوچک یا مدرن → مدرن
- خانه کلاسیک یا علاقه‌مند به چوب → کلاسیک
- بودجه محدود → مدرن (معمولاً ارزان‌تر تمام می‌شود)
- می‌خواهید ۱۵ سال بدون خسته شدن استفاده کنید → کلاسیک

در فراز ما هر دو سبک را با بالاترین کیفیت اجرا می‌کنیم. برای مشاوره رایگان با ما تماس بگیرید.`,
  },
  'maintain-kitchen-cabinet': {
    title: 'چگونه کابینت آشپزخانه خود را در ۵ سال مثل روز اول نگه داریم؟',
    excerpt: 'تمیزکاری درست، جلوگیری از رطوبت و مراقبت از یراق‌آلات، راز ماندگاری کابینت شماست.',
    image: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?q=80&w=1200',
    content: `# نگهداری از کابینت آشپزخانه

کابینت خوب اگر درست نگهداری شود، ۱۵-۲۰ سال مثل روز اول باقی می‌ماند.

## تمیزکاری روزانه

- از دستمال نرم و مرطوب (نه خیس) استفاده کنید.
- هرگز از شوینده‌های اسیدی قوی، وایتکس یا پودرهای ساینده استفاده نکنید.
- برای لکه‌های چربی از مایع ظرفشویی رقیق شده با آب ولرم استفاده کنید.

## جلوگیری از آسیب رطوبت

- همیشه هود را هنگام آشپزی روشن کنید.
- آب ریخته شده روی کابینت را سریع خشک کنید.
- از قرار دادن قابلمه و تابه داغ مستقیم روی کابینت خودداری کنید.

## یراق‌آلات و ریل‌ها

- هر ۶ ماه یکبار لولاها و ریل‌ها را با روغن سیلیکون اسپری کنید.
- پیچ‌های شل شده را سفت کنید.
- از باز و بسته کردن خشن درب‌ها اجتناب کنید.

صنایع چوبی فراز برای تمام سفارش‌ها ۵ سال گارانتی یراق و ۲ سال گارانتی روکش ارائه می‌دهد.`,
  },
  'hardware-comparison-blum-hetich': {
    title: 'یراق‌آلات کابینت: بلوم، هتیچ یا ایرانی؟ راهنمای انتخاب',
    excerpt: 'تفاوت یراق‌آلات وارداتی و ایرانی، عمر مفید، قیمت و توصیه‌های عملی برای پروژه شما.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=1200',
    content: `# یراق‌آلات کابینت: کدام برند بهتر است؟

یراق‌آلات قلب تپنده هر کابینت است。 انتخاب اشتباه باعث می‌شود حتی بهترین MDF و روکش بعد از ۲-۳ سال اذیتتان کند.

## برندهای مطرح

**بلوم (Blum - اتریش)**
- بهترین کیفیت و نرمی حرکت در بازار
- آرام‌بند عالی، ریل‌های سه‌بعدی تنظیم شونده
- عمر مفید ۲۰+ سال
- قیمت بالا (مناسب پروژه‌های لوکس)

**هتیچ (Hettich - آلمان)**
- کیفیت بسیار نزدیک به بلوم
- تنوع بیشتر در مدل‌های اقتصادی
- قیمت کمی مناسب‌تر از بلوم
- انتخاب عالی برای اکثر پروژه‌ها

**برندهای ایرانی باکیفیت**
- شرکت‌های معتبر ایرانی در سال‌های اخیر کیفیت را بسیار بالا برده‌اند.
- برای بودجه متوسط گزینه منطقی هستند.
- حتماً از فروشنده گارانتی کتبی بگیرید.

## توصیه فراز

- کابینت آشپزخانه پراستفاده → بلوم یا هتیچ
- کمد دیواری → هتیچ یا برند خوب ایرانی
- بودجه محدود → برند ایرانی درجه یک + آرام‌بند خوب

همیشه از آرام‌بند (Soft-close) برای همه درب‌ها و کشوها استفاده کنید. تفاوت آن در استفاده روزمره بسیار محسوس است.`,
  },
  'cabinet-cost-1404': {
    title: 'هزینه واقعی ساخت کابینت در سال ۱۴۰۴ چقدر است؟',
    excerpt: 'بررسی کامل عوامل تأثیرگذار بر قیمت نهایی کابینت و کمد + نکاتی که کمتر کسی می‌گوید.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56b773?q=80&w=1200',
    content: `# هزینه واقعی ساخت کابینت در سال ۱۴۰۴

یکی از پرتکرارترین سوالات مشتریان این است: «تقریباً چقدر می‌شود؟»

## عوامل اصلی قیمت

1. **متریال بدنه و درب** (۴۰-۵۰٪ قیمت)
2. **یراق‌آلات و آرام‌بند** (۱۵-۲۵٪ قیمت)
3. **دستمزد ساخت و نصب** (۲۰-۲۵٪ قیمت)
4. **طراحی و جزئیات خاص** (تاج، نور، جزیره و ...)

## محدوده قیمت تقریبی (بهار ۱۴۰۴)

- کابینت مدرن MDF ساده: ۸ تا ۱۲ میلیون تومان به ازای هر متر طول
- کابینت مدرن با یراق خوب + نور: ۱۲ تا ۱۸ میلیون
- کابینت کلاسیک چوب طبیعی: ۲۰ میلیون به بالا
- کمد دیواری ریلی مدرن: ۷ تا ۱۱ میلیون به ازای متر مربع

## نکته‌های مهم که در قیمت تأثیر دارد

- عمق استاندارد کابینت ۶۰-۶۵ سانتی‌متر است。 عمق بیشتر = هزینه بیشتر.
- ارتفاع تاج و زیرچراغی در سبک کلاسیک هزینه جدا دارد.
- جزیره آشپزخانه معمولاً متری حساب می‌شود و گران‌تر از کابینت دیواری است.
- بازدید و مشاوره در فراز رایگان است و قیمت نهایی بعد از بازدید دقیق اعلام می‌شود.

برای تخمین دقیق از فرم آنلاین ما استفاده کنید یا با ما تماس بگیرید.`,
  },
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  try {
    const article = await prisma.article.findUnique({ where: { slug } })
    if (article) return { title: article.title, description: article.excerpt }
  } catch {}
  const demo = DEMO_ARTICLES[slug]
  if (demo) return { title: demo.title, description: demo.excerpt }
  return { title: 'مقاله یافت نشد | صنایع چوبی فراز' }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  let article: any = null
  try {
    article = await prisma.article.findUnique({ where: { slug } })
  } catch {}

  const isDemo = !article && DEMO_ARTICLES[slug]
  const demo = isDemo ? DEMO_ARTICLES[slug] : null

  if (!article && !demo) notFound()

  const display = article || demo!

  return (
    <>
      <Header />
      <article className="max-w-3xl mx-auto px-6 pt-10 pb-24">
        <Link href="/articles" className="text-xs text-[#a3a3a3] hover:text-white">← همه مقالات</Link>

        <h1 className="text-4xl md:text-5xl font-semibold tracking-[-1.6px] mt-5 leading-tight">{display.title}</h1>
        <div className="mt-3 text-sm text-[#737373]">{article ? formatPersianDate(article.createdAt) : 'راهنمای کاربردی'}</div>

        {(article?.image || display.image) && (
          <div className="mt-8 aspect-video rounded-3xl overflow-hidden bg-zinc-900 -mx-1">
            <img src={article?.image || display.image} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        <div className="prose prose-invert prose-lg max-w-none mt-10 prose-headings:tracking-tight prose-p:leading-relaxed prose-p:text-[#d1d1d1]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{display.content}</ReactMarkdown>
        </div>

        {isDemo && (
          <div className="mt-6 text-xs text-[#a3a3a3] border border-[#262626] rounded-xl p-3">
            این محتوا نسخه نمایشی است. برای دریافت مقالات کامل و به‌روز، با ما تماس بگیرید.
          </div>
        )}

        <div className="mt-16 pt-8 border-t border-[#262626] text-sm">
          <Link href="/order" className="btn btn-primary">ثبت سفارش پروژه مشابه</Link>
        </div>
      </article>
      <Footer />
    </>
  )
}
