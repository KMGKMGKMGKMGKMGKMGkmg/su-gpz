import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Upload, Pencil, Trash2, Check, X } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { StatusBadge } from '../components/Badge'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate } from '../lib/format'
import { MONTHS, CATEGORIES } from '../types'
import type { Need } from '../types'
import { can } from '../lib/permissions'
import NeedFormModal from '../components/NeedFormModal'
import NeedDetailModal from '../components/NeedDetailModal'
import ImportNeedsModal from '../components/ImportNeedsModal'

export default function Needs() {
  const { needs, deptName, userName, deleteNeed, approveNeed, rejectNeed, currentRole } = useStore()
  const [params, setParams] = useSearchParams()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Need | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const openId = params.get('open')

  const columns: ColumnDef<Need>[] = useMemo(() => [
    { key: 'idx', label: '№', render: (_r) => needs.indexOf(_r) + 1, width: '48px' },
    { key: 'code', label: 'Код', render: (r) => <span className="font-medium text-brand-700">{r.code}</span>, sortValue: (r) => r.code },
    { key: 'name', label: 'Наименование', render: (r) => <span className="text-slate-700">{r.name}</span>, sortValue: (r) => r.name },
    { key: 'category', label: 'Категория', render: (r) => r.category, sortValue: (r) => r.category, filterValue: (r) => r.category, filterOptions: [...CATEGORIES] },
    { key: 'quantity', label: 'Кол-во', render: (r) => `${r.quantity} ${r.unit}`, align: 'right', sortValue: (r) => r.quantity },
    { key: 'price', label: 'План. цена', render: (r) => formatCurrency(r.price, r.currency), align: 'right', sortValue: (r) => r.price },
    { key: 'amount', label: 'Сумма', render: (r) => <span className="font-medium">{formatCurrency(r.amount, r.currency)}</span>, align: 'right', sortValue: (r) => r.amount },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.departmentId), sortValue: (r) => deptName(r.departmentId) },
    { key: 'resp', label: 'Ответственный', render: (r) => userName(r.responsibleUserId), sortValue: (r) => userName(r.responsibleUserId) },
    { key: 'period', label: 'Период', render: (r) => `${MONTHS[r.plannedMonth - 1].slice(0, 3)} ${r.year}`, sortValue: (r) => r.year * 100 + r.plannedMonth },
    { key: 'priority', label: 'Приоритет', render: (r) => <StatusBadge status={r.priority} />, filterValue: (r) => r.priority, filterOptions: ['Низкий', 'Средний', 'Высокий', 'Критический'] },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} />, filterValue: (r) => r.status, filterOptions: ['Черновик', 'На согласовании', 'Согласовано', 'Отклонено'] },
    { key: 'created', label: 'Дата создания', render: (r) => formatDate(r.createdAt), sortValue: (r) => r.createdAt },
    {
      key: 'actions', label: 'Действия', width: '150px', render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {can(currentRole, 'need.approve') && r.status === 'На согласовании' && (
            <>
              <button title="Согласовать" onClick={() => approveNeed(r.id)} className="rounded p-1 text-emerald-600 hover:bg-emerald-50"><Check size={15} /></button>
              <button title="Отклонить" onClick={() => rejectNeed(r.id)} className="rounded p-1 text-accent-600 hover:bg-accent-50"><X size={15} /></button>
            </>
          )}
          {can(currentRole, 'need.edit') && (
            <button title="Редактировать" onClick={() => { setEditing(r); setFormOpen(true) }} className="rounded p-1 text-brand-600 hover:bg-brand-50"><Pencil size={14} /></button>
          )}
          {can(currentRole, 'need.delete') && (
            <button title="Удалить" onClick={() => { if (confirm(`Удалить потребность «${r.name}»?`)) deleteNeed(r.id) }} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-accent-600"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    },
  ], [needs, deptName, userName, currentRole, approveNeed, rejectNeed, deleteNeed])

  return (
    <div>
      <PageHeader
        title="Потребность"
        subtitle="Формирование и согласование потребностей структурных подразделений"
        actions={
          <>
            {can(currentRole, 'need.import') && <Button variant="secondary" icon={<Upload size={14} />} onClick={() => setImportOpen(true)}>Импорт из Excel</Button>}
            {can(currentRole, 'need.create') && <Button variant="primary" icon={<Plus size={15} />} onClick={() => { setEditing(null); setFormOpen(true) }}>Новая потребность</Button>}
          </>
        }
      />

      <DataTable
        columns={columns}
        data={needs}
        getRowId={(r) => r.id}
        searchableText={(r) => `${r.code} ${r.name} ${r.category} ${deptName(r.departmentId)} ${userName(r.responsibleUserId)}`}
        onRowClick={(r) => setParams({ open: r.id })}
        exportFileName="potrebnosti"
      />

      <NeedFormModal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} editing={editing} />
      <ImportNeedsModal open={importOpen} onClose={() => setImportOpen(false)} />
      {openId && <NeedDetailModal needId={openId} onClose={() => setParams({})} />}
    </div>
  )
}
