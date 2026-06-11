import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format price in Persian style (Iranian Rial)
export function formatPrice(price: number): string {
  if (!price || price <= 0) return 'تماس بگیرید'
  return new Intl.NumberFormat('fa-IR').format(Math.round(price)) + ' تومان'
}

// Persian date formatter
export function formatPersianDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d)
}

// Simple slugify for Persian + English
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0600-\u06FF\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

// Generate a nice order reference
export function generateOrderRef(id: string): string {
  return 'FRZ-' + id.slice(0, 8).toUpperCase()
}
