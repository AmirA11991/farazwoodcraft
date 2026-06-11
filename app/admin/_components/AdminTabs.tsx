'use client'

import { useState } from 'react'
import AdminOrders from './AdminOrders'
import AdminProducts from './AdminProducts'
import AdminServices from './AdminServices'
import AdminPortfolio from './AdminPortfolio'
import AdminArticles from './AdminArticles'
import AdminPriceSettings from './AdminPriceSettings'

interface AdminTabsProps {
  orders: any[]
  products: any[]
  services: any[]
  portfolio: any[]
  articles: any[]
  priceConfig: any
}

const tabs = [
  { key: 'orders', label: 'سفارش‌ها' },
  { key: 'products', label: 'محصولات' },
  { key: 'services', label: 'خدمات' },
  { key: 'portfolio', label: 'نمونه‌کارها' },
  { key: 'articles', label: 'مقالات' },
  { key: 'prices', label: 'تنظیمات قیمت' },
] as const

type TabKey = typeof tabs[number]['key']

export default function AdminTabs({ orders, products, services, portfolio, articles, priceConfig }: AdminTabsProps) {
  const [active, setActive] = useState<TabKey>('orders')

  const counts: Record<TabKey, number> = {
    orders: orders.length,
    products: products.length,
    services: services.length,
    portfolio: portfolio.length,
    articles: articles.length,
    prices: 0,
  }

  return (
    <div>
      {/* Tab bar - clean, scrollable on mobile */}
      <div className="flex flex-wrap gap-1 mb-8 border-b border-[#262626] pb-1">
        {tabs.map((t) => {
          const isActive = active === t.key
          return (
            <button
              key={t.key}
              onClick={() => setActive(t.key)}
              className={`px-4 py-2 text-sm rounded-t-lg transition-colors flex items-center gap-2 ${isActive
                ? 'bg-[#1f1f1f] text-white border-b-2 border-[#c5a26f]'
                : 'text-[#a3a3a3] hover:text-white hover:bg-[#161616]'
              }`}
            >
              {t.label}
              {counts[t.key] > 0 && (
                <span className="text-[10px] px-1.5 py-px rounded bg-[#262626] text-[#737373] tabular-nums">{counts[t.key]}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* Panels */}
      <div className={active === 'orders' ? 'block' : 'hidden'}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">سفارش‌ها</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#a3a3a3]">{orders.length}</span>
        </div>
        <AdminOrders initialOrders={orders} />
      </div>

      <div className={active === 'products' ? 'block' : 'hidden'}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">محصولات فروشگاه</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#a3a3a3]">{products.length}</span>
        </div>
        <AdminProducts initialProducts={products} />
      </div>

      <div className={active === 'services' ? 'block' : 'hidden'}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">خدمات</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#a3a3a3]">{services.length}</span>
        </div>
        <AdminServices initialServices={services} />
      </div>

      <div className={active === 'portfolio' ? 'block' : 'hidden'}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">نمونه کارها (گالری)</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#a3a3a3]">{portfolio.length}</span>
        </div>
        <AdminPortfolio initialItems={portfolio} />
      </div>

      <div className={active === 'articles' ? 'block' : 'hidden'}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight">مقالات</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#1f1f1f] text-[#a3a3a3]">{articles.length}</span>
        </div>
        <AdminArticles initialArticles={articles} />
      </div>

      <div className={active === 'prices' ? 'block' : 'hidden'}>
        <div className="mb-4">
          <h2 className="text-xl font-semibold tracking-tight">تنظیمات قیمت تخمین‌زن</h2>
          <p className="text-sm text-[#a3a3a3] mt-1">این مقادیر مستقیماً در فرم محاسبه قیمت استفاده می‌شوند و بلافاصله اعمال می‌گردند.</p>
        </div>
        <AdminPriceSettings initialConfig={priceConfig} />
      </div>
    </div>
  )
}
