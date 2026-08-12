import type { ReactNode } from 'react'

interface KpiCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  tone?: 'default' | 'accent' | 'warning' | 'success'
}

const TONE_BAR: Record<string, string> = {
  default: 'bg-brand-600',
  accent: 'bg-accent-600',
  warning: 'bg-amber-500',
  success: 'bg-emerald-600',
}

export default function KpiCard({ label, value, hint, icon, tone = 'default' }: KpiCardProps) {
  return (
    <div className="card relative overflow-hidden p-4">
      <div className={`absolute left-0 top-0 h-full w-1 ${TONE_BAR[tone]}`} />
      <div className="flex items-start justify-between pl-2">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</div>
          <div className="mt-1.5 text-2xl font-semibold text-brand-900">{value}</div>
          {hint && <div className="mt-1 text-[11px] text-slate-400">{hint}</div>}
        </div>
        {icon && <div className="text-brand-400">{icon}</div>}
      </div>
    </div>
  )
}
