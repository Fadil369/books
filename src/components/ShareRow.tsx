import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Book } from '../types'
import site from '../data/site.json'

/** The public address of one book: a small page with its own link preview (scripts/share-pages.mjs). */
const bookUrl = (slug: string) => `${site.url}book/${slug}/`

const pill = 'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-midnight ring-1 ring-midnight/20 transition-colors hover:ring-medical'

export function ShareRow({ book, title }: { book: Book; title: string }) {
  const { t } = useTranslation()
  const [copy, setCopy] = useState<{ slug: string; ok: boolean } | null>(null)
  const state = copy?.slug === book.slug ? copy : null
  const url = bookUrl(book.slug)
  const text = t(book.preview_url ? 'shareTextSample' : 'shareText', { title })

  const copyLink = () => {
    const done = (ok: boolean) => setCopy({ slug: book.slug, ok })
    if (!navigator.clipboard) return done(false)
    navigator.clipboard.writeText(url).then(() => done(true), () => done(false))
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="me-1 text-sm font-semibold text-slate-brand">{t('shareLabel')}</span>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer" className={pill}>{t('shareWhatsApp')}</a>
        <button type="button" onClick={copyLink} className={pill}>{state?.ok ? t('copied') : t('copyLink')}</button>
        {typeof navigator.share === 'function' && (
          <button type="button" onClick={() => { navigator.share({ title, text, url }).catch(() => {}) }} className={pill}>{t('shareMore')}</button>
        )}
      </div>
      <span className="sr-only" aria-live="polite">{state?.ok ? t('copied') : ''}</span>
      {state && !state.ok && <input readOnly dir="ltr" value={url} onFocus={(e) => e.target.select()} aria-label={t('copyLink')} className="mt-2 w-full rounded-lg border border-midnight/20 px-3 py-2 text-sm" />}
    </div>
  )
}
