import { useState } from 'react'
import Modal from './Modal'
import { Tabs, ProgressBar } from './Misc'
import { StatusBadge } from './Badge'
import Button from './Button'
import { useStore } from '../store/useStore'
import { formatCurrency, formatDate, formatDateTime, percent } from '../lib/format'
import { MONTHS } from '../types'
import { FileText, Paperclip, Send } from 'lucide-react'

const TABS = [
  { key: 'general', label: 'Общие данные' },
  { key: 'price', label: 'Анализ цен' },
  { key: 'gpz', label: 'ГПЗ' },
  { key: 'adjustments', label: 'Корректировки' },
  { key: 'execution', label: 'Исполнение' },
  { key: 'documents', label: 'Документы' },
  { key: 'history', label: 'История' },
  { key: 'comments', label: 'Комментарии' },
]

export default function NeedDetailModal({ needId, onClose }: { needId: string; onClose: () => void }) {
  const [tab, setTab] = useState('general')
  const [commentText, setCommentText] = useState('')
  const {
    needs, priceSources, gpzItems, adjustments, executions, documents, auditLog, comments,
    deptName, userName, addComment,
  } = useStore()

  const need = needs.find((n) => n.id === needId)
  if (!need) return null

  const sources = priceSources.filter((p) => p.needId === needId)
  const gpz = gpzItems.find((g) => g.needId === needId)
  const adjs = gpz ? adjustments.filter((a) => a.gpzItemId === gpz.id) : []
  const exec = gpz ? executions.find((e) => e.gpzItemId === gpz.id) : undefined
  const docs = documents.filter((d) => (d.relatedType === 'need' && d.relatedId === needId) || (gpz && d.relatedType === 'gpzItem' && d.relatedId === gpz.id))
  const history = auditLog.filter((a) => (a.entityType === 'need' && a.entityId === needId) || (gpz && a.entityType === 'gpzItem' && a.entityId === gpz.id))
  const needComments = comments.filter((c) => c.needId === needId)

  const prices = sources.map((s) => s.price)
  const min = prices.length ? Math.min(...prices) : 0
  const max = prices.length ? Math.max(...prices) : 0
  const avg = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0

  return (
    <Modal open onClose={onClose} width="xl" title={`${need.code} — ${need.name}`} subtitle={`${deptName(need.departmentId)} · Ответственный: ${userName(need.responsibleUserId)}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={need.status} />
        <StatusBadge status={need.priority} />
        <span className="text-[12px] text-slate-400">Создано {formatDate(need.createdAt)}</span>
        {need.inGpz && <span className="text-[12px] font-medium text-brand-600">Включено в ГПЗ</span>}
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      <div className="pt-4">
        {tab === 'general' && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]">
            <Info label="Категория" value={need.category} />
            <Info label="Подкатегория" value={need.subcategory} />
            <Info label="Классификатор" value={need.classifierCode} />
            <Info label="Тип закупки" value={need.procurementType} />
            <Info label="Количество" value={`${need.quantity} ${need.unit}`} />
            <Info label="Цена за единицу" value={formatCurrency(need.price, need.currency)} />
            <Info label="Сумма" value={formatCurrency(need.amount, need.currency)} />
            <Info label="Плановый период" value={`${MONTHS[need.plannedMonth - 1]} ${need.year}`} />
            <div className="col-span-2 border-t border-slate-100 pt-2.5">
              <Info label="Описание" value={need.description || '—'} />
            </div>
            <div className="col-span-2">
              <Info label="Обоснование" value={need.justification || '—'} />
            </div>
            {need.comment && <div className="col-span-2"><Info label="Комментарий" value={need.comment} /></div>}
          </div>
        )}

        {tab === 'price' && (
          <div>
            {sources.length === 0 ? (
              <p className="text-[13px] text-slate-400">Анализ рынка ещё не проводился.</p>
            ) : (
              <>
                <div className="mb-3 grid grid-cols-4 gap-2.5">
                  <MiniStat label="Минимум" value={formatCurrency(min)} />
                  <MiniStat label="Среднее" value={formatCurrency(avg)} />
                  <MiniStat label="Максимум" value={formatCurrency(max)} />
                  <MiniStat label="Рекомендованная" value={formatCurrency(avg)} tone="brand" />
                </div>
                <table className="w-full text-left text-[12.5px]">
                  <thead className="text-[11px] uppercase text-slate-400">
                    <tr><th className="py-1.5">Поставщик</th><th>Источник</th><th>Дата</th><th className="text-right">Цена</th></tr>
                  </thead>
                  <tbody>
                    {sources.map((s) => (
                      <tr key={s.id} className="border-t border-slate-100">
                        <td className="py-1.5">{s.supplier}</td>
                        <td className="text-slate-500">{s.source}</td>
                        <td className="text-slate-500">{formatDate(s.date)}</td>
                        <td className="text-right font-medium">{formatCurrency(s.price, s.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {tab === 'gpz' && (
          gpz ? (
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]">
              <Info label="Код ГПЗ" value={gpz.code} />
              <Info label="Статус" value={<StatusBadge status={gpz.status} />} />
              <Info label="Количество" value={String(gpz.quantity)} />
              <Info label="Цена" value={formatCurrency(gpz.price)} />
              <Info label="Сумма" value={formatCurrency(gpz.amount)} />
              <Info label="Квартал / Месяц" value={`Q${gpz.quarter} / ${MONTHS[gpz.month - 1]}`} />
            </div>
          ) : <p className="text-[13px] text-slate-400">Позиция ещё не включена в ГПЗ.</p>
        )}

        {tab === 'adjustments' && (
          adjs.length === 0 ? <p className="text-[13px] text-slate-400">Корректировок не найдено.</p> : (
            <div className="space-y-2">
              {adjs.map((a) => (
                <div key={a.id} className="rounded border border-slate-200 p-2.5">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-brand-800">{a.number}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="flex items-center gap-2 text-[12.5px]">
                    <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">{a.fieldLabel}: {a.oldValue}</span>
                    <span>→</span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{a.newValue}</span>
                  </div>
                  <div className="mt-1 text-[11.5px] text-slate-400">{a.reason} · {formatDate(a.date)}</div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'execution' && (
          exec ? (
            <div className="space-y-3 text-[13px]">
              <div className="grid grid-cols-3 gap-2.5">
                <MiniStat label="План" value={formatCurrency(exec.plan)} />
                <MiniStat label="Факт" value={formatCurrency(exec.actual)} />
                <MiniStat label="Остаток" value={formatCurrency(Math.max(0, exec.plan - exec.actual))} />
              </div>
              <ProgressBar percent={percent(exec.actual, exec.plan)} tone={exec.status === 'Просрочено' ? 'danger' : exec.status === 'Завершено' ? 'success' : 'default'} />
              <Info label="Статус" value={<StatusBadge status={exec.status} />} />
              <Info label="Плановый срок" value={formatDate(exec.plannedDeadline)} />
              {exec.actualCompletionDate && <Info label="Дата завершения" value={formatDate(exec.actualCompletionDate)} />}
            </div>
          ) : <p className="text-[13px] text-slate-400">Позиция ещё не включена в исполнение.</p>
        )}

        {tab === 'documents' && (
          docs.length === 0 ? <p className="text-[13px] text-slate-400">Документы не прикреплены.</p> : (
            <div className="space-y-1.5">
              {docs.map((d) => (
                <div key={d.id} className="flex items-center gap-2.5 rounded border border-slate-200 px-3 py-2">
                  <Paperclip size={14} className="text-slate-400" />
                  <div className="flex-1">
                    <div className="text-[12.5px] text-slate-700">{d.fileName}</div>
                    <div className="text-[11px] text-slate-400">{d.size} · загружено {formatDate(d.uploadedAt)} · {d.uploadedBy}</div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'history' && (
          history.length === 0 ? <p className="text-[13px] text-slate-400">История изменений пуста.</p> : (
            <div className="space-y-1.5">
              {history.map((h) => (
                <div key={h.id} className="flex items-start gap-2 border-b border-slate-100 pb-1.5 text-[12.5px]">
                  <FileText size={13} className="mt-0.5 shrink-0 text-slate-400" />
                  <div>
                    <span className="text-slate-400">{formatDateTime(h.date)}</span> — <span className="font-medium text-slate-700">{h.userName}</span> — {h.action}
                    {h.oldValue !== '—' && <span className="text-slate-500"> ({h.oldValue} → {h.newValue})</span>}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'comments' && (
          <div>
            <div className="mb-3 space-y-2">
              {needComments.length === 0 && <p className="text-[13px] text-slate-400">Комментариев пока нет.</p>}
              {needComments.map((c) => (
                <div key={c.id} className="rounded border border-slate-200 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-medium text-slate-700">{c.userName}</span>
                    <span className="text-[11px] text-slate-400">{formatDateTime(c.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-600">{c.text}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Написать комментарий..."
                className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-[13px] outline-none focus:border-brand-500"
              />
              <Button variant="primary" icon={<Send size={13} />} onClick={() => { if (commentText.trim()) { addComment(needId, commentText.trim()); setCommentText('') } }}>Отправить</Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-0.5 text-slate-700">{value}</div>
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: 'brand' }) {
  return (
    <div className={`rounded border p-2.5 ${tone === 'brand' ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-slate-50'}`}>
      <div className="text-[10.5px] uppercase text-slate-400">{label}</div>
      <div className={`text-[13px] font-semibold ${tone === 'brand' ? 'text-brand-700' : 'text-slate-700'}`}>{value}</div>
    </div>
  )
}
