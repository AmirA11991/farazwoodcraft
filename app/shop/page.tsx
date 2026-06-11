import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'

export const metadata = {
  title: 'فروشگاه | صنایع چوبی فراز',
  description: 'محصولات آماده چوبی شامل میز ناهارخوری، کمد، کتابخانه و میز تلویزیون. برای خرید از طریق واتساپ یا تلگرام اقدام کنید.',
}

export const revalidate = 3600

export default async function ShopPage() {
  let products: any[] = []
  try {
    products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } })
  } catch {}


  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP || '+989122809688'
  const telegram = process.env.NEXT_PUBLIC_TELEGRAM || '@farazwoodcraft'

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-24">
        <div className="mb-9">
          <Link href="/" className="text-xs text-[#a3a3a3]">← خانه</Link>
          <h1 className="text-5xl font-semibold tracking-[-2px] mt-2">فروشگاه محصولات</h1>
          <p className="mt-3 max-w-lg text-[#a3a3a3]">محصولات آماده و باکیفیت. برای سفارش با ما در ارتباط باشید.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.length > 0 ? products.map((product) => (
            <div key={product.id} className="card rounded-3xl overflow-hidden flex flex-col">
              <div className="img-container aspect-[4/3] bg-black relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                {!product.inStock && (
                  <div className="absolute top-4 right-4 bg-black/80 text-xs px-3 py-1 rounded-full">ناموجود</div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="uppercase text-xs tracking-widest text-[#c5a26f]">{product.category}</div>
                <h3 className="mt-1 font-semibold text-[21px] tracking-[-0.4px]">{product.name}</h3>
                <p className="text-sm mt-3 text-[#a3a3a3] flex-1 whitespace-pre-line line-clamp-4">{product.description}</p>

                <div className="mt-6 pt-5 border-t border-[#262626] flex items-center justify-between">
                  <div>
                    <div className="text-xs text-[#737373]">قیمت</div>
                    <div className="font-medium text-xl tabular-nums tracking-tight">{formatPrice(product.price)}</div>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <a 
                      href={`https://wa.me/${whatsapp.replace('+', '')}?text=${encodeURIComponent('سلام، می‌خواستم در مورد ' + product.name + ' سفارش بدم.')}`} 
                      target="_blank"
                      className="btn btn-secondary text-xs px-4 py-2"
                    >
                      واتساپ
                    </a>
                    <a 
                      href={`https://t.me/${telegram.replace('@', '')}`} 
                      target="_blank"
                      className="btn btn-secondary text-xs px-4 py-2"
                    >
                      تلگرام
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )) : (
            // Demo products (stable images)
            [
              { name: 'میز ناهارخوری ۴ نفره بلوط', cat: 'میز ناهارخوری', price: 18500000, img: 'https://picsum.photos/id/29/800/600', inStock: true },
              { name: 'کمد ۳ درب ریلی مدرن', cat: 'کمد دیواری', price: 24800000, img: 'https://picsum.photos/id/160/800/600', inStock: true },
              { name: 'میز تلویزیون دیواری مینیمال', cat: 'میز تلویزیون', price: 9200000, img: 'https://picsum.photos/id/201/800/600', inStock: true },
            ].map((p, i) => (
              <div key={i} className="card rounded-3xl overflow-hidden flex flex-col">
                <div className="img-container aspect-[4/3] bg-black relative">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="uppercase text-xs tracking-widest text-[#c5a26f]">{p.cat}</div>
                  <div className="font-medium text-lg tracking-tight mt-0.5">{p.name}</div>
                  <div className="mt-auto pt-4 flex items-baseline justify-between">
                    <span className="text-lg font-medium tabular-nums">{p.price.toLocaleString('fa-IR')} تومان</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-16 text-center text-sm text-[#a3a3a3]">
          این فروشگاه فقط برای نمایش است. برای خرید از طریق واتساپ یا تماس مستقیم سفارش دهید: <a href="tel:09122809688" className="text-[#c5a26f] hover:underline">۰۹۱۲-۲۸۰۹۶۸۸</a>
        </div>
      </div>
      <Footer />
    </>
  )
}
