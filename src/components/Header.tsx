import { useTranslation } from 'react-i18next'
import { applyDir, rememberLang } from '../i18n'
import { useCart } from '../cart'

export function Header() {
  const { t, i18n } = useTranslation()
  const { items, setOpen } = useCart()
  const setLang = (next: 'ar' | 'en' | 'am') => {
    void i18n.changeLanguage(next)
    applyDir(next)
    rememberLang(next)
  }
  const activeLang = i18n.language === 'en' || i18n.language === 'am' ? i18n.language : 'ar'
  const langs: Array<{ code: 'ar' | 'en' | 'am'; short: string; label: string }> = [
    { code: 'ar', short: 'ع', label: 'العربية' },
    { code: 'en', short: 'EN', label: 'English' },
    { code: 'am', short: 'አማ', label: 'አማርኛ' },
  ]
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-night/95 px-3 py-2 text-paper backdrop-blur sm:px-8">
      <a href="#" className="flex min-w-0 cursor-pointer items-center gap-2 font-bold sm:gap-3" aria-label={t('library')}>
        <img src="./favicon.svg" alt="" className="size-8 shrink-0 rounded-lg" />
        <span className="truncate text-sm sm:text-base">{t('library')}</span>
      </a>
      <div className="flex shrink-0 items-center gap-1">
        <button onClick={() => setOpen(true)} aria-label={`${t('cart')} (${items.length})`} className="relative grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/15">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H6.2" /><circle cx="9.5" cy="20" r="1.2" /><circle cx="17" cy="20" r="1.2" /></svg>
          {items.length > 0 && <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-ember px-1 text-[11px] font-bold leading-5">{items.length}</span>}
        </button>
        <div role="group" aria-label="Language" className="inline-flex items-center rounded-full border border-white/15 bg-white/10 p-0.5">
          {langs.map(({ code, short, label }) => {
            const active = activeLang === code
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={active}
                aria-label={label}
                lang={code}
                className={`min-h-11 min-w-9 cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors ${
                  active ? 'bg-amber text-night' : 'text-paper/90 hover:bg-white/15'
                }`}
              >
                {short}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
