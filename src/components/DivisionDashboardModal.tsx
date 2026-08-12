import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import Modal from './Modal'
import KpiCard from './KpiCard'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/format'
import { budgetSummary, monthlySeries, categoryDistribution } from '../lib/selectors'

const PIE_COLORS = ['#163b6d', '#2563a8', '#4a82c2', '#93163b', '#7a1230', '#9aa8bb', '#c6d8ec']

export default function DivisionDashboardModal({ departmentId, onClose }: { departmentId: string; onClose: () => void }) {
  const { departments, gpzItems, executions, needs } = useStore()
  const dept = departments.find((d) => d.id === departmentId)
  if (!dept) return null

  const items = gpzItems.filter((g) => g.departmentId === departmentId)
  const summary = budgetSummary(items, executions)
  const monthly = monthlySeries(items, executions)
  const byCategory = categoryDistribution(items)
  const deptNeeds = needs.filter((n) => n.departmentId === departmentId)

  return (
    <Modal open onClose={onClose} width="xl" title={`${dept.code} — ${dept.name}`} subtitle={`Руководитель: ${dept.head} · Ответственный: ${dept.responsible}`}>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard label="Бюджет" value={formatCurrency(summary.plan)} />
        <KpiCard label="Исполнено" value={formatCurrency(summary.actual)} tone="success" />
        <KpiCard label="% исполнения" value={`${summary.percent}%`} />
        <KpiCard label="Потребностей всего" value={String(deptNeeds.length)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-3">
          <h3 className="mb-2 text-[12.5px] font-semibold text-brand-900">Помесячное исполнение</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10.5 }} />
              <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 10.5 }} width={45} />
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
              <Bar dataKey="plan" name="План" fill="#163b6d" radius={[3, 3, 0, 0]} />
              <Bar dataKey="actual" name="Факт" fill="#2563a8" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-3">
          <h3 className="mb-2 text-[12.5px] font-semibold text-brand-900">Распределение по категориям</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={(e: any) => `${String(e.name).slice(0, 10)}…`}>
                {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Modal>
  )
}
