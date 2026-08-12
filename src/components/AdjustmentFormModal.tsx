import { useMemo, useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import { FormField, TextInput, TextArea, Select } from './FormField'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/format'

const REASONS = ['Изменение объёма потребности', 'Уточнение рыночной цены', 'Изменение технических требований', 'Корректировка сроков поставки', 'Изменение курса валюты']

export default function AdjustmentFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { gpzItems, createAdjustment } = useStore()
  const [gpzItemId, setGpzItemId] = useState('')
  const [field, setField] = useState<'quantity' | 'price'>('quantity')
  const [newValue, setNewValue] = useState('')
  const [reason, setReason] = useState(REASONS[0])
  const [justification, setJustification] = useState('')

  const item = gpzItems.find((g) => g.id === gpzItemId)

  const preview = useMemo(() => {
    if (!item || !newValue) return null
    const nv = Number(newValue)
    const newAmount = field === 'quantity' ? nv * item.price : item.quantity * nv
    return { oldAmount: item.amount, newAmount }
  }, [item, field, newValue])

  function submit() {
    if (!item || !newValue || !justification) return
    createAdjustment({ gpzItemId, field, fieldLabel: field === 'quantity' ? 'Количество' : 'Цена за единицу', newValue, reason, justification })
    setGpzItemId(''); setNewValue(''); setJustification('')
    onClose()
  }

  return (
    <Modal
      open={open} onClose={onClose} title="Новая корректировка" subtitle="Выберите позицию ГПЗ и укажите изменение"
      footer={<><Button variant="secondary" onClick={onClose}>Отмена</Button><Button variant="primary" onClick={submit}>Создать корректировку</Button></>}
    >
      <div className="grid grid-cols-2 gap-3.5">
        <FormField label="Позиция ГПЗ" required span={2}>
          <Select value={gpzItemId} onChange={(e) => setGpzItemId(e.target.value)}>
            <option value="">Выберите позицию</option>
            {gpzItems.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.name}</option>)}
          </Select>
        </FormField>
        {item && (
          <>
            <FormField label="Изменяемое поле" required>
              <Select value={field} onChange={(e) => setField(e.target.value as 'quantity' | 'price')}>
                <option value="quantity">Количество (текущее: {item.quantity})</option>
                <option value="price">Цена за единицу (текущая: {formatCurrency(item.price)})</option>
              </Select>
            </FormField>
            <FormField label="Новое значение" required>
              <TextInput type="number" value={newValue} onChange={(e) => setNewValue(e.target.value)} />
            </FormField>
            <FormField label="Причина" required>
              <Select value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </Select>
            </FormField>
            <FormField label="Сумма до / после">
              {preview ? (
                <div className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[12.5px]">
                  <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">{formatCurrency(preview.oldAmount)}</span>
                  <span>→</span>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{formatCurrency(preview.newAmount)}</span>
                </div>
              ) : <div className="text-[12px] text-slate-400 px-1 py-1.5">Введите новое значение</div>}
            </FormField>
            <FormField label="Обоснование" required span={2}>
              <TextArea rows={2} value={justification} onChange={(e) => setJustification(e.target.value)} placeholder="Служебная записка / основание для корректировки" />
            </FormField>
          </>
        )}
      </div>
    </Modal>
  )
}
