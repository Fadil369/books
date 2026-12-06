import { MeshGradient } from '@paper-design/shaders-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Hero({ query, onQuery, total, cats }: { query: string; onQuery: (q: string) => void; total: number; cats: number }) {
  const { t } = useTranslation()
  return (
    <section className="relative isolate overflow-hidden bg-black text-white">
      {/* NEURAL: two stacked mesh gradients; primary 0.3, secondary 0.2, 60% overlay for depth */}
      <div className="absolute inset-0 -z-10 bg-black" aria-hidden="true">
        <MeshGradient className="absolute inset-0 size-full" colors={['#000000', '#1a1033', '#6d28d9', '#a78bfa', '#ffffff']} distortion={0.8} swirl={0.1} speed={reduce ? 0 : 0.3} />
        <MeshGradient className="absolute inset-0 size-full opacity-60" colors={['#000000', '#2b6cb8', '#7c3aed', '#000000']} distortion={1} swirl={0.3} grainOverlay={0.25} speed={reduce ? 0 : 0.2} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
      </div>
      <div className="mx-auto flex min-h-[78dvh] max-w-6xl flex-col justify-end px-5 pb-14 pt-32 sm:px-8 sm:pb-20">
        <motion.h1
          className="max-w-[18ch] text-[clamp(2.4rem,7.5vw,5.2rem)] font-bold leading-[1.15] [text-wrap:balance]"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          {t('heroTitle')}
        </motion.h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-8 text-white/80">{t('heroSub')}</p>
        <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
          <label className="glass flex min-h-14 w-full max-w-md items-center gap-3 rounded-full px-5 focus-within:border-white/50">
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-white/70" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && document.getElementById('catalog')?.scrollIntoView()}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="w-full bg-transparent text-base text-white outline-none placeholder:text-white/55"
            />
          </label>
          <a href="#catalog" className="inline-flex min-h-14 cursor-pointer items-center justify-center rounded-full bg-white px-8 font-semibold text-ink transition-colors hover:bg-signal hover:text-white">
            {t('browse')}
          </a>
        </div>
        <p className="mt-8 text-sm text-white/70">{total} {t('books')} · {cats} {t('categories')}</p>
      </div>
    </section>
  )
}
