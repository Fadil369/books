import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence } from 'motion/react'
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
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    // Only the book address is ours to rewrite; links like #catalog stay as they are.
    if (openSlug) history.replaceState(null, '', `#/book/${encodeURIComponent(openSlug)}`)
    else if (location.hash.startsWith('#/book/')) history.replaceState(null, '', location.pathname + location.search)
  }, [openSlug])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return books
      .filter((b) => (cat === 'all' || b.category === cat))
      .filter((b) => !freeOnly || b.preview_url)
      .filter((b) => !q || [b.title_ar, b.title_en, b.summary_ar, b.summary_en, ...b.tags].join(' ').toLowerCase().includes(q))
      .sort((a, b) => sort === 'featured' ? (cats.findIndex((c) => c.id === a.category) - cats.findIndex((c) => c.id === b.category)) || b.created.localeCompare(a.created) : sort === 'newest' ? b.created.localeCompare(a.created) : (ar ? a.title_ar.localeCompare(b.title_ar, 'ar') : a.title_en.localeCompare(b.title_en)))
  }, [query, cat, sort, ar, freeOnly])

  const open = books.find((b) => b.slug === openSlug)
  const catOf = (id: CategoryId) => cats.find((c) => c.id === id)
  const featured = site.featured[ar ? 'ar' : 'en'].flatMap((slug) => books.filter((b) => b.slug === slug))
  const browsing = !query.trim() && cat === 'all' && !freeOnly

  return (
    <>
      <a href="#catalog" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t('skip')}</a>
      <Header />
      <Hero query={query} onQuery={setQuery} total={books.length} cats={cats.length} />
      {browsing && <Featured books={featured} category={(b) => catOf(b.category)} onOpen={(x) => setOpenSlug(x.slug)} />}
      <main id="catalog" className="mx-auto max-w-6xl scroll-mt-4 px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label={t('categories')} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ id: 'all' as const, label: t('all') }, ...cats.map((c) => ({ id: c.id, label: ar ? c.name_ar : c.name_en }))].map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === c.id}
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
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((b) => <BookCard key={b.id} book={b} category={catOf(b.category)} onOpen={(x) => setOpenSlug(x.slug)} />)}
          </div>
        )}
      </main>
      <footer className="border-t border-midnight/10 py-10 text-center text-sm text-slate-brand">
        <p>© {new Date().getFullYear()} {t('footer')}</p>
        <p className="mt-2"><a className="font-semibold text-medical underline" href={site.blog} target="_blank" rel="noopener noreferrer">{t('blog')}</a></p>
        {config.email && <p className="mt-1"><a className="underline" href={`mailto:${config.email}`}>{config.email}</a></p>}
      </footer>
      <AnimatePresence>
        {open && <BookDialog book={open} category={catOf(open.category)} onClose={() => setOpenSlug(null)} />}
      </AnimatePresence>
      <AnimatePresence>{cartOpen && <CartDrawer />}</AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <CartProvider books={books}>
      <Store />
    </CartProvider>
  )
}
