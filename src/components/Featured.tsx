import { useTranslation } from 'react-i18next'
import type { Book } from '../types'
import { BookCard } from './BookCard'

export function Featured({ books, category, onOpen }: { books: Book[]; category: (b: Book) => Parameters<typeof BookCard>[0]['category']; onOpen: (b: Book) => void }) {
  const { t } = useTranslation()
  return (
    <section id="featured" data-testid="featured" aria-labelledby="featured-title" className="border-b border-midnight/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 id="featured-title" className="text-2xl font-bold text-ink">{t('featuredNovels')}</h2>
        <p className="mt-1 text-slate-brand">{t('featuredSub')}</p>
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
          {books.map((b) => <BookCard key={b.id} book={b} category={category(b)} onOpen={onOpen} />)}
        </div>
      </div>
    </section>
  )
}
