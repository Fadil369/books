import { useTranslation } from 'react-i18next'
import type { Book, Category } from '../types'
import { BookCover } from './BookCover'

export function BookCard({ book, category, onOpen }: { book: Book; category?: Category; onOpen: (b: Book) => void }) {
  const { i18n, t } = useTranslation()
  const ar = i18n.language === 'ar'
  const title = ar ? book.title_ar : book.title_en
  return (
    <button
      type="button"
      onClick={() => onOpen(book)}
      className="group flex w-full cursor-pointer flex-col text-start transition-transform duration-200 hover:-translate-y-1.5 focus-visible:-translate-y-1.5"
      aria-label={title}
    >
      <BookCover title={title} category={book.category} seed={book.slug} />
      <div className="mt-4 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">{title}</h3>
      </div>
      <p className="mt-1 text-sm text-slate-brand">
        {category ? (ar ? category.name_ar : category.name_en) : ''}
        {book.price_sar ? ` · ${book.price_sar} ${t('sar')}` : ''}
      </p>
    </button>
  )
}
