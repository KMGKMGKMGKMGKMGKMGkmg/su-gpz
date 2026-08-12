import { Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDateTime } from '../lib/format'

const ICONS: Record<string, React.ReactNode> = {
  info: <Info size={15} className="text-brand-600" />,
  success: <CheckCircle2 size={15} className="text-emerald-600" />,
  warning: <AlertTriangle size={15} className="text-amber-600" />,
  danger: <XCircle size={15} className="text-accent-600" />,
}

export default function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore()
  return (
    <div className="absolute right-0 top-11 z-30 w-96 rounded border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
        <span className="text-[13px] font-semibold text-brand-900">Уведомления</span>
        <button onClick={markAllNotificationsRead} className="text-[11px] font-medium text-brand-600 hover:underline">Отметить все прочитанными</button>
      </div>
      <div className="scrollbar-thin max-h-96 overflow-y-auto">
        {notifications.length === 0 && <div className="p-4 text-center text-[13px] text-slate-400">Нет уведомлений</div>}
        {notifications.map((n) => (
          <button
            key={n.id}
            onClick={() => { markNotificationRead(n.id); onClose() }}
            className={`flex w-full items-start gap-2.5 border-b border-slate-50 px-3.5 py-2.5 text-left hover:bg-slate-50 ${!n.read ? 'bg-brand-50/40' : ''}`}
          >
            <span className="mt-0.5">{ICONS[n.type]}</span>
            <span className="flex-1">
              <span className="block text-[12.5px] text-slate-700">{n.message}</span>
              <span className="mt-0.5 block text-[10.5px] text-slate-400">{formatDateTime(n.createdAt)}</span>
            </span>
            {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />}
          </button>
        ))}
      </div>
    </div>
  )
}
