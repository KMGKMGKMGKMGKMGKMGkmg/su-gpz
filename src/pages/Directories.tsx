import { useState } from 'react'
import { PageHeader, Tabs } from '../components/Misc'
import { useStore } from '../store/useStore'
import { CATEGORIES, UNITS, ROLE_LABELS } from '../types'
import type { Role } from '../types'

const TABS = [
  { key: 'categories', label: 'Категории и подкатегории' },
  { key: 'units', label: 'Единицы измерения' },
  { key: 'classifiers', label: 'Классификаторы' },
  { key: 'statuses', label: 'Статусы' },
  { key: 'roles', label: 'Роли пользователей' },
]

export default function Directories() {
  const [tab, setTab] = useState('categories')
  const { needs } = useStore()

  const subcategories = Array.from(new Set(needs.map((n) => `${n.category}||${n.subcategory}`)))
    .map((s) => { const [category, subcategory] = s.split('||'); return { category, subcategory } })

  const classifiers = Array.from(new Set(needs.map((n) => `${n.classifierCode}||${n.category}||${n.subcategory}`)))
    .map((s) => { const [code, category, subcategory] = s.split('||'); return { code, category, subcategory } })

  return (
    <div>
      <PageHeader title="Справочники" subtitle="Классификаторы, единицы измерения и системные справочники" />
      <div className="card p-4">
        <Tabs tabs={TABS} active={tab} onChange={setTab} />
        <div className="pt-4">
          {tab === 'categories' && (
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400"><tr><th className="py-1.5">Категория</th><th>Подкатегория (из данных)</th></tr></thead>
              <tbody>
                {CATEGORIES.map((c) => {
                  const subs = subcategories.filter((s) => s.category === c)
                  return (
                    <tr key={c} className="border-b border-slate-100">
                      <td className="py-2 font-medium text-slate-700">{c}</td>
                      <td className="py-2 text-slate-500">{subs.map((s) => s.subcategory).join(', ') || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
          {tab === 'units' && (
            <div className="flex flex-wrap gap-2">
              {UNITS.map((u) => <span key={u} className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] text-slate-600">{u}</span>)}
            </div>
          )}
          {tab === 'classifiers' && (
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-400"><tr><th className="py-1.5">Код КТРУ</th><th>Категория</th><th>Подкатегория</th></tr></thead>
              <tbody>
                {classifiers.map((c) => (
                  <tr key={c.code} className="border-b border-slate-100">
                    <td className="py-2 font-mono text-[12.5px] text-brand-700">{c.code}</td>
                    <td className="py-2 text-slate-600">{c.category}</td>
                    <td className="py-2 text-slate-500">{c.subcategory}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === 'statuses' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <StatusGroup title="Потребность" items={['Черновик', 'На согласовании', 'Согласовано', 'Отклонено']} />
              <StatusGroup title="ГПЗ" items={['Черновик', 'На согласовании', 'Утверждено', 'В исполнении', 'Завершено']} />
              <StatusGroup title="Корректировка" items={['На рассмотрении', 'Утверждена', 'Отклонена']} />
              <StatusGroup title="Исполнение" items={['Не начато', 'В процессе', 'Частично исполнено', 'Завершено', 'Просрочено']} />
            </div>
          )}
          {tab === 'roles' && (
            <div className="space-y-2">
              {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                <div key={r} className="rounded border border-slate-200 p-2.5">
                  <div className="text-[13px] font-medium text-slate-700">{ROLE_LABELS[r]}</div>
                  <div className="text-[11.5px] text-slate-400">{roleDescription(r)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-slate-400">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s) => <span key={s} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] text-slate-600">{s}</span>)}
      </div>
    </div>
  )
}

function roleDescription(r: Role): string {
  const map: Record<Role, string> = {
    Administrator: 'Полный доступ ко всем данным и настройкам системы.',
    Executive: 'Просматривает аналитику, согласовывает и утверждает планы.',
    ResponsibleEmployee: 'Создаёт потребности, работает с ГПЗ, корректировками и исполнением.',
    MarketAnalyst: 'Работает с ценами и источниками рыночного анализа.',
    Analyst: 'Отчёты, статистика, сравнение периодов.',
    Observer: 'Доступ только для просмотра.',
  }
  return map[r]
}
