import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  ar: {
    translation: {
      brand: 'برين سايت',
      library: 'مكتبة برين سايت',
      heroTitle: 'اكتشف كتابك القادم واقرأه اليوم',
      heroSub: 'متجر كتب رقمية عربي يجمع الأعمال والتطوير والصحة والتقنية والروايات في مكان واحد، مع معاينة الكتاب قبل الشراء وطلب سريع عبر واتساب.',
      searchPlaceholder: 'ابحث بعنوان الكتاب أو الموضوع',
      browse: 'تصفّح الكتب',
      all: 'الكل',
      sort: 'الترتيب',
      featured: 'مختارة',
      newest: 'الأحدث',
      titleSort: 'العنوان',
      results: '{{count}} كتاب',
      noResults: 'لا توجد كتب مطابقة. جرّب كلمة أخرى أو اختر «الكل».',
      clear: 'مسح البحث',
      preview: 'معاينة الكتاب',
      order: 'اطلب عبر واتساب',
      askPrice: 'اسأل عن السعر',
      close: 'إغلاق',
      about: 'عن الكتاب',
      format: 'الصيغة',
      size: 'الحجم',
      language: 'اللغة',
      series: 'السلسلة',
      langAr: 'العربية',
      langEn: 'الإنجليزية',
      langBoth: 'عربي وإنجليزي',
      sar: 'ر.س',
      books: 'كتاب',
      categories: 'أقسام',
      orderMsg: 'مرحباً، أرغب في طلب كتاب: {{title}}',
      footer: 'جميع الحقوق محفوظة لبرين سايت',
      switchLang: 'English',
      skip: 'تخطَّ إلى المحتوى',
    },
  },
  en: {
    translation: {
      brand: 'BrainSAIT',
      library: 'BrainSAIT Books',
      heroTitle: 'Find your next book and start reading today',
      heroSub: 'An Arabic digital bookstore for business, development, healthcare, technology and fiction, with a preview before you buy and quick ordering on WhatsApp.',
      searchPlaceholder: 'Search by title or topic',
      browse: 'Browse books',
      all: 'All',
      sort: 'Sort',
      featured: 'Featured',
      newest: 'Newest',
      titleSort: 'Title',
      results: '{{count}} books',
      noResults: 'No matching books. Try another word or choose "All".',
      clear: 'Clear search',
      preview: 'Preview book',
      order: 'Order on WhatsApp',
      askPrice: 'Ask for price',
      close: 'Close',
      about: 'About this book',
      format: 'Format',
      size: 'Size',
      language: 'Language',
      series: 'Series',
      langAr: 'Arabic',
      langEn: 'English',
      langBoth: 'Arabic & English',
      sar: 'SAR',
      books: 'books',
      categories: 'categories',
      orderMsg: 'Hello, I would like to order the book: {{title}}',
      footer: 'All rights reserved, BrainSAIT',
      switchLang: 'العربية',
      skip: 'Skip to content',
    },
  },
}

const saved = (() => {
  try {
    return localStorage.getItem('lang')
  } catch {
    return null
  }
})()

void i18n.use(initReactI18next).init({
  resources,
  lng: saved === 'en' ? 'en' : 'ar',
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
})

export function applyDir(lng: string) {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
  try {
    localStorage.setItem('lang', lng)
  } catch {
    /* storage unavailable: fine */
  }
}

export default i18n
