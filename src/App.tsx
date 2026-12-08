import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, MotionConfig } from 'motion/react'
import catalog from './data/catalog.json'
import categories from './data/categories.json'
import paymentLinks from './data/payment-links.json'
import site from './data/site.json'
import type { Book, Category, CategoryId } from './types'
import { applyDir } from './i18n'
import { config } from './config'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { BookCard } from './components/BookCard'
import { BookDialog } from './components/BookDialog'
import { Featured } from './components/Featured'
import { CartDrawer } from './components/CartDrawer'
import { CartProvider, useCart } from './cart'
import { fold } from './text'

// Only Stripe-hosted checkout URLs are accepted, so a bad entry can never send buyers elsewhere.
const safe = (u?: string) => (u && /^https:\/\/(buy|checkout)\.stripe\.com\//.test(u) ? u : undefined)
const links = paymentLinks as Record<string, string>
const books: Book[] = (catalog as Book[]).map((b) => ({ ...b, payment_url: safe(links[b.slug]) }))
const cats = (categories as Category[]).filter((c) => books.some((b) => b.category === c.id))

function slugFromHash() {
  if (!location.hash.startsWith('#/book/')) return null
  try {
    return decodeURIComponent(location.hash.slice(7))
  } catch {
    return null
  }
}

function Store() {
  const { open: cartOpen } = useCart()
  const { t, i18n } = useTranslation()
  const ar = i18n.language === 'ar'
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [sort, setSort] = useState<'featured' | 'newest' | 'title'>('featured')
  const [freeOnly, setFreeOnly] = useState(false)
  const [openSlug, setOpenSlug] = useState<string | null>(slugFromHash)

  useEffect(() => applyDir(i18n.language), [i18n.language])
  useEffect(() => {
    const onHash = () => setOpenSlug(slugFromHash())
    window.addEventListener('hashchange', onHash)
    window.addEventListener('popstate', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('popstate', onHash)
    }
  }, [])
  useEffect(() => {
    // Only the book address is ours to rewrite; links like #catalog stay as they are.
    if (openSlug) history.replaceState(history.state, '', `#/book/${encodeURIComponent(openSlug)}`)
    else if (location.hash.startsWith('#/book/')) history.replaceState(null, '', location.pathname + location.search)
  }, [openSlug])

  const visible = useMemo(() => {
    const q = fold(query.trim())
    return books
      .filter((b) => (cat === 'all' || b.category === cat))
      .filter((b) => !freeOnly || b.preview_url)
      .filter((b) => !q || fold([b.title_ar, b.title_en, b.summary_ar, b.summary_en, ...b.tags].join(' ')).includes(q))
      // On the home view the novels have their own shelf above, so they are not listed twice.
      .filter((b) => q || cat !== 'all' || freeOnly || b.category !== 'novel')
      .sort((a, b) => sort === 'featured' ? (cats.findIndex((c) => c.id === a.category) - cats.findIndex((c) => c.id === b.category)) || b.created.localeCompare(a.created) : sort === 'newest' ? b.created.localeCompare(a.created) : (ar ? a.title_ar.localeCompare(b.title_ar, 'ar') : a.title_en.localeCompare(b.title_en)))
  }, [query, cat, sort, ar, freeOnly])

  const open = books.find((b) => b.slug === openSlug)
  const catOf = (id: CategoryId) => cats.find((c) => c.id === id)
  // One shelf entry per novel: the edition in the reader's language, with a way to the other.
  const lang = ar ? 'ar' : 'en'
  const works = site.featured[lang].flatMap((slug, i) => books.filter((b) => b.slug === slug).map((book) => ({
    book,
    other: books.find((b) => b.slug === site.featured[ar ? 'en' : 'ar'][i] && b.slug !== slug),
  })))
  const hero = books.find((b) => b.slug === `between-one-beat-and-another-${ar ? 'arabic' : 'english'}`)!
  const browsing = !query.trim() && cat === 'all' && !freeOnly

  // Opening from the page adds a history entry, so Back closes the book instead of leaving the store.
  const openBook = (b: Book) => {
    history.pushState({ book: true }, '', `#/book/${b.slug}`)
    setOpenSlug(b.slug)
  }
  const closeBook = () => {
    if (history.state?.book) history.back()
    setOpenSlug(null)
  }

  return (
    <>
      <a href="#catalog" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t('skip')}</a>
      <Header />
      <Hero book={hero} onOpen={openBook} />
      {browsing && <Featured works={works} category={(b) => catOf(b.category)} onOpen={openBook} />}
      <main id="catalog" className="mx-auto max-w-6xl scroll-mt-4 px-5 py-14 sm:px-8">
        <h2 className="display text-[2rem] sm:text-[2.5rem]">{browsing ? t('guides') : t('allBooks')}</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchPlaceholder')}
          className="mb-5 mt-4 min-h-13 w-full max-w-md rounded-full border border-midnight/20 bg-white px-5 text-base focus:border-medical"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label={t('categories')} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ id: 'all' as const, label: t('all') }, ...cats.map((c) => ({ id: c.id, label: ar ? c.name_ar : c.name_en }))].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`min-h-11 shrink-0 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors ${cat === c.id ? 'bg-midnight text-white' : 'bg-white text-midnight ring-1 ring-midnight/15 hover:ring-midnight/40'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={freeOnly}
            onClick={() => setFreeOnly((v) => !v)}
            className={`min-h-11 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors ${freeOnly ? 'bg-ember text-white' : 'bg-white text-midnight ring-1 ring-midnight/15 hover:ring-midnight/40'}`}
          >
            {t('freeOnly')}
          </button>
          <label className="flex items-center gap-2 text-sm text-slate-brand">
            {t('sort')}
            <select value={sort} onChange={(e) => setSort(e.target.value as 'featured' | 'newest' | 'title')} className="min-h-11 cursor-pointer rounded-full bg-white px-4 font-medium text-ink ring-1 ring-midnight/15">
              <option value="featured">{t('featured')}</option>
              <option value="newest">{t('newest')}</option>
              <option value="title">{t('titleSort')}</option>
            </select>
          </label>
          </div>
        </div>
        <p className="mt-6 text-sm text-slate-brand" aria-live="polite">{t('results', { count: visible.length })}</p>
        {visible.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center">
            <p className="text-slate-brand">{t('noResults')}</p>
            <button onClick={() => { setQuery(''); setCat('all'); setFreeOnly(false) }} className="mt-4 min-h-11 cursor-pointer rounded-full bg-midnight px-6 font-semibold text-white">{t('clear')}</button>
          </div>
        ) : (
          <div className={`mt-8 grid items-start gap-x-6 gap-y-8 ${cat === 'novel' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {visible.map((b) => <BookCard key={b.id} book={b} category={catOf(b.category)} onOpen={openBook} />)}
          </div>
        )}
      </main>
      <footer className="border-t border-midnight/10 py-10 text-center text-sm text-slate-brand">
        <p className="mx-auto mb-3 max-w-[56ch] px-5 leading-7">{t('checkoutNote')}</p>
        <p className="mb-4"><a className="inline-flex min-h-11 items-center rounded-full bg-order px-6 font-semibold text-white" href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noopener noreferrer">{t('contactWhatsApp')}</a></p>
        <p>© {new Date().getFullYear()} {t('footer')}</p>
        <p className="mt-2"><a className="font-semibold text-medical underline" href={site.blog} target="_blank" rel="noopener noreferrer">{t('blog')}</a></p>
        {config.email && <p className="mt-1"><a className="underline" href={`mailto:${config.email}`}>{config.email}</a></p>}
      </footer>
      <AnimatePresence>
        {open && <BookDialog book={open} category={catOf(open.category)} onClose={closeBook} />}
      </AnimatePresence>
      <AnimatePresence>{cartOpen && <CartDrawer />}</AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider books={books}>
        <Store />
      </CartProvider>
    </MotionConfig>
  )
}
