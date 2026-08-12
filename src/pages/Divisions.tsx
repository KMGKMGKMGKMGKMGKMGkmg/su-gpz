import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { ProgressBar } from '../components/Misc'
import { useStore } from '../store/useStore'
import { formatCurrency, percent } from '../lib/format'
import type { Department } from '../types'
import { budgetSummary } from '../lib/selectors'
import DivisionDashboardModal from '../components/DivisionDashboardModal'

interface Row {
  dept: Department
  budget: number
  actual: number
  lineItems: number
  execPercent: number
  remaining: number
}

export default function Divisions() {
  const { departments, gpzItems, executions } = useStore()
  const [params, setParams] = useSearchParams()
  const openId = params.get('open')

  const rows: Row[] = useMemo(() => departments.map((dept) => {
    const items = gpzItems.filter((g) => g.departmentId === dept.id)
    const s = budgetSummary(items, executions)
    return { dept, budget: s.plan, actual: s.actual, lineItems: s.lineItems, execPercent: percent(s.actual, s.plan), remaining: s.remaining }
  }), [departments, gpzItems, executions])

  const columns: ColumnDef<Row>[] = [
    { key: 'code', label: 'Код', render: (r) => <span className="font-medium text-brand-700">{r.dept.code}</span>, sortValue: (r) => r.dept.code },
    { key: 'name', label: 'Наименование', render: (r) => r.dept.name, sortValue: (r) => r.dept.name },
    { key: 'head', label: 'Руководитель', render: (r) => r.dept.head },
    { key: 'resp', label: 'Ответственный', render: (r) => r.dept.responsible },
    { key: 'budget', label: 'Бюджет', render: (r) => formatCurrency(r.budget), align: 'right', sortValue: (r) => r.budget },
    { key: 'lineItems', label: 'Кол-во позиций', render: (r) => r.lineItems, align: 'right', sortValue: (r) => r.lineItems },
    { key: 'exec', label: 'Исполнение', width: '160px', render: (r) => <ProgressBar percent={r.execPercent} /> , sortValue: (r) => r.execPercent},
    { key: 'remaining', label: 'Остаток', render: (r) => formatCurrency(r.remaining), align: 'right', sortValue: (r) => r.remaining },
  ]

  return (
    <div>
      <PageHeader title="Структурные подразделения" subtitle="Бюджет и исполнение в разрезе подразделений компании" />
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.dept.id}
        searchableText={(r) => `${r.dept.code} ${r.dept.name} ${r.dept.head}`}
        onRowClick={(r) => setParams({ open: r.dept.id })}
        exportFileName="podrazdeleniya"
      />
      {openId && <DivisionDashboardModal departmentId={openId} onClose={() => setParams({})} />}
    </div>
  )
}
