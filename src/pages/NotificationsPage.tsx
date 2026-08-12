import { useState } from 'react'
import { Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import Button from '../components/Button'
import { useStore } from '../store/useStore'
import { formatDateTime } from '../lib/format'

const ICONS: Record<string, React.ReactNode> = {
  info: <Info size={16} className="text-brand-600" />,
  success: <CheckCircle2 size={16} className="text-emerald-600" />,
  warning: <AlertTriangle size={16} className="text-amber-600" />,
  danger: <XCircle size={16} className="text-accent-600" />,
}

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const list = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  return (
    <div>
      <PageHeader
        title="Уведомления"
        subtitle="Центр уведомлений системы"
        actions={<Button variant="secondary" onClick={markAllNotificationsRead}>Отметить все прочитанными</Button>}
      />
      <div className="mb-3 flex gap-2">
        <Button size="sm" variant={filter === 'all' ? 'primary' : 'secondary'} onClick={() => setFilter('all')}>Все ({notifications.length})</Button>
        <Button size="sm" variant={filter === 'unread' ? 'primary' : 'secondary'} onClick={() => setFilter('unread')}>Непрочитанные ({notifications.filter((n) => !n.read).length})</Button>
      </div>
      <div className="card divide-y divide-slate-100">
        {list.length === 0 && <div className="p-8 text-center text-[13px] text-slate-400">Нет уведомлений</div>}
        {list.map((n) => (
          <button key={n.id} onClick={() => markNotificationRead(n.id)} className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 ${!n.read ? 'bg-brand-50/40' : ''}`}>
            <span className="mt-0.5">{ICONS[n.type]}</span>
            <span className="flex-1">
              <span className="block text-[13px] text-slate-700">{n.message}</span>
              <span className="mt-0.5 block text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</span>
            </span>
            {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
          </button>
        ))}
      </div>
    </div>
  )
}
