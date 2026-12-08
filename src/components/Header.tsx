import { useTranslation } from 'react-i18next'
import { applyDir, rememberLang } from '../i18n'
import { useCart } from '../cart'

export function Header() {
  const { t, i18n } = useTranslation()
  const { items, setOpen } = useCart()
  const toggle = () => {
    const next = i18n.language === 'ar' ? 'en' : 'ar'
    void i18n.changeLanguage(next)
    applyDir(next)
    rememberLang(next)
  }
  return (
    <header className="glass absolute inset-x-4 top-4 z-20 mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 text-white sm:inset-x-8">
      <a href="#" className="flex cursor-pointer items-center gap-3 font-bold" aria-label={t('library')}>
        <img src="./favicon.svg" alt="" className="size-8 rounded-lg" />
        <span>{t('library')}</span>
      </a>
      <div className="flex items-center gap-1">
      <button onClick={() => setOpen(true)} aria-label={`${t('cart')} (${items.length})`} className="relative grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/15">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 8H6.2" /><circle cx="9.5" cy="20" r="1.2" /><circle cx="17" cy="20" r="1.2" /></svg>
        {items.length > 0 && <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-ember px-1 text-[11px] font-bold leading-5">{items.length}</span>}
      </button>
      <button onClick={toggle} className="min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold hover:bg-white/15" lang={i18n.language === 'ar' ? 'en' : 'ar'}>
        {t('switchLang')}
      </button>
      </div>
    </header>
  )
}
