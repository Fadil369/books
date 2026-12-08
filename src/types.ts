export type CategoryId = 'business' | 'develop' | 'gov' | 'healthcare' | 'novel'

export interface Book {
  id: string
  slug: string
  title_ar: string
  title_en: string
  author: string
  category: CategoryId
  series: string | null
  language: 'ar' | 'en' | 'ar-en'
  summary_ar: string
  summary_en: string
  tags: string[]
  format: 'pdf' | 'doc'
  size_mb: number | null
  /** Optional public sample (a few pages). Never the full book. */
  preview_url?: string
  /** First sample page, shown as the cover. Made by scripts/samples. */
  cover_url?: string
  cover_shape?: 'portrait' | 'landscape'
  /** Up to three sample pages shown inside the book window. */
  peek?: string[]
  created: string
  /** Optional price in SAR. Leave out to show "ask for price". */
  price_sar?: number
  /** Stripe Payment Link for this book (from src/data/payment-links.json). */
  payment_url?: string
}

export interface Category {
  id: CategoryId
  name_ar: string
  name_en: string
  description_ar: string
  count: number
}
