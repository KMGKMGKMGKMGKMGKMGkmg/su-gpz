import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { Download, Printer, FileDown } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import KpiCard from '../components/KpiCard'
import Button from '../components/Button'
import { Select } from '../components/FormField'
import { useStore } from '../store/useStore'
import { formatCurrency, percent } from '../lib/format'
import { CATEGORIES } from '../types'
import type { GpzItem } from '../types'

interface Row {
  item: GpzItem
  plan: number
  actual: number
  percentExec: number
  status: string
}

export default function Reports() {
  const { gpzItems, executions, departments, deptName, userName } = useStore()
  const [year, setYear] = useState(2026)
  const [quarter, setQuarter] = useState('all')
  const [departmentId, setDepartmentId] = useState('all')
  const [category, setCategory] = useState('all')
  const [responsibleId, setResponsibleId] = useState('all')

  const rows: Row[] = useMemo(() => {
    return gpzItems
      .filter((i) => i.year === year)
      .filter((i) => quarter === 'all' || i.quarter === Number(quarter))
      .filter((i) => departmentId === 'all' || i.departmentId === departmentId)
      .filter((i) => category === 'all' || i.category === category)
      .filter((i) => responsibleId === 'all' || i.responsibleUserId === responsibleId)
      .map((item) => {
        const exec = executions.find((e) => e.gpzItemId === item.id)
        const plan = exec?.plan ?? item.amount
        const actual = exec?.actual ?? 0
        return { item, plan, actual, percentExec: percent(actual, plan), status: exec?.status ?? 'Не начато' }
      })
  }, [gpzItems, executions, year, quarter, departmentId, category, responsibleId])

  const plan = rows.reduce((s, r) => s + r.plan, 0)
  const actual = rows.reduce((s, r) => s + r.actual, 0)
  const remaining = Math.max(0, plan - actual)
  const percentTotal = percent(actual, plan)
  const completed = rows.filter((r) => r.status === 'Завершено').length
  const overdue = rows.filter((r) => r.status === 'Просрочено').length

  const responsibleOptions = Array.from(new Set(gpzItems.map((g) => g.responsibleUserId)))

  const columns: ColumnDef<Row>[] = [
    { key: 'code', label: 'Код', render: (r) => r.item.code, sortValue: (r) => r.item.code },
    { key: 'name', label: 'Наименование', render: (r) => r.item.name, sortValue: (r) => r.item.name },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.item.departmentId) },
    { key: 'category', label: 'Категория', render: (r) => r.item.category },
    { key: 'resp', label: 'Ответственный', render: (r) => userName(r.item.responsibleUserId) },
    { key: 'plan', label: 'План', render: (r) => formatCurrency(r.plan), align: 'right', sortValue: (r) => r.plan },
    { key: 'actual', label: 'Факт', render: (r) => formatCurrency(r.actual), align: 'right', sortValue: (r) => r.actual },
    { key: 'remaining', label: 'Остаток', render: (r) => formatCurrency(Math.max(0, r.plan - r.actual)), align: 'right' },
    { key: 'percent', label: '% исполнения', render: (r) => `${r.percentExec}%`, align: 'right', sortValue: (r) => r.percentExec },
    { key: 'status', label: 'Статус', render: (r) => r.status },
  ]

  function exportExcel() {
    const data = rows.map((r) => ({
      'Код': r.item.code, 'Наименование': r.item.name, 'Подразделение': deptName(r.item.departmentId),
      'Категория': r.item.category, 'Ответственный': userName(r.item.responsibleUserId),
      'План': r.plan, 'Факт': r.actual, 'Остаток': Math.max(0, r.plan - r.actual), '% исполнения': r.percentExec, 'Статус': r.status,
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Отчёт')
    XLSX.writeFile(wb, `otchet_ispolnenie_${year}.xlsx`)
  }

  return (
    <div>
      <PageHeader
        title="Отчёт об исполнении"
        subtitle="Аналитический отчёт по исполнению годового плана закупок"
        actions={
          <>
            <Button variant="secondary" icon={<Download size={14} />} onClick={exportExcel}>Excel</Button>
            <Button variant="secondary" icon={<FileDown size={14} />} onClick={() => window.print()}>PDF</Button>
            <Button variant="secondary" icon={<Printer size={14} />} onClick={() => window.print()}>Печать</Button>
          </>
        }
      />

      <div className="no-print mb-4 flex flex-wrap items-center gap-2 card p-3">
        <Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-28">{[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}</Select>
        <Select value={quarter} onChange={(e) => setQuarter(e.target.value)} className="w-36">
          <option value="all">Весь год</option>
          {[1, 2, 3, 4].map((q) => <option key={q} value={q}>{q} квартал</option>)}
        </Select>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="w-56">
          <option value="all">Все подразделения</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-56">
          <option value="all">Все категории</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={responsibleId} onChange={(e) => setResponsibleId(e.target.value)} className="w-48">
          <option value="all">Все ответственные</option>
          {responsibleOptions.map((id) => <option key={id} value={id}>{userName(id)}</option>)}
        </Select>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="План" value={formatCurrency(plan)} />
        <KpiCard label="Факт" value={formatCurrency(actual)} tone="success" />
        <KpiCard label="Остаток" value={formatCurrency(remaining)} tone="warning" />
        <KpiCard label="% исполнения" value={`${percentTotal}%`} />
        <KpiCard label="Завершено позиций" value={String(completed)} tone="success" />
        <KpiCard label="Просрочено позиций" value={String(overdue)} tone="warning" />
      </div>

      <DataTable columns={columns} data={rows} getRowId={(r) => r.item.id} searchableText={(r) => `${r.item.code} ${r.item.name}`} exportFileName="otchet" />
    </div>
  )
}
