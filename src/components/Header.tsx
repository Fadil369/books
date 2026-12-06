import { useTranslation } from 'react-i18next'
import { applyDir } from '../i18n'

export function Header() {
  const { t, i18n } = useTranslation()
  const toggle = () => {
    const next = i18n.language === 'ar' ? 'en' : 'ar'
    void i18n.changeLanguage(next)
    applyDir(next)
  }
  return (
    <header className="glass absolute inset-x-4 top-4 z-20 mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 text-white sm:inset-x-8">
      <a href="#" className="flex cursor-pointer items-center gap-3 font-bold" aria-label={t('library')}>
        <img src="./favicon.svg" alt="" className="size-8 rounded-lg" />
        <span>{t('library')}</span>
      </a>
      <button onClick={toggle} className="min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold hover:bg-white/15" lang={i18n.language === 'ar' ? 'en' : 'ar'}>
        {t('switchLang')}
      </button>
    </header>
  )
}
