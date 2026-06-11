import type { Metadata } from "next";
import { Geist_Mono, Vazirmatn } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

// Vazirmatn = modern, excellent free Persian font. Replaces previous @font-face + missing IRANYekan woff2 files (which caused load errors/404s).
// next/font preloads + self-hosts at build time (needs network on `npm run build` / deploy - standard and works on Vercel, Railway etc).
const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://farazwoodcraft.ir";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "صنایع چوبی فراز | کابینت، کمد و کارهای چوبی لوکس",
    template: "%s | صنایع چوبی فراز",
  },
  description: "طراحی و ساخت کابینت آشپزخانه، کمد دیواری، روکش PVC و مبلمان چوبی با بالاترین کیفیت. خدمات حرفه‌ای در تهران و حومه با ضمانت. بهترین خدمات در کمترین زمان.",
  keywords: [
    "صنایع چوبی فراز",
    "کابینت آشپزخانه",
    "کمد دیواری",
    "روکش PVC",
    "مبلمان چوبی",
    "کابینت MDF",
    "طراحی کابینت",
    "نجاری لوکس",
    "کابینت مدرن",
    "کابینت کلاسیک",
    "تهران",
  ],
  authors: [{ name: "صنایع چوبی فراز" }],
  openGraph: {
    title: "صنایع چوبی فراز | کابینت و کارهای چوبی لوکس",
    description: "بهترین خدمات کابینت، کمد و کارهای چوبی در کمترین زمان. کیفیت بالا، طراحی مدرن و کلاسیک.",
    images: [{ url: "/og-image.jpg" }],
    locale: "fa_IR",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: 'صنایع چوبی فراز',
    description: 'طراحی و ساخت کابینت آشپزخانه، کمد دیواری و مبلمان چوبی لوکس',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://farazwoodcraft.ir',
    telephone: '09122809688',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'تهران',
      addressCountry: 'IR',
    },
    areaServed: 'تهران و حومه',
  }

  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-[#f5f5f5]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Toaster 
          position="top-center" 
          richColors 
          closeButton 
          className="font-sans"
          toastOptions={{
            style: {
              background: '#171717',
              border: '1px solid #262626',
              color: '#f5f5f5',
            },
          }}
        />
      </body>
    </html>
  );
}
