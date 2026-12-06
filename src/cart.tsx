import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Book } from './types'

interface CartCtx {
  items: Book[]
  total: number
  has: (slug: string) => boolean
  add: (b: Book) => void
  remove: (slug: string) => void
  clear: () => void
  open: boolean
  setOpen: (v: boolean) => void
}

const Ctx = createContext<CartCtx | null>(null)
const KEY = 'cart.v1'

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Digital books: one copy each, so the cart is a set of slugs. Stale slugs are dropped. */
export function CartProvider({ books, children }: { books: Book[]; children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(slugs))
    } catch {
      /* storage unavailable: cart lasts for this visit only */
    }
  }, [slugs])

  const items = useMemo(() => slugs.map((s) => books.find((b) => b.slug === s)).filter((b): b is Book => !!b), [slugs, books])
  const total = items.reduce((n, b) => n + (b.price_sar ?? 0), 0)
  const add = useCallback((b: Book) => setSlugs((s) => (s.includes(b.slug) ? s : [...s, b.slug])), [])
  const remove = useCallback((slug: string) => setSlugs((s) => s.filter((x) => x !== slug)), [])
  const clear = useCallback(() => setSlugs([]), [])
  const has = useCallback((slug: string) => slugs.includes(slug), [slugs])

  return <Ctx.Provider value={{ items, total, has, add, remove, clear, open, setOpen }}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart outside CartProvider')
  return c
}
