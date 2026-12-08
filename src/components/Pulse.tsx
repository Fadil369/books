/** The heartbeat line from the cover of "Between One Beat and Another": the shop's one signature mark. */
export function Pulse({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className={`block h-6 w-full ${className}`} aria-hidden="true" fill="none">
      <path d="M0 22H470l14-6 12 6h22l10 9 16-29 18 36 12-16h26l16-8 14 8H1200" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" pathLength={1} className={draw ? 'pulse-draw' : ''} />
    </svg>
  )
}
