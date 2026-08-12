import { useMemo, useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { PageHeader, ChartCard } from '../components/Misc'
import KpiCard from '../components/KpiCard'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/format'
import { budgetSummary, categoryDistribution } from '../lib/selectors'

const YEARS = [2022, 2023, 2024, 2025, 2026]

export default function YearlyTimeline() {
  const { gpzItems, executions, departments, adjustments } = useStore()
  const [year, setYear] = useState(2026)

  const yearStats = useMemo(() => YEARS.map((y) => {
    const items = gpzItems.filter((g) => g.year === y)
    const summary = budgetSummary(items, executions)
    const divisionsUsed = new Set(items.map((i) => i.departmentId)).size
    const adjCount = adjustments.filter((a) => new Date(a.date).getFullYear() === y).length
    return { year: y, ...summary, divisionsUsed, adjCount }
  }), [gpzItems, executions, adjustments])

  const current = yearStats.find((s) => s.year === year)!
  const currentItems = gpzItems.filter((g) => g.year === year)

  const y2025 = yearStats.find((s) => s.year === 2025)!
  const y2026 = yearStats.find((s) => s.year === 2026)!
  const avgCost = (s: typeof current) => (s.lineItems ? s.plan / s.lineItems : 0)
  const cat2025 = categoryDistribution(gpzItems.filter((g) => g.year === 2025))
  const cat2026 = categoryDistribution(gpzItems.filter((g) => g.year === 2026))

  return (
    <div>
      <PageHeader title="Годовая шкала" subtitle="Динамика показателей ГПЗ по годам, 2022–2026" />

      <div className="card mb-5 overflow-x-auto p-5">
        <div className="relative flex min-w-[640px] items-center justify-between">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200" />
          {YEARS.map((y) => (
            <button key={y} onClick={() => setYear(y)} className="relative z-10 flex flex-col items-center gap-2">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-[12px] font-semibold transition-colors ${year === y ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-500'}`}>
                {String(y).slice(2)}
              </span>
              <span className={`text-[12.5px] font-medium ${year === y ? 'text-brand-800' : 'text-slate-500'}`}>{y}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Бюджет" value={formatCurrency(current.plan)} />
        <KpiCard label="Кол-во позиций" value={String(current.lineItems)} />
        <KpiCard label="Подразделений" value={String(current.divisionsUsed)} />
        <KpiCard label="% исполнения" value={`${current.percent}%`} tone="success" />
        <KpiCard label="Корректировок" value={String(current.adjCount)} />
      </div>

      <ChartCard title={`Позиции ГПЗ ${year} по категориям`} subtitle="Распределение суммы">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={categoryDistribution(currentItems)} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis type="number" tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={200} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
            <Bar dataKey="value" fill="#163b6d" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="mt-5">
        <h2 className="mb-3 text-[15px] font-semibold text-brand-900">Сравнение периодов: 2025 vs 2026</h2>
        <div className="card overflow-hidden">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-brand-900 text-white">
              <tr>
                <th className="px-3 py-2.5 text-[11px] font-semibold uppercase">Показатель</th>
                <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase">2025</th>
                <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase">2026</th>
                <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase">Изменение</th>
              </tr>
            </thead>
            <tbody>
              <CompareRow label="Бюджет" a={y2025.plan} b={y2026.plan} fmt={formatCurrency} />
              <CompareRow label="Кол-во позиций" a={y2025.lineItems} b={y2026.lineItems} />
              <CompareRow label="% исполнения" a={y2025.percent} b={y2026.percent} suffix="%" />
              <CompareRow label="Средняя стоимость позиции" a={avgCost(y2025)} b={avgCost(y2026)} fmt={formatCurrency} />
              <CompareRow label="Корректировок" a={y2025.adjCount} b={y2026.adjCount} />
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="Структура расходов 2025">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={cat2025} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={180} tick={{ fontSize: 10.5 }} />
                <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                <Bar dataKey="value" fill="#4a82c2" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Структура расходов 2026">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={cat2026} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={180} tick={{ fontSize: 10.5 }} />
                <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                <Bar dataKey="value" fill="#163b6d" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

function CompareRow({ label, a, b, fmt, suffix }: { label: string; a: number; b: number; fmt?: (v: number) => string; suffix?: string }) {
  const diff = a ? ((b - a) / a) * 100 : 0
  const format = (v: number) => (fmt ? fmt(v) : `${v}${suffix ?? ''}`)
  return (
    <tr className="border-t border-slate-100">
      <td className="px-3 py-2 text-slate-600">{label}</td>
      <td className="px-3 py-2 text-right">{format(a)}</td>
      <td className="px-3 py-2 text-right font-medium text-brand-800">{format(b)}</td>
      <td className={`px-3 py-2 text-right font-medium ${diff >= 0 ? 'text-emerald-600' : 'text-accent-600'}`}>{diff >= 0 ? '+' : ''}{diff.toFixed(1)}%</td>
    </tr>
  )
}
