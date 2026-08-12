import { useState } from 'react'
import { PageHeader, SectionLabel } from '../components/Misc'
import { Select } from '../components/FormField'
import { useStore } from '../store/useStore'
import { ROLE_LABELS } from '../types'
import type { Role } from '../types'

export default function SettingsPage() {
  const { currentUser, currentRole, setRole, departments } = useStore()
  const user = currentUser()
  const dept = departments.find((d) => d.id === user.departmentId)
  const [emailNotif, setEmailNotif] = useState(true)
  const [pushNotif, setPushNotif] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(false)

  return (
    <div>
      <PageHeader title="Настройки" subtitle="Профиль, роль и параметры уведомлений" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <SectionLabel>Профиль пользователя</SectionLabel>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-700 text-[14px] font-semibold text-white">{user.initials}</div>
            <div>
              <div className="text-[14px] font-medium text-slate-700">{user.name}</div>
              <div className="text-[12px] text-slate-400">{user.email}</div>
            </div>
          </div>
          <div className="text-[12.5px] text-slate-500">Подразделение: <span className="font-medium text-slate-700">{dept?.name}</span></div>

          <SectionLabel>Демо-режим: роль в системе</SectionLabel>
          <p className="mb-2 text-[12px] text-slate-400">Интерфейс и доступные действия зависят от выбранной роли — переключите для просмотра ограничений доступа.</p>
          <Select value={currentRole} onChange={(e) => setRole(e.target.value as Role)}>
            {(Object.keys(ROLE_LABELS) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </Select>
        </div>

        <div className="card p-4">
          <SectionLabel>Уведомления</SectionLabel>
          <ToggleRow label="Уведомления по e-mail" checked={emailNotif} onChange={setEmailNotif} />
          <ToggleRow label="Push-уведомления в системе" checked={pushNotif} onChange={setPushNotif} />
          <ToggleRow label="Еженедельная сводка по бюджету" checked={weeklyDigest} onChange={setWeeklyDigest} />

          <SectionLabel>О системе</SectionLabel>
          <div className="space-y-1 text-[12.5px] text-slate-500">
            <div>Название: Система управления годовым планом закупок и исполнением бюджета</div>
            <div>Краткое название: СУ ГПЗ</div>
            <div>Версия: 1.0 (демонстрационный прототип)</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mb-2.5 flex items-center justify-between rounded border border-slate-200 px-3 py-2.5">
      <span className="text-[13px] text-slate-600">{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-brand-700" />
    </label>
  )
}
