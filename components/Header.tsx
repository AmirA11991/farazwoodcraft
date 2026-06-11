'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, Phone } from 'lucide-react'

const navItems = [
  { href: '/#home', label: 'خانه' },
  { href: '/samples', label: 'نمونه کارها' },
  { href: '/articles', label: 'مقالات' },
  { href: '/shop', label: 'فروشگاه' },
  { href: '/services', label: 'کارهای خدماتی' },
  { href: '/order', label: 'ثبت سفارش' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-lg border-b border-[#262626]">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-[#f4f1e9] flex items-center justify-center">
            <span className="text-[#0a0a0a] font-semibold text-xl tracking-[-1.5px]">ف</span>
          </div>
          <div>
            <div className="font-semibold text-xl tracking-[-0.5px] text-[#f5f5f5]">صنایع چوبی فراز</div>
            <div className="text-[10px] text-[#737373] -mt-1">FARAZ WOODEN INDUSTRIES</div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[#a3a3a3] hover:text-[#f5f5f5] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Contact + Mobile Menu */}
        <div className="flex items-center gap-3">
          <a
            href="tel:09122809688"
            className="hidden sm:flex items-center gap-2 text-sm px-4 py-2 rounded-full border border-[#262626] hover:bg-[#121212] transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>۰۹۱۲-۲۸۰۹۶۸۸</span>
          </a>

          <Link
            href="/order"
            className="btn btn-primary text-sm px-5 py-2 hidden sm:inline-flex"
          >
            ثبت سفارش
          </Link>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-[#a3a3a3]"
            aria-label="منو"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#262626] bg-[#0a0a0a]">
          <nav className="flex flex-col px-6 py-6 gap-1 text-base">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-[#a3a3a3] active:text-white border-b border-[#1f1f1f] last:border-0"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/order"
              onClick={() => setMobileOpen(false)}
              className="mt-4 btn btn-primary w-full justify-center"
            >
              ثبت سفارش و تخمین قیمت
            </Link>
            <a href="tel:09122809688" className="mt-2 flex justify-center py-3 text-sm text-[#a3a3a3]">
              تماس: ۰۹۱۲-۲۸۰۹۶۸۸
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
