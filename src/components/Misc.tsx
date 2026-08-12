import type { ReactNode } from 'react'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-lg font-semibold text-brand-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function ChartCard({ title, subtitle, children, actions }: { title: string; subtitle?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-[13px] font-semibold text-brand-900">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-400">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}

export function ProgressBar({ percent, tone = 'default' }: { percent: number; tone?: 'default' | 'warning' | 'danger' | 'success' }) {
  const clamped = Math.max(0, Math.min(100, percent))
  const colors: Record<string, string> = {
    default: 'bg-brand-600', warning: 'bg-amber-500', danger: 'bg-accent-600', success: 'bg-emerald-600',
  }
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${colors[tone]}`} style={{ width: `${clamped}%` }} />
      </div>
      <span className="w-10 shrink-0 text-right text-[11px] font-medium text-slate-500">{clamped.toFixed(0)}%</span>
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: { key: string; label: string }[]; active: string; onChange: (k: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-slate-200">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`border-b-2 px-3 py-2 text-[13px] font-medium transition-colors ${
            active === t.key ? 'border-brand-700 text-brand-800' : 'border-transparent text-slate-500 hover:text-brand-700'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ text }: { text: string }) {
  return <div className="rounded border border-dashed border-slate-300 p-8 text-center text-[13px] text-slate-400">{text}</div>
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="mb-2 mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{children}</div>
}
