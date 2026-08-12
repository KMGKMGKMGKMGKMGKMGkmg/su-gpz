import { useMemo, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Wallet, ClipboardList, TrendingUp, PiggyBank, Percent, ListChecks, GitCompareArrows, AlertTriangle, Clock } from 'lucide-react'
import { PageHeader, ChartCard } from '../components/Misc'
import KpiCard from '../components/KpiCard'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDateTime } from '../lib/format'
import { budgetSummary, monthlySeries, divisionSeries, categoryDistribution, pendingApprovalCount, overdueCount, adjustmentsCount } from '../lib/selectors'
import { Select } from '../components/FormField'

const PIE_COLORS = ['#163b6d', '#2563a8', '#4a82c2', '#93163b', '#7a1230', '#9aa8bb', '#c6d8ec']

export default function Dashboard() {
  const { gpzItems, executions, departments, needs, adjustments, auditLog } = useStore()
  const [year, setYear] = useState(2026)

  const yearItems = useMemo(() => gpzItems.filter((i) => i.year === year), [gpzItems, year])
  const summary = useMemo(() => budgetSummary(yearItems, executions), [yearItems, executions])
  const monthly = useMemo(() => monthlySeries(yearItems, executions), [yearItems, executions])
  const byDivision = useMemo(() => divisionSeries(yearItems, executions, departments), [yearItems, executions, departments])
  const byCategory = useMemo(() => categoryDistribution(yearItems), [yearItems])
  const pending = pendingApprovalCount(needs.filter((n) => n.year === year))
  const overdue = overdueCount(yearItems, executions)
  const adjCount = adjustmentsCount(adjustments, year)
  const totalBudgetAllYears = useMemo(() => budgetSummary(gpzItems, executions).plan, [gpzItems, executions])

  return (
    <div>
      <PageHeader
        title="Главная — обзор бюджета"
        subtitle="Текущее состояние годового плана закупок и исполнения бюджета"
        actions={
          <Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-32">
            {[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y} год</option>)}
          </Select>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Общий бюджет (все годы)" value={formatCurrency(totalBudgetAllYears)} icon={<Wallet size={20} />} />
        <KpiCard label="План ГПЗ" value={formatCurrency(summary.plan)} hint={`${year} год`} icon={<ClipboardList size={20} />} />
        <KpiCard label="Фактическое исполнение" value={formatCurrency(summary.actual)} icon={<TrendingUp size={20} />} tone="success" />
        <KpiCard label="Остаток бюджета" value={formatCurrency(summary.remaining)} icon={<PiggyBank size={20} />} tone="warning" />
        <KpiCard label="% исполнения" value={`${summary.percent}%`} icon={<Percent size={20} />} tone="success" />
        <KpiCard label="Кол-во позиций" value={String(summary.lineItems)} icon={<ListChecks size={20} />} />
        <KpiCard label="Кол-во корректировок" value={String(adjCount)} icon={<GitCompareArrows size={20} />} />
        <KpiCard label="Просроченные позиции" value={String(overdue)} icon={<AlertTriangle size={20} />} tone="warning" />
        <KpiCard label="На согласовании" value={String(pending)} icon={<Clock size={20} />} tone="accent" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Исполнение бюджета" subtitle="План / Факт / Остаток">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={[{ name: year, План: summary.plan, Факт: summary.actual, Остаток: summary.remaining }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} width={50} />
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="План" fill="#163b6d" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Факт" fill="#2563a8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Остаток" fill="#c6d8ec" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Помесячное исполнение" subtitle={`Январь — Декабрь ${year}`}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} width={50} />
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="plan" name="План" stroke="#163b6d" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="actual" name="Факт" stroke="#ab1c45" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Исполнение по подразделениям">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byDivision} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="code" width={55} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="plan" name="План" fill="#163b6d" radius={[0, 3, 3, 0]} />
              <Bar dataKey="actual" name="Факт" fill="#2563a8" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Распределение бюджета по категориям">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e: any) => `${String(e.name).slice(0, 14)}…`}>
                {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-4 card p-4">
        <h3 className="mb-3 text-[13px] font-semibold text-brand-900">Журнал последних событий</h3>
        <div className="scrollbar-thin max-h-72 overflow-y-auto">
          {auditLog.slice(0, 12).map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b border-slate-100 py-2 text-[12.5px] last:border-0">
              <div>
                <span className="font-medium text-slate-700">{a.action}</span>
                <span className="text-slate-400"> — {a.entityLabel}</span>
              </div>
              <div className="whitespace-nowrap text-slate-400">{a.userName} · {formatDateTime(a.date)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
