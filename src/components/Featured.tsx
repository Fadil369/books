import { useTranslation } from 'react-i18next'
import type { Book } from '../types'
import { BookCard } from './BookCard'
import { Pulse } from './Pulse'

export interface Work { book: Book; other?: Book }

export function Featured({ works, category, onOpen }: { works: Work[]; category: (b: Book) => Parameters<typeof BookCard>[0]['category']; onOpen: (b: Book) => void }) {
  const { t } = useTranslation()
  return (
    <section id="featured" data-testid="featured" aria-labelledby="featured-title" className="scroll-mt-16">
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <h2 id="featured-title" className="display text-[2rem] sm:text-[2.5rem]">{t('featuredNovels')}</h2>
        <p className="mt-1 text-slate-brand">{t('featuredSub')}</p>
        <div className="-mx-5 mt-7 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:gap-8 md:overflow-visible md:px-0">
          {works.map(({ book, other }) => (
            <div key={book.id} className="w-[64%] shrink-0 snap-start sm:w-[38%] md:w-auto">
              <BookCard book={book} category={category(book)} onOpen={onOpen} />
              {other && (
                <button type="button" onClick={() => onOpen(other)} className="mt-1 min-h-11 cursor-pointer text-sm font-semibold text-medical underline underline-offset-4">
                  {t('otherEdition')}
                </button>
              )}
            </div>
          ))}
        </div>
        <Pulse className="text-medical/50" />
      </div>
    </section>
  )
}
