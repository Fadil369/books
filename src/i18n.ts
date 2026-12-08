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
      freeSample: 'عينة مجانية',
      freeOnly: 'عينات مجانية فقط',
      lookInside: 'ألقِ نظرة داخل الكتاب',
      shareLabel: 'شارك الكتاب',
      shareWhatsApp: 'واتساب',
      copyLink: 'نسخ الرابط',
      copied: 'تم نسخ الرابط',
      shareMore: 'خيارات أخرى',
      shareText: '«{{title}}» في مكتبة برين سايت',
      shareTextSample: 'اقرأ عينة مجانية من «{{title}}» في مكتبة برين سايت',
      featuredNovels: 'روايات مختارة',
      featuredSub: 'اقرأ البداية مجاناً ثم قرّر',
      blog: 'مدونة المؤلف',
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
      buyNow: 'اشترِ الآن',
      payItem: 'ادفع',
      cart: 'السلة',
      addToCart: 'أضف إلى السلة',
      inCart: 'في السلة · عرض السلة',
      cartEmpty: 'سلتك فارغة. تصفّح الكتب وأضف ما يعجبك.',
      continueShopping: 'متابعة التسوق',
      remove: 'حذف',
      total: 'الإجمالي',
      checkout: 'إتمام الطلب',
      back: 'رجوع إلى السلة',
      fName: 'الاسم الكامل',
      fPhone: 'رقم الجوال',
      fCity: 'المدينة (اختياري)',
      fNotes: 'ملاحظات (اختياري)',
      errName: 'اكتب اسمك.',
      errPhone: 'اكتب رقم جوال صحيح، من 9 إلى 15 رقماً.',
      checkoutNote: 'سيُفتح واتساب برسالة جاهزة بتفاصيل طلبك. نؤكد معك السعر وطريقة الدفع والتسليم هناك.',
      sendOrder: 'إرسال الطلب عبر واتساب',
      sentTitle: 'تم تجهيز طلبك',
      sentBody: 'أرسل الرسالة في واتساب لتأكيد الطلب. إجمالي طلبك {{total}} ر.س.',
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
      freeSample: 'Free sample',
      freeOnly: 'Free samples only',
      lookInside: 'Look inside',
      shareLabel: 'Share this book',
      shareWhatsApp: 'WhatsApp',
      copyLink: 'Copy link',
      copied: 'Link copied',
      shareMore: 'More options',
      shareText: '“{{title}}” at BrainSAIT Books',
      shareTextSample: 'Read a free sample of “{{title}}” at BrainSAIT Books',
      featuredNovels: 'Featured novels',
      featuredSub: 'Read the opening free, then decide',
      blog: "The author's blog",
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
      buyNow: 'Buy now',
      payItem: 'Pay',
      cart: 'Cart',
      addToCart: 'Add to cart',
      inCart: 'In cart · View cart',
      cartEmpty: 'Your cart is empty. Browse the books and add what you like.',
      continueShopping: 'Continue shopping',
      remove: 'Remove',
      total: 'Total',
      checkout: 'Checkout',
      back: 'Back to cart',
      fName: 'Full name',
      fPhone: 'Mobile number',
      fCity: 'City (optional)',
      fNotes: 'Notes (optional)',
      errName: 'Enter your name.',
      errPhone: 'Enter a valid mobile number, 9 to 15 digits.',
      checkoutNote: 'WhatsApp will open with a ready message containing your order. We confirm the price, payment method and delivery there.',
      sendOrder: 'Send order on WhatsApp',
      sentTitle: 'Your order is ready',
      sentBody: 'Send the message in WhatsApp to confirm. Your order total is {{total}} SAR.',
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
// A language the reader picked wins; otherwise a share link may ask for English with ?lang=en.
const wanted = saved ?? new URLSearchParams(location.search).get('lang')

void i18n.use(initReactI18next).init({
  resources,
  lng: wanted === 'en' ? 'en' : 'ar',
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
})

export function applyDir(lng: string) {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
}

export function rememberLang(lng: string) {
  try {
    localStorage.setItem('lang', lng)
  } catch {
    /* storage unavailable: fine */
  }
}

export default i18n
