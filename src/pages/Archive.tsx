import { useMemo, useState } from 'react'
import { Archive as ArchiveIcon } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { StatusBadge } from '../components/Badge'
import { Select } from '../components/FormField'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate } from '../lib/format'
import { CATEGORIES } from '../types'
import type { Need, GpzItem, Adjustment } from '../types'

const YEARS = [2026, 2025, 2024, 2023, 2022]
const DATA_TYPES = ['Потребности', 'ГПЗ', 'Корректировки'] as const

export default function ArchivePage() {
  const { needs, gpzItems, adjustments, departments, deptName, userName } = useStore()
  const [year, setYear] = useState(2026)
  const [dataType, setDataType] = useState<(typeof DATA_TYPES)[number]>('Потребности')
  const [departmentId, setDepartmentId] = useState('all')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')

  const yearNeeds = useMemo(() => needs.filter((n) => n.year === year), [needs, year])
  const yearGpz = useMemo(() => gpzItems.filter((g) => g.year === year), [gpzItems, year])
  const yearAdj = useMemo(() => adjustments.filter((a) => yearGpz.some((g) => g.id === a.gpzItemId)), [adjustments, yearGpz])

  const filteredNeeds = yearNeeds
    .filter((n) => departmentId === 'all' || n.departmentId === departmentId)
    .filter((n) => category === 'all' || n.category === category)
    .filter((n) => status === 'all' || n.status === status)

  const filteredGpz = yearGpz
    .filter((g) => departmentId === 'all' || g.departmentId === departmentId)
    .filter((g) => category === 'all' || g.category === category)
    .filter((g) => status === 'all' || g.status === status)

  const needColumns: ColumnDef<Need>[] = [
    { key: 'code', label: 'Код', render: (r) => r.code, sortValue: (r) => r.code },
    { key: 'name', label: 'Наименование', render: (r) => r.name, sortValue: (r) => r.name },
    { key: 'category', label: 'Категория', render: (r) => r.category },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.departmentId) },
    { key: 'resp', label: 'Ответственный', render: (r) => userName(r.responsibleUserId) },
    { key: 'amount', label: 'Сумма', render: (r) => formatCurrency(r.amount, r.currency), align: 'right', sortValue: (r) => r.amount },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'created', label: 'Дата создания', render: (r) => formatDate(r.createdAt) },
  ]

  const gpzColumns: ColumnDef<GpzItem>[] = [
    { key: 'code', label: 'Код', render: (r) => r.code, sortValue: (r) => r.code },
    { key: 'name', label: 'Наименование', render: (r) => r.name, sortValue: (r) => r.name },
    { key: 'category', label: 'Категория', render: (r) => r.category },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.departmentId) },
    { key: 'amount', label: 'Сумма', render: (r) => formatCurrency(r.amount), align: 'right', sortValue: (r) => r.amount },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} /> },
  ]

  const adjColumns: ColumnDef<Adjustment>[] = [
    { key: 'number', label: '№', render: (r) => r.number },
    { key: 'date', label: 'Дата', render: (r) => formatDate(r.date) },
    { key: 'field', label: 'Поле', render: (r) => r.fieldLabel },
    { key: 'change', label: 'Было → стало', render: (r) => `${r.oldValue} → ${r.newValue}` },
    { key: 'reason', label: 'Причина', render: (r) => r.reason },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div>
      <PageHeader title="Архив данных" subtitle="Историческая база данных по периодам планирования (только просмотр)" />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {YEARS.map((y) => (
          <button
            key={y}
            onClick={() => setYear(y)}
            className={`rounded border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${year === y ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            {y}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-1.5 text-[12px] text-slate-400"><ArchiveIcon size={14} /> Данные архивированы и доступны только для просмотра</span>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 card p-3">
        <Select value={dataType} onChange={(e) => setDataType(e.target.value as typeof dataType)} className="w-44">
          {DATA_TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="w-56">
          <option value="all">Все подразделения</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-56">
          <option value="all">Все категории</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        {dataType !== 'Корректировки' && (
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
            <option value="all">Все статусы</option>
            {(dataType === 'Потребности' ? ['Черновик', 'На согласовании', 'Согласовано', 'Отклонено'] : ['Черновик', 'На согласовании', 'Утверждено', 'В исполнении', 'Завершено']).map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        )}
      </div>

      {dataType === 'Потребности' && <DataTable columns={needColumns} data={filteredNeeds} getRowId={(r) => r.id} searchableText={(r) => `${r.code} ${r.name}`} exportFileName={`arhiv_potrebnosti_${year}`} />}
      {dataType === 'ГПЗ' && <DataTable columns={gpzColumns} data={filteredGpz} getRowId={(r) => r.id} searchableText={(r) => `${r.code} ${r.name}`} exportFileName={`arhiv_gpz_${year}`} />}
      {dataType === 'Корректировки' && <DataTable columns={adjColumns} data={yearAdj} getRowId={(r) => r.id} searchableText={(r) => `${r.number} ${r.reason}`} exportFileName={`arhiv_korrektirovki_${year}`} />}
    </div>
  )
}
