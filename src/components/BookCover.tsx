import type { CategoryId } from '../types'

// NEURAL: brand gradients per category. The book's first sample page goes on top; without one the cover is typeset.
const palette: Record<CategoryId, [string, string, string]> = {
  business: ['#1a365d', '#2b6cb8', '#0ea5e9'],
  develop: ['#0b1220', '#1a365d', '#0ea5e9'],
  gov: ['#1a365d', '#334155', '#64748b'],
  healthcare: ['#0c4a6e', '#0ea5e9', '#7dd3fc'],
  novel: ['#0e1a1c', '#4a1616', '#8a2424'],
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function BookCover({ title, category, seed, size = 'md', image, shape }: { title: string; category: CategoryId; seed: string; size?: 'sm' | 'md' | 'lg'; image?: string; shape?: 'portrait' | 'landscape' }) {
  const [a, b, c] = palette[category]
  const angle = 130 + (hash(seed) % 70)
  const dotX = 15 + (hash(seed + 'x') % 70)
  const lg = size === 'lg'
  const ratio = category === 'novel' ? 'aspect-[2/3]' : 'aspect-video'
  const frame = `relative ${ratio} w-full overflow-hidden rounded-md shadow-[0_18px_34px_-20px_rgb(14_26_28/0.7)]`
  const background = `linear-gradient(${angle}deg, ${a} 0%, ${b} 62%, ${c} 130%)`
  if (image) {
    return (
      <div className={`${frame} bg-night`} aria-hidden="true">
        <img src={image} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full ${shape === 'portrait' && category === 'novel' ? 'object-cover' : 'object-contain'}`} />
      </div>
    )
  }
  return (
    <div
      className={frame}
      style={{ background }}
      aria-hidden="true"
    >
      <div className="absolute inset-y-0 start-0 w-[7%] bg-black/25" />
      <div className="absolute inset-y-0 start-[7%] w-px bg-white/20" />
      <div
        className="absolute size-[70%] rounded-full border border-white/20"
        style={{ top: '-18%', insetInlineEnd: `${dotX - 60}%` }}
      />
      <div className="absolute size-[45%] rounded-full border border-white/15" style={{ bottom: '-12%', insetInlineStart: '20%' }} />
      <div className={`absolute inset-0 flex flex-col justify-end ps-[16%] pe-[9%] ${lg ? 'pb-8' : 'pb-5'}`}>
        <div className="mb-3 h-[3px] w-8 bg-white/70" />
        {size !== 'sm' && <>
        <p className={`font-bold leading-snug text-white [text-wrap:balance] ${lg ? 'text-2xl' : 'text-[15px]'} line-clamp-2`}>{title}</p>
        </>}
      </div>
    </div>
  )
}
