import { useEffect, useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import { FormField, TextInput, TextArea, Select } from './FormField'
import { useStore } from '../store/useStore'
import { suggestClassification } from '../lib/classify'
import type { Need, Priority } from '../types'
import { CATEGORIES, UNITS, MONTHS } from '../types'
import { formatCurrency } from '../lib/format'
import { AlertTriangle, Sparkles } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  editing?: Need | null
}

const PRIORITIES: Priority[] = ['Низкий', 'Средний', 'Высокий', 'Критический']
const CURRENT_YEAR = 2026

const emptyForm = {
  name: '', description: '', category: '', subcategory: '', classifierCode: '',
  procurementType: 'Товар' as Need['procurementType'], quantity: 1, unit: 'шт', price: 0,
  currency: 'KZT' as Need['currency'], plannedMonth: new Date().getMonth() + 1, year: CURRENT_YEAR,
  departmentId: '', responsibleUserId: '', justification: '', priority: 'Средний' as Priority, comment: '',
}

export default function NeedFormModal({ open, onClose, editing }: Props) {
  const { departments, users, addNeed, updateNeed, findDuplicates } = useStore()
  const [form, setForm] = useState(emptyForm)
  const [autoApplied, setAutoApplied] = useState(false)
  const [ackDuplicates, setAckDuplicates] = useState(false)

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name, description: editing.description, category: editing.category,
        subcategory: editing.subcategory, classifierCode: editing.classifierCode,
        procurementType: editing.procurementType, quantity: editing.quantity, unit: editing.unit,
        price: editing.price, currency: editing.currency, plannedMonth: editing.plannedMonth,
        year: editing.year, departmentId: editing.departmentId, responsibleUserId: editing.responsibleUserId,
        justification: editing.justification, priority: editing.priority, comment: editing.comment,
      })
    } else {
      setForm({ ...emptyForm, departmentId: departments[0]?.id ?? '', responsibleUserId: '' })
    }
    setAckDuplicates(false)
    setAutoApplied(false)
  }, [editing, open, departments])

  function handleNameChange(name: string) {
    setForm((f) => ({ ...f, name }))
    if (name.trim().length >= 6 && !editing) {
      const s = suggestClassification(name)
      setForm((f) => ({ ...f, category: s.category, subcategory: s.subcategory, classifierCode: s.classifierCode, procurementType: s.procurementType, unit: s.unit }))
      setAutoApplied(true)
    }
  }

  const duplicates = form.name.trim().length >= 4
    ? findDuplicates({ name: form.name, category: form.category, departmentId: form.departmentId, unit: form.unit, plannedMonth: form.plannedMonth }, editing?.id)
    : []

  const amount = form.quantity * form.price
  const deptUsers = users.filter((u) => u.departmentId === form.departmentId)

  function save() {
    if (!form.name || !form.departmentId || !form.responsibleUserId) return
    if (duplicates.length > 0 && !ackDuplicates && !editing) { setAckDuplicates(true); return }
    if (editing) {
      updateNeed(editing.id, { ...form })
    } else {
      addNeed({ ...form })
    }
    onClose()
  }

  const showDuplicateGate = ackDuplicates && duplicates.length > 0 && !editing

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Редактирование потребности ${editing.code}` : 'Новая потребность'}
      subtitle="Заполните данные — категория и классификация подберутся автоматически"
      width="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Отмена</Button>
          <Button variant="primary" onClick={save}>{editing ? 'Сохранить изменения' : 'Создать потребность'}</Button>
        </>
      }
    >
      {showDuplicateGate ? (
        <div>
          <div className="mb-3 flex items-start gap-2.5 rounded border border-amber-300 bg-amber-50 p-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <div className="text-[13px] font-semibold text-amber-800">Возможный дубликат</div>
              <div className="text-[12.5px] text-amber-700">Найдено {duplicates.length} похожих записей. Проверьте перед созданием новой потребности.</div>
            </div>
          </div>
          <div className="space-y-2">
            {duplicates.map((d) => (
              <div key={d.need.id} className="flex items-center justify-between rounded border border-slate-200 p-2.5">
                <div>
                  <div className="text-[13px] font-medium text-slate-700">{d.need.name}</div>
                  <div className="text-[11px] text-slate-400">{d.need.code} · {d.need.category} · совпадение {(d.score * 100).toFixed(0)}%</div>
                </div>
                <Button size="sm" variant="secondary" onClick={onClose}>Открыть существующую</Button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAckDuplicates(false)}>Назад к форме</Button>
            <Button variant="primary" onClick={save}>Всё равно создать новую</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5">
          <FormField label="Наименование" required span={2}>
            <TextInput value={form.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Например: Поставка спецодежды для работников" />
            {autoApplied && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-brand-600">
                <Sparkles size={12} /> Классификация подобрана автоматически — можно изменить вручную
              </div>
            )}
          </FormField>

          {duplicates.length > 0 && !showDuplicateGate && (
            <div className="col-span-2 flex items-center gap-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] text-amber-700">
              <AlertTriangle size={14} /> Найдено {duplicates.length} похожих записей — они будут показаны при сохранении
            </div>
          )}

          <FormField label="Описание" span={2}>
            <TextArea rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </FormField>

          <FormField label="Категория" required>
            <Select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              <option value="">Выберите категорию</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </FormField>
          <FormField label="Подкатегория">
            <TextInput value={form.subcategory} onChange={(e) => setForm((f) => ({ ...f, subcategory: e.target.value }))} />
          </FormField>

          <FormField label="Классификатор">
            <TextInput value={form.classifierCode} onChange={(e) => setForm((f) => ({ ...f, classifierCode: e.target.value }))} />
          </FormField>
          <FormField label="Тип закупки" required>
            <Select value={form.procurementType} onChange={(e) => setForm((f) => ({ ...f, procurementType: e.target.value as Need['procurementType'] }))}>
              <option value="Товар">Товар</option>
              <option value="Работа">Работа</option>
              <option value="Услуга">Услуга</option>
            </Select>
          </FormField>

          <FormField label="Количество" required>
            <TextInput type="number" min={0} value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))} />
          </FormField>
          <FormField label="Единица измерения" required>
            <Select value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}>
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </FormField>

          <FormField label="Цена за единицу" required>
            <TextInput type="number" min={0} value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} />
          </FormField>
          <FormField label="Валюта" required>
            <Select value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as Need['currency'] }))}>
              <option value="KZT">KZT — тенге</option>
              <option value="USD">USD — доллар</option>
              <option value="EUR">EUR — евро</option>
            </Select>
          </FormField>

          <FormField label="Сумма" hint="Рассчитывается автоматически: Количество × Цена">
            <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px] font-semibold text-brand-800">
              {formatCurrency(amount, form.currency)}
            </div>
          </FormField>
          <FormField label="Плановый месяц" required>
            <Select value={form.plannedMonth} onChange={(e) => setForm((f) => ({ ...f, plannedMonth: Number(e.target.value) }))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </Select>
          </FormField>

          <FormField label="Год плана" required>
            <Select value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}>
              {[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </Select>
          </FormField>
          <FormField label="Приоритет" required>
            <Select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as Priority }))}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
          </FormField>

          <FormField label="Структурное подразделение" required>
            <Select value={form.departmentId} onChange={(e) => setForm((f) => ({ ...f, departmentId: e.target.value, responsibleUserId: '' }))}>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Ответственное лицо" required>
            <Select value={form.responsibleUserId} onChange={(e) => setForm((f) => ({ ...f, responsibleUserId: e.target.value }))}>
              <option value="">Выберите сотрудника</option>
              {deptUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </FormField>

          <FormField label="Обоснование" span={2}>
            <TextArea rows={2} value={form.justification} onChange={(e) => setForm((f) => ({ ...f, justification: e.target.value }))} />
          </FormField>
          <FormField label="Комментарий" span={2}>
            <TextArea rows={2} value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} />
          </FormField>
        </div>
      )}
    </Modal>
  )
}
