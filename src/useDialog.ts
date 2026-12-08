import { useEffect, useRef, type RefObject } from 'react'

/** Focus moves in, stays in, and returns on close; Escape closes; the page behind does not scroll. */
export function useDialog(ref: RefObject<HTMLElement | null>, onClose: () => void) {
  // Callers pass a new onClose on every render; a ref keeps the effect from re-running and stealing focus.
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close.current()
      if (e.key !== 'Tab' || !ref.current) return
      const all = [...ref.current.querySelectorAll<HTMLElement>('a[href],button,input,textarea,select')].filter((el) => el.offsetParent)
      const first = all[0]
      const last = all[all.length - 1]
      const at = document.activeElement
      if (e.shiftKey && (at === first || at === ref.current)) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus({ preventScroll: true })
    }
  }, [ref])
}
