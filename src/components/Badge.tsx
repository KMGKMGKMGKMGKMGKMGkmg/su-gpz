import type { ReactNode } from 'react'
import { statusClass } from '../lib/statusColors'

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${statusClass(status)}`}>
      {status}
    </span>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'accent' }) {
  const tones: Record<string, string> = {
    neutral: 'bg-slate-100 text-slate-600 border-slate-300',
    brand: 'bg-brand-50 text-brand-700 border-brand-300',
    accent: 'bg-accent-500/10 text-accent-700 border-accent-500/30',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  )
}
