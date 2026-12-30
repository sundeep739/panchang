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
  icon,
  onClick,
  title,
}: {
  label: string
  value: ReactNode
  deva?: string
  sub?: ReactNode
  accent?: boolean
  icon?: ReactNode
  onClick?: () => void
  title?: string
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      className={`card group flex w-full flex-col gap-1 p-3.5 text-left ${
        onClick ? 'card-hover cursor-pointer' : ''
      }`}
      onClick={onClick}
      title={title}
    >
      <span className="label flex items-center gap-1.5">
        {icon}
        {label}
      </span>
      <span className={`value text-base leading-tight ${accent ? 'text-saffron-700' : ''}`}>
        {value}
      </span>
      {deva && <span className="deva text-xs text-ink-muted">{deva}</span>}
      {sub && <span className="text-xs text-ink-muted">{sub}</span>}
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
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="heading text-xl">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Colour tokens for auspicious / inauspicious / neutral, shared by every view. */
export const QUALITY = {
  auspicious: {
    chip: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
    soft: 'bg-emerald-50 border-emerald-200',
    bar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
  },
  inauspicious: {
    chip: 'bg-kumkum-50 text-kumkum-700 ring-1 ring-kumkum-200',
    soft: 'bg-kumkum-50 border-kumkum-200',
    bar: 'bg-kumkum-500',
    dot: 'bg-kumkum-500',
    text: 'text-kumkum-600',
  },
  neutral: {
    chip: 'bg-night-50 text-night-700 ring-1 ring-night-100',
    soft: 'bg-night-50 border-night-100',
    bar: 'bg-night-500',
    dot: 'bg-night-500',
    text: 'text-night-600',
  },
} as const

/** A coloured pill for auspicious / inauspicious / neutral. */
export function QualityChip({
  quality,
  children,
}: {
  quality: 'auspicious' | 'inauspicious' | 'neutral'
  children: ReactNode
}) {
  return <span className={`chip ${QUALITY[quality].chip}`}>{children}</span>
}

/** A thin progress bar showing how far through a limb we are. */
export function FractionBar({ fraction, tone = 'saffron' }: { fraction: number; tone?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, fraction)) * 100)
  const bg = {
    saffron: 'bg-gradient-to-r from-saffron-400 to-saffron-600',
    emerald: 'bg-gradient-to-r from-emerald-400 to-emerald-600',
    indigo: 'bg-gradient-to-r from-night-500 to-night-700',
    rose: 'bg-gradient-to-r from-kumkum-500 to-kumkum-700',
  }[tone] ?? 'bg-saffron-500'
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-deep">
      <div className={`h-full rounded-full ${bg} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** An empty-state message. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong px-4 py-10 text-center text-sm text-ink-muted">
      {children}
    </div>
  )
}

/** A segmented control. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: ReactNode }>
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`seg-btn ${o.value === value ? 'seg-btn-on' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
