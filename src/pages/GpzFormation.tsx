import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PlusCircle, Send, CheckCircle2, XCircle } from 'lucide-react'
import { PageHeader, ChartCard } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { StatusBadge } from '../components/Badge'
import KpiCard from '../components/KpiCard'
import Button from '../components/Button'
import { Select } from '../components/FormField'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/format'
import { MONTHS, CATEGORIES } from '../types'
import type { GpzItem } from '../types'
import { can } from '../lib/permissions'
import { budgetSummary, categoryDistribution, divisionSeries } from '../lib/selectors'
import NeedDetailModal from '../components/NeedDetailModal'
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'

const PIE_COLORS = ['#163b6d', '#2563a8', '#4a82c2', '#93163b', '#7a1230', '#9aa8bb', '#c6d8ec']

export default function GpzFormation() {
  const { needs, gpzItems, executions, departments, deptName, userName, formGpzFromNeed, removeFromGpz, updateGpzStatus, currentRole } = useStore()
  const [params, setParams] = useSearchParams()
  const [year, setYear] = useState(2026)
  const openId = params.get('open')

  const candidates = useMemo(() => needs.filter((n) => n.status === 'Согласовано' && !n.inGpz), [needs])
  const yearItems = useMemo(() => gpzItems.filter((g) => g.year === year), [gpzItems, year])
  const summary = useMemo(() => budgetSummary(yearItems, executions), [yearItems, executions])
  const byCategory = useMemo(() => categoryDistribution(yearItems), [yearItems])
  const byDivision = useMemo(() => divisionSeries(yearItems, executions, departments), [yearItems, executions, departments])

  const columns: ColumnDef<GpzItem>[] = [
    { key: 'code', label: 'Код', render: (r) => <span className="font-medium text-brand-700">{r.code}</span>, sortValue: (r) => r.code },
    { key: 'name', label: 'Наименование', render: (r) => r.name, sortValue: (r) => r.name },
    { key: 'category', label: 'Категория', render: (r) => r.category, filterValue: (r) => r.category, filterOptions: [...CATEGORIES] },
    { key: 'quantity', label: 'Кол-во', render: (r) => r.quantity, align: 'right', sortValue: (r) => r.quantity },
    { key: 'price', label: 'Цена', render: (r) => formatCurrency(r.price), align: 'right', sortValue: (r) => r.price },
    { key: 'amount', label: 'Сумма', render: (r) => <span className="font-medium">{formatCurrency(r.amount)}</span>, align: 'right', sortValue: (r) => r.amount },
    { key: 'month', label: 'Месяц', render: (r) => MONTHS[r.month - 1].slice(0, 3), sortValue: (r) => r.month },
    { key: 'quarter', label: 'Квартал', render: (r) => `Q${r.quarter}`, align: 'center', sortValue: (r) => r.quarter },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.departmentId), sortValue: (r) => deptName(r.departmentId) },
    { key: 'resp', label: 'Ответственный', render: (r) => userName(r.responsibleUserId), sortValue: (r) => userName(r.responsibleUserId) },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} />, filterValue: (r) => r.status, filterOptions: ['Черновик', 'На согласовании', 'Утверждено', 'В исполнении', 'Завершено'] },
    {
      key: 'actions', label: 'Действия', width: '160px', render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {can(currentRole, 'gpz.form') && r.status === 'Черновик' && (
            <button title="Отправить на согласование" onClick={() => updateGpzStatus(r.id, 'На согласовании')} className="rounded p-1 text-brand-600 hover:bg-brand-50"><Send size={14} /></button>
          )}
          {can(currentRole, 'gpz.approve') && r.status === 'На согласовании' && (
            <button title="Утвердить" onClick={() => updateGpzStatus(r.id, 'Утверждено')} className="rounded p-1 text-emerald-600 hover:bg-emerald-50"><CheckCircle2 size={15} /></button>
          )}
          {can(currentRole, 'gpz.form') && r.status === 'Черновик' && (
            <button title="Исключить из ГПЗ" onClick={() => { if (confirm('Исключить позицию из ГПЗ?')) removeFromGpz(r.id) }} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-accent-600"><XCircle size={14} /></button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Формирование ГПЗ"
        subtitle="Согласованные потребности → проект годового плана закупок"
        actions={<Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-32">{[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y} год</option>)}</Select>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard label="Бюджет ГПЗ" value={formatCurrency(summary.plan)} />
        <KpiCard label="Позиций в ГПЗ" value={String(summary.lineItems)} />
        <KpiCard label="Кандидатов на включение" value={String(candidates.length)} tone="accent" />
        <KpiCard label="% исполнения" value={`${summary.percent}%`} tone="success" />
      </div>

      {candidates.length > 0 && can(currentRole, 'gpz.form') && (
        <div className="card mb-4 p-4">
          <h3 className="mb-2 text-[13px] font-semibold text-brand-900">Согласованные потребности, готовые к включению в ГПЗ</h3>
          <div className="space-y-1.5">
            {candidates.map((n) => (
              <div key={n.id} className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                <div className="text-[12.5px]">
                  <span className="font-medium text-slate-700">{n.name}</span>
                  <span className="ml-2 text-slate-400">{n.code} · {deptName(n.departmentId)} · {formatCurrency(n.amount, n.currency)}</span>
                </div>
                <Button size="sm" variant="primary" icon={<PlusCircle size={14} />} onClick={() => formGpzFromNeed(n.id)}>Включить в ГПЗ</Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Сумма по категориям">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(e: any) => `${String(e.name).slice(0, 12)}…`}>
                {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Сумма по подразделениям">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byDivision}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="code" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(0)}М`} tick={{ fontSize: 11 }} width={50} />
              <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
              <Bar dataKey="plan" name="Сумма" fill="#163b6d" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <DataTable
        columns={columns}
        data={yearItems}
        getRowId={(r) => r.id}
        searchableText={(r) => `${r.code} ${r.name} ${r.category} ${deptName(r.departmentId)}`}
        onRowClick={(r) => setParams({ open: r.needId })}
        exportFileName={`gpz_${year}`}
      />

      {openId && <NeedDetailModal needId={openId} onClose={() => setParams({})} />}
    </div>
  )
}
