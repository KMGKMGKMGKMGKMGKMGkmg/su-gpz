import { useMemo, useState } from 'react'
import { PenLine } from 'lucide-react'
import { PageHeader, ProgressBar } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { StatusBadge } from '../components/Badge'
import KpiCard from '../components/KpiCard'
import Modal from '../components/Modal'
import Button from '../components/Button'
import { FormField, TextInput, Select } from '../components/FormField'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, percent } from '../lib/format'
import type { Execution as ExecutionType } from '../types'
import { can } from '../lib/permissions'

interface Row {
  exec: ExecutionType
  itemName: string
  itemCode: string
  dept: string
}

export default function Execution() {
  const { executions, gpzItems, deptName, updateExecution, currentRole } = useStore()
  const [year, setYear] = useState(2026)
  const [editing, setEditing] = useState<ExecutionType | null>(null)
  const [actualInput, setActualInput] = useState('')
  const [completionDate, setCompletionDate] = useState('')

  const rows: Row[] = useMemo(() => executions
    .map((exec) => {
      const item = gpzItems.find((g) => g.id === exec.gpzItemId)
      return item ? { exec, itemName: item.name, itemCode: item.code, dept: deptName(item.departmentId), year: item.year } : null
    })
    .filter((r): r is Row & { year: number } => !!r && r.year === year), [executions, gpzItems, deptName, year])

  const totalPlan = rows.reduce((s, r) => s + r.exec.plan, 0)
  const totalActual = rows.reduce((s, r) => s + r.exec.actual, 0)
  const completed = rows.filter((r) => r.exec.status === 'Завершено').length
  const overdue = rows.filter((r) => r.exec.status === 'Просрочено').length

  const columns: ColumnDef<Row>[] = [
    { key: 'code', label: 'Код', render: (r) => <span className="font-medium text-brand-700">{r.itemCode}</span>, sortValue: (r) => r.itemCode },
    { key: 'name', label: 'Наименование', render: (r) => r.itemName, sortValue: (r) => r.itemName },
    { key: 'dept', label: 'Подразделение', render: (r) => r.dept, sortValue: (r) => r.dept },
    { key: 'plan', label: 'План', render: (r) => formatCurrency(r.exec.plan), align: 'right', sortValue: (r) => r.exec.plan },
    { key: 'actual', label: 'Факт', render: (r) => formatCurrency(r.exec.actual), align: 'right', sortValue: (r) => r.exec.actual },
    { key: 'remaining', label: 'Остаток', render: (r) => formatCurrency(Math.max(0, r.exec.plan - r.exec.actual)), align: 'right', sortValue: (r) => r.exec.plan - r.exec.actual },
    { key: 'percent', label: '% исполнения', width: '160px', render: (r) => <ProgressBar percent={percent(r.exec.actual, r.exec.plan)} tone={r.exec.status === 'Просрочено' ? 'danger' : r.exec.status === 'Завершено' ? 'success' : 'default'} />, sortValue: (r) => percent(r.exec.actual, r.exec.plan) },
    { key: 'deadline', label: 'Плановый срок', render: (r) => formatDate(r.exec.plannedDeadline), sortValue: (r) => r.exec.plannedDeadline },
    { key: 'completion', label: 'Дата завершения', render: (r) => (r.exec.actualCompletionDate ? formatDate(r.exec.actualCompletionDate) : '—') },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.exec.status} />, filterValue: (r) => r.exec.status, filterOptions: ['Не начато', 'В процессе', 'Частично исполнено', 'Завершено', 'Просрочено'] },
    {
      key: 'actions', label: '', width: '48px', render: (r) => (
        can(currentRole, 'execution.update') ? (
          <button onClick={(e) => { e.stopPropagation(); setEditing(r.exec); setActualInput(String(r.exec.actual)); setCompletionDate(r.exec.actualCompletionDate?.slice(0, 10) ?? '') }} className="rounded p-1 text-brand-600 hover:bg-brand-50">
            <PenLine size={14} />
          </button>
        ) : null
      ),
    },
  ]

  function save() {
    if (!editing) return
    updateExecution(editing.gpzItemId, Number(actualInput), completionDate ? new Date(completionDate).toISOString() : null)
    setEditing(null)
  }

  return (
    <div>
      <PageHeader
        title="Исполнение плана"
        subtitle="Мониторинг фактического исполнения позиций ГПЗ"
        actions={<Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-32">{[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y} год</option>)}</Select>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiCard label="План" value={formatCurrency(totalPlan)} />
        <KpiCard label="Факт" value={formatCurrency(totalActual)} tone="success" />
        <KpiCard label="Завершено позиций" value={String(completed)} tone="success" />
        <KpiCard label="Просрочено" value={String(overdue)} tone="warning" />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.exec.id}
        searchableText={(r) => `${r.itemCode} ${r.itemName} ${r.dept}`}
        exportFileName={`ispolnenie_${year}`}
      />

      <Modal
        open={!!editing} onClose={() => setEditing(null)} title="Обновить исполнение" width="md"
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Отмена</Button><Button variant="primary" onClick={save}>Сохранить</Button></>}
      >
        {editing && (
          <div className="grid grid-cols-1 gap-3">
            <FormField label="Плановая сумма">
              <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px]">{formatCurrency(editing.plan)}</div>
            </FormField>
            <FormField label="Фактически исполнено" required>
              <TextInput type="number" value={actualInput} onChange={(e) => setActualInput(e.target.value)} />
            </FormField>
            <FormField label="Фактическая дата завершения" hint="Заполните, если позиция полностью исполнена">
              <TextInput type="date" value={completionDate} onChange={(e) => setCompletionDate(e.target.value)} />
            </FormField>
          </div>
        )}
      </Modal>
    </div>
  )
}
