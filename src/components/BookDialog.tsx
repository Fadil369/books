import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import type { Book, Category } from '../types'
import { useCart } from '../cart'
import { BookCover } from './BookCover'
import { ShareRow } from './ShareRow'

export function BookDialog({ book, category, onClose }: { book: Book; category?: Category; onClose: () => void }) {
  const { i18n, t } = useTranslation()
  const ar = i18n.language === 'ar'
  const ref = useRef<HTMLDivElement>(null)
  // The parent passes a new onClose on every render; keeping it in a ref stops the effect below
  // from re-running and pulling focus away from the button the reader just pressed.
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  const title = ar ? book.title_ar : book.title_en
  const summary = ar ? book.summary_ar : book.summary_en

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus({ preventScroll: true })
    }
  }, [])

  const cart = useCart()
  const inCart = cart.has(book.slug)
  const priced = typeof book.price_sar === 'number'
  const lang = book.language === 'ar' ? t('langAr') : book.language === 'en' ? t('langEn') : t('langBoth')

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-title"
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl !outline-none sm:rounded-3xl sm:p-8"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
      >
        <div className="grid gap-7 sm:grid-cols-[220px_1fr]">
          <div className="mx-auto w-48 sm:w-full">
            <BookCover title={title} category={book.category} seed={book.slug} size="lg" image={book.cover_url} shape={book.cover_shape} />
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-medical">{category ? (ar ? category.name_ar : category.name_en) : ''}</p>
                <h2 id="book-title" className="mt-1 text-2xl font-bold leading-snug text-ink [text-wrap:balance]">{title}</h2>
              </div>
              <button onClick={onClose} aria-label={t('close')} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-paper text-xl text-slate-brand hover:bg-slate-200">
                ×
              </button>
            </div>
            <h3 className="mt-5 text-sm font-semibold text-slate-brand">{t('about')}</h3>
            <p className="mt-1 max-w-[62ch] leading-8 text-ink/85">{summary}</p>
            {book.preview_url && book.peek && book.peek.length > 0 && (
              <div data-testid="peek" className="mt-5">
                <h3 className="text-sm font-semibold text-slate-brand">{t('lookInside')}</h3>
                <div className="mt-2 grid grid-cols-3 items-start gap-2">
                  {book.peek.map((src, i) => (
                    <a key={src} href={book.preview_url} target="_blank" rel="noopener noreferrer" aria-label={`${t('freeSample')} ${i + 1}`} className="block overflow-hidden rounded-md ring-1 ring-midnight/15 transition hover:ring-medical">
                      <img src={src} alt="" loading="lazy" className="block h-auto w-full" />
                    </a>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {book.payment_url && (
                <a href={book.payment_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-midnight px-6 font-semibold text-white transition-colors hover:bg-medical">
                  {t('buyNow')}
                </a>
              )}
              <button
                onClick={() => { if (inCart) { onClose(); cart.setOpen(true) } else { cart.add(book) } }}
                className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 font-semibold transition-colors ${book.payment_url ? 'border border-midnight/20 text-midnight hover:bg-paper' : 'bg-ember text-white hover:bg-orange-700'}`}
              >
                {inCart ? t('inCart') : t('addToCart')}
              </button>
              {book.preview_url && (
                <a href={book.preview_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-midnight/20 px-6 font-semibold text-midnight transition-colors hover:bg-paper">
                  {t('freeSample')}
                </a>
              )}
              <span className="text-lg font-bold text-ink">{priced ? `${book.price_sar} ${t('sar')}` : t('askPrice')}</span>
            </div>
            <ShareRow book={book} title={title} />
            <dl className="mt-6 border-t border-midnight/10 pt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div><dt className="text-slate-brand">{t('language')}</dt><dd className="font-medium">{lang}</dd></div>
              <div><dt className="text-slate-brand">{t('format')}</dt><dd className="font-medium">{book.format.toUpperCase()}{book.size_mb ? ` · ${Math.round(book.size_mb)} MB` : ''}</dd></div>
              {book.series && <div className="col-span-2"><dt className="text-slate-brand">{t('series')}</dt><dd className="font-medium">{book.series}</dd></div>}
            </dl>
            {book.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {book.tags.map((tag) => <li key={tag} className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-midnight">{tag}</li>)}
              </ul>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
