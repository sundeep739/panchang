/**
 * Small shared UI primitives.
 */

import { type ReactNode } from 'react'

/** A labelled stat, the workhorse of the panchang display. */
export function Stat({
  label,
  value,
  deva,
  sub,
  accent,
  onClick,
  title,
}: {
  label: string
  value: ReactNode
  deva?: string
  sub?: ReactNode
  accent?: boolean
  onClick?: () => void
  title?: string
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      className={`card card-hover group flex w-full flex-col gap-1 p-3.5 text-left ${
        onClick ? 'cursor-pointer' : ''
      }`}
      onClick={onClick}
      title={title}
    >
      <span className="label">{label}</span>
      <span
        className={`value text-[15px] leading-tight ${accent ? 'text-saffron-300' : ''}`}
      >
        {value}
      </span>
      {deva && <span className="deva text-xs text-slate-400">{deva}</span>}
      {sub && <span className="text-xs text-slate-500">{sub}</span>}
    </Tag>
  )
}

/** A section with a heading. */
export function Section({
  title,
  hint,
  action,
  children,
  className = '',
}: {
  title: string
  hint?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`space-y-3 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-200">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** A coloured pill for auspicious / inauspicious / neutral. */
export function QualityChip({
  quality,
  children,
}: {
  quality: 'auspicious' | 'inauspicious' | 'neutral'
  children: ReactNode
}) {
  const cls = {
    auspicious: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25',
    inauspicious: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25',
    neutral: 'bg-slate-500/15 text-slate-300 ring-1 ring-slate-500/20',
  }[quality]
  return <span className={`chip ${cls}`}>{children}</span>
}

/** A thin progress bar showing how far through a limb we are. */
export function FractionBar({ fraction, tone = 'saffron' }: { fraction: number; tone?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, fraction)) * 100)
  const bg = {
    saffron: 'bg-saffron-400',
    emerald: 'bg-emerald-400',
    indigo: 'bg-indigo-400',
    rose: 'bg-rose-400',
  }[tone] ?? 'bg-saffron-400'
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full ${bg} transition-[width] duration-300`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** An empty-state message. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-500">
      {children}
    </div>
  )
}
