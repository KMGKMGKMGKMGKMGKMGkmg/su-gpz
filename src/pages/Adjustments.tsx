import { useState } from 'react'
import { Plus, Check, X } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { StatusBadge } from '../components/Badge'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate } from '../lib/format'
import type { Adjustment } from '../types'
import { can } from '../lib/permissions'
import AdjustmentFormModal from '../components/AdjustmentFormModal'

export default function Adjustments() {
  const { adjustments, gpzItems, userName, deptName, approveAdjustment, rejectAdjustment, currentRole } = useStore()
  const [formOpen, setFormOpen] = useState(false)

  function itemOf(a: Adjustment) { return gpzItems.find((g) => g.id === a.gpzItemId) }

  const columns: ColumnDef<Adjustment>[] = [
    { key: 'number', label: '№', render: (r) => <span className="font-medium text-brand-700">{r.number}</span>, sortValue: (r) => r.number },
    { key: 'date', label: 'Дата', render: (r) => formatDate(r.date), sortValue: (r) => r.date },
    { key: 'item', label: 'Позиция', render: (r) => itemOf(r)?.name ?? '—', sortValue: (r) => itemOf(r)?.name ?? '' },
    {
      key: 'change', label: 'Было → Стало', render: (r) => (
        <div className="flex items-center gap-1.5 text-[12px]">
          <span className="text-slate-400">{r.fieldLabel}:</span>
          <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">{r.oldValue}</span>
          <span>→</span>
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{r.newValue}</span>
        </div>
      ),
    },
    { key: 'amount', label: 'Сумма до → после', render: (r) => <span className="whitespace-nowrap text-[12px]">{formatCurrency(r.oldAmount)} → <b>{formatCurrency(r.newAmount)}</b></span> },
    { key: 'reason', label: 'Причина', render: (r) => r.reason },
    { key: 'initiator', label: 'Инициатор', render: (r) => userName(r.initiatorUserId), sortValue: (r) => userName(r.initiatorUserId) },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.departmentId), sortValue: (r) => deptName(r.departmentId) },
    { key: 'approver', label: 'Утверждающий', render: (r) => userName(r.approverUserId) },
    { key: 'status', label: 'Статус', render: (r) => <StatusBadge status={r.status} />, filterValue: (r) => r.status, filterOptions: ['На рассмотрении', 'Утверждена', 'Отклонена'] },
    {
      key: 'actions', label: 'Действия', width: '90px', render: (r) => (
        can(currentRole, 'adjustment.approve') && r.status === 'На рассмотрении' ? (
          <div className="flex items-center gap-1">
            <button title="Утвердить" onClick={() => approveAdjustment(r.id)} className="rounded p-1 text-emerald-600 hover:bg-emerald-50"><Check size={15} /></button>
            <button title="Отклонить" onClick={() => rejectAdjustment(r.id)} className="rounded p-1 text-accent-600 hover:bg-accent-50"><X size={15} /></button>
          </div>
        ) : null
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Корректировки"
        subtitle="Журнал изменений позиций ГПЗ с историей «было → стало»"
        actions={can(currentRole, 'adjustment.create') && <Button variant="primary" icon={<Plus size={15} />} onClick={() => setFormOpen(true)}>Новая корректировка</Button>}
      />
      <DataTable
        columns={columns}
        data={adjustments}
        getRowId={(r) => r.id}
        searchableText={(r) => `${r.number} ${itemOf(r)?.name ?? ''} ${r.reason} ${userName(r.initiatorUserId)}`}
        exportFileName="korrektirovki"
      />
      <AdjustmentFormModal open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  )
}
