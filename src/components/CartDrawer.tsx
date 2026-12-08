import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { useCart } from '../cart'
import { config } from '../config'
import { useDialog } from '../useDialog'
import { latinDigits } from '../text'
import { BookCover } from './BookCover'

type Step = 'cart' | 'details' | 'sent'

export function CartDrawer() {
  const { t, i18n } = useTranslation()
  const ar = i18n.language === 'ar'
  const { items, total, remove, clear, setOpen } = useCart()
  const [step, setStep] = useState<Step>('cart')
  const [form, setForm] = useState({ name: '', phone: '', city: '', notes: '' })
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean }>({})
  const [sentTotal, setSentTotal] = useState(0)
  const [link, setLink] = useState('')
  const close = () => setOpen(false)

  const panel = useRef<HTMLElement>(null)
  useDialog(panel, close)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const digits = latinDigits(form.phone).replace(/[\s()+-]/g, '')
    const err = { name: form.name.trim().length < 2, phone: !/^\d{9,15}$/.test(digits) }
    setErrors(err)
    if (err.name || err.phone) return
    // The shop reads orders in Arabic, so the message is always Arabic.
    const lines = [
      'طلب جديد من مكتبة برين سايت',
      '',
      ...items.map((b, i) => `${i + 1}. ${b.title_ar} - ${b.price_sar ?? 0} ر.س`),
      '',
      `الإجمالي: ${total} ر.س`,
      '',
      `الاسم: ${form.name.trim()}`,
      `الجوال: ${digits}`,
      form.city.trim() && `المدينة: ${form.city.trim()}`,
      form.notes.trim() && `ملاحظات: ${form.notes.trim()}`,
    ].filter((l): l is string => typeof l === 'string')
    const url = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank', 'noopener,noreferrer')
    // The cart is kept until the buyer says it was sent: an in-app browser may block the window.
    setLink(url)
    setSentTotal(total)
    setStep('sent')
  }

  const field = 'mt-1 min-h-12 w-full rounded-xl border border-midnight/20 bg-white px-4 text-base outline-none focus:border-signal'

  return (
    <motion.div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <motion.aside
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('cart')}
        className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-2xl !outline-none"
        initial={{ x: ar ? '-100%' : '100%' }}
        animate={{ x: 0 }}
        exit={{ x: ar ? '-100%' : '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 320 }}
      >
        <div className="flex items-center justify-between border-b border-midnight/10 px-6 py-4">
          <h2 className="text-xl font-bold">{step === 'details' ? t('checkout') : t('cart')}</h2>
          <button onClick={close} aria-label={t('close')} className="grid size-11 cursor-pointer place-items-center rounded-full bg-paper text-xl text-slate-brand hover:bg-slate-200">×</button>
        </div>

        {step === 'sent' && (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid size-16 place-items-center rounded-full bg-signal/15 text-3xl text-signal" aria-hidden="true">✓</div>
            <h3 className="mt-5 text-xl font-bold">{t('sentTitle')}</h3>
            <p className="mt-2 max-w-[34ch] leading-7 text-slate-brand">{t('sentBody', { total: sentTotal })}</p>
            <a href={link} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-order px-8 font-semibold text-white">{t('openWhatsApp')}</a>
            <button onClick={() => { clear(); close() }} className="mt-3 min-h-12 cursor-pointer rounded-full border border-midnight/20 px-8 font-semibold text-midnight">{t('sentClear')}</button>
            <button onClick={close} className="mt-2 min-h-11 cursor-pointer px-4 font-semibold text-medical underline">{t('continueShopping')}</button>
          </div>
        )}

        {step === 'cart' && (
          items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <p className="text-slate-brand">{t('cartEmpty')}</p>
              <button onClick={close} className="mt-5 min-h-12 cursor-pointer rounded-full bg-midnight px-8 font-semibold text-white">{t('continueShopping')}</button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-midnight/10 overflow-y-auto px-6">
                {items.map((b) => (
                  <li key={b.slug} className="flex items-center gap-4 py-4">
                    <div className="w-14 shrink-0"><BookCover title="" category={b.category} seed={b.slug} size="sm" image={b.cover_url} shape={b.cover_shape} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[15px] font-semibold leading-snug">{ar ? b.title_ar : b.title_en}</p>
                      <p className="mt-1 text-sm text-slate-brand">{b.price_sar} {t('sar')}</p>
                    </div>
                    {b.payment_url && <a href={b.payment_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-midnight px-4 text-sm font-semibold text-white hover:bg-medical">{t('payItem')}</a>}
                    <button onClick={() => remove(b.slug)} className="min-h-10 cursor-pointer rounded-full px-3 text-sm font-medium text-ember hover:bg-orange-50">{t('remove')}</button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-midnight/10 px-6 py-5">
                <div className="flex items-center justify-between text-lg font-bold"><span>{t('total')}</span><span>{total} {t('sar')}</span></div>
                <button onClick={() => setStep('details')} className="mt-4 min-h-12 w-full cursor-pointer rounded-full bg-ember font-semibold text-white hover:bg-orange-700">{t('checkout')}</button>
              </div>
            </>
          )
        )}

        {step === 'details' && (
          <form onSubmit={submit} noValidate className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
            <label className="block text-sm font-medium">{t('fName')}
              <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" aria-invalid={errors.name} />
              {errors.name && <span className="mt-1 block text-sm text-ember">{t('errName')}</span>}
            </label>
            <label className="mt-4 block text-sm font-medium">{t('fPhone')}
              <input className={field} dir="ltr" inputMode="tel" placeholder="05XXXXXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" aria-invalid={errors.phone} />
              {errors.phone && <span className="mt-1 block text-sm text-ember">{t('errPhone')}</span>}
            </label>
            <label className="mt-4 block text-sm font-medium">{t('fCity')}
              <input className={field} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" />
            </label>
            <label className="mt-4 block text-sm font-medium">{t('fNotes')}
              <textarea className={`${field} py-3`} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
            <div className="mt-6 flex items-center justify-between text-lg font-bold"><span>{t('total')}</span><span>{total} {t('sar')}</span></div>
            <p className="mt-2 text-sm leading-6 text-slate-brand">{t('checkoutNote')}</p>
            <button type="submit" className="mt-4 min-h-12 w-full cursor-pointer rounded-full bg-order font-semibold text-white hover:brightness-110">{t('sendOrder')}</button>
            <button type="button" onClick={() => setStep('cart')} className="mt-2 min-h-12 w-full cursor-pointer rounded-full font-semibold text-midnight hover:bg-paper">{t('back')}</button>
          </form>
        )}
      </motion.aside>
    </motion.div>
  )
}
