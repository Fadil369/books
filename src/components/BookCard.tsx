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
      data-testid="book-card"
    >
      <div className="relative w-full">
        <BookCover title={title} category={book.category} seed={book.slug} image={book.cover_url} shape={book.cover_shape} />
        {book.preview_url && (
          <span data-testid="sample-badge" className="absolute -bottom-2.5 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ember px-3 py-1 text-[11px] font-bold leading-none text-white shadow ring-2 ring-white rtl:translate-x-1/2">
            {t('freeSample')}
          </span>
        )}
      </div>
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
