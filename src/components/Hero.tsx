import { useTranslation } from 'react-i18next'
import type { Book } from '../types'
import { Pulse } from './Pulse'

// The store opens where the novel does. Both sentences are quoted from the public free sample.
const line = {
  ar: 'كان الحمالون يقولون إن المصعد رقم ثلاثة في الجناح الشرقي يتوقف بين الطوابق تمامًا في الساعة 3:47 صباحًا إذا ركبته وحدك.',
  en: 'The porters said that Elevator Three in the east wing would stop between floors at exactly 3:47 AM if you rode it alone.',
}

export function Hero({ book, onOpen }: { book: Book; onOpen: (b: Book) => void }) {
  const { t, i18n } = useTranslation()
  const ar = i18n.language === 'ar'
  return (
    <section data-testid="hero" className="night-glow relative overflow-hidden bg-night text-paper">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 pb-6 pt-24 sm:px-8 sm:pt-28 md:grid-cols-[1fr_300px] md:gap-16">
        <div>
          <p dir="ltr" className="numerals text-start text-6xl leading-none text-amber sm:text-8xl rtl:text-right">3:47</p>
          <h1 className="display quote mt-5 max-w-[24ch] text-[1.75rem] leading-[1.65] sm:text-[2.6rem] sm:leading-[1.55] ltr:leading-[1.3] ltr:sm:leading-[1.2]">
            {ar ? `«${line.ar}»` : `“${line.en}”`}
          </h1>
          <div className="mt-6 flex items-center gap-4">
            <img src={book.cover_url} alt="" className="w-14 rounded-sm shadow-lg md:hidden" />
            <p className="leading-7 text-paper/80">
              <span className="block font-semibold text-paper">{ar ? 'بين نبضة وأخرى' : 'Between One Beat and Another'}</span>
              {ar ? 'د. محمد الفاضل' : 'Dr. Mohamed El Fadil'}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={book.preview_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-13 w-full items-center justify-center rounded-full bg-amber px-8 font-bold text-ink transition-colors hover:bg-paper sm:w-auto">
              {t('keepReading')}
            </a>
            <button type="button" onClick={() => onOpen(book)} className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center rounded-full border border-paper/30 px-7 font-semibold hover:bg-paper/10 sm:w-auto">
              {t('orderBook', { price: book.price_sar })}
            </button>
          </div>
        </div>
        <button type="button" onClick={() => onOpen(book)} aria-label={ar ? book.title_ar : book.title_en} className="door hidden cursor-pointer md:block">
          <img src={book.cover_url} alt="" className="w-full rounded-md" />
        </button>
      </div>
      <Pulse draw className="text-amber/80" />
    </section>
  )
}
