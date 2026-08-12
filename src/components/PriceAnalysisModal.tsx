import { useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import { FormField, TextInput, Select } from './FormField'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate } from '../lib/format'
import { can } from '../lib/permissions'
import { Calculator, Trash2, Paperclip, CheckCircle2 } from 'lucide-react'

const emptySource = { supplier: '', source: 'Коммерческое предложение', date: new Date().toISOString().slice(0, 10), price: 0, currency: 'KZT' as const, terms: 'Оплата по факту поставки', document: '', comment: '' }

export default function PriceAnalysisModal({ needId, onClose }: { needId: string; onClose: () => void }) {
  const { needs, priceSources, addPriceSource, deletePriceSource, applyRecommendedPrice, currentRole } = useStore()
  const [form, setForm] = useState(emptySource)
  const [applied, setApplied] = useState(false)

  const need = needs.find((n) => n.id === needId)
  const sources = priceSources.filter((p) => p.needId === needId)
  const editable = can(currentRole, 'price.edit')

  if (!need) return null

  const prices = sources.map((s) => s.price)
  const min = prices.length ? Math.min(...prices) : 0
  const max = prices.length ? Math.max(...prices) : 0
  const avg = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0
  const recommended = avg

  function submit() {
    if (!form.supplier || !form.price) return
    addPriceSource({ needId, ...form, document: form.document || `КП_${need!.code}.pdf` })
    setForm(emptySource)
  }

  return (
    <Modal open onClose={onClose} width="xl" title={`Анализ рынка цен — ${need.code}`} subtitle={need.name}>
      <div className="mb-4 grid grid-cols-4 gap-2.5">
        <Stat label="Минимальная" value={formatCurrency(min)} />
        <Stat label="Средняя" value={formatCurrency(avg)} />
        <Stat label="Максимальная" value={formatCurrency(max)} />
        <Stat label="Рекомендованная" value={formatCurrency(recommended)} tone />
      </div>

      {editable && sources.length > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <Button size="sm" variant="primary" icon={<Calculator size={14} />} onClick={() => { applyRecommendedPrice(needId, recommended); setApplied(true) }}>
            Рассчитать и применить рекомендованную цену
          </Button>
          {applied && <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-600"><CheckCircle2 size={13} /> Применено к потребности</span>}
        </div>
      )}

      <table className="mb-4 w-full text-left text-[12.5px]">
        <thead className="border-b border-slate-200 text-[10.5px] uppercase text-slate-400">
          <tr>
            <th className="py-1.5">Поставщик</th><th>Источник</th><th>Дата</th><th className="text-right">Цена</th><th>Условия</th><th>Документ</th>{editable && <th />}
          </tr>
        </thead>
        <tbody>
          {sources.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-slate-400">Источники цен ещё не добавлены</td></tr>}
          {sources.map((s) => (
            <tr key={s.id} className="border-b border-slate-100">
              <td className="py-1.5">{s.supplier}</td>
              <td className="text-slate-500">{s.source}</td>
              <td className="text-slate-500">{formatDate(s.date)}</td>
              <td className="text-right font-medium">{formatCurrency(s.price, s.currency)}</td>
              <td className="text-slate-500">{s.terms}</td>
              <td className="text-slate-500"><span className="inline-flex items-center gap-1"><Paperclip size={11} />{s.document}</span></td>
              {editable && <td><button onClick={() => deletePriceSource(s.id)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-accent-600"><Trash2 size={13} /></button></td>}
            </tr>
          ))}
        </tbody>
      </table>

      {editable && (
        <div className="rounded border border-slate-200 p-3">
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Добавить источник цены</div>
          <div className="grid grid-cols-3 gap-2.5">
            <FormField label="Поставщик" required><TextInput value={form.supplier} onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))} /></FormField>
            <FormField label="Источник">
              <Select value={form.source} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}>
                {['Коммерческое предложение', 'Прайс-лист поставщика', 'Электронная торговая площадка', 'Тендерная документация', 'Запрос ценовых предложений'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </FormField>
            <FormField label="Дата"><TextInput type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></FormField>
            <FormField label="Цена" required><TextInput type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} /></FormField>
            <FormField label="Условия оплаты">
              <Select value={form.terms} onChange={(e) => setForm((f) => ({ ...f, terms: e.target.value }))}>
                {['Предоплата 30%', 'Оплата по факту поставки', 'Отсрочка 15 дней', 'Полная предоплата'].map((s) => <option key={s}>{s}</option>)}
              </Select>
            </FormField>
            <FormField label="Документ (файл)"><TextInput placeholder="Прикрепить PDF / Excel / изображение" value={form.document} onChange={(e) => setForm((f) => ({ ...f, document: e.target.value }))} /></FormField>
          </div>
          <div className="mt-3 flex justify-end">
            <Button variant="primary" onClick={submit}>Добавить источник</Button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: boolean }) {
  return (
    <div className={`rounded border p-2.5 ${tone ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-slate-50'}`}>
      <div className="text-[10.5px] uppercase text-slate-400">{label}</div>
      <div className={`text-[14px] font-semibold ${tone ? 'text-brand-700' : 'text-slate-700'}`}>{value}</div>
    </div>
  )
}
