import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FileText, LineChart, ClipboardList, GitCompareArrows,
  PlayCircle, BarChart3, Archive, CalendarRange, Building2, BookMarked,
  Bell, Settings, HelpCircle,
} from 'lucide-react'
import Logo from './Logo'

const NAV = [
  { to: '/', label: 'Главная', icon: LayoutDashboard, end: true },
  { to: '/needs', label: 'Потребность', icon: FileText },
  { to: '/market-analysis', label: 'Анализ рынка цен', icon: LineChart },
  { to: '/gpz', label: 'Формирование ГПЗ', icon: ClipboardList },
  { to: '/adjustments', label: 'Корректировки', icon: GitCompareArrows },
  { to: '/execution', label: 'Исполнение плана', icon: PlayCircle },
  { to: '/reports', label: 'Отчёт об исполнении', icon: BarChart3 },
  { to: '/archive', label: 'Архив данных', icon: Archive },
  { to: '/timeline', label: 'Годовая шкала', icon: CalendarRange },
  { to: '/divisions', label: 'Структурные подразделения', icon: Building2 },
]

const NAV_SECONDARY = [
  { to: '/directories', label: 'Справочники', icon: BookMarked },
  { to: '/notifications', label: 'Уведомления', icon: Bell },
  { to: '/settings', label: 'Настройки', icon: Settings },
  { to: '/help', label: 'Помощь', icon: HelpCircle },
]

export default function Sidebar() {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-brand-950 text-brand-100">
      <div className="border-b border-white/10 px-4 py-4">
        <Logo />
      </div>
      <nav className="scrollbar-thin flex-1 overflow-y-auto px-2 py-3">
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-400">Модули</div>
        <ul className="space-y-0.5">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded px-2.5 py-2 text-[13px] transition-colors ${
                    isActive ? 'bg-brand-700 text-white font-medium' : 'text-brand-200 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <item.icon size={16} strokeWidth={1.8} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-4 px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand-400">Прочее</div>
        <ul className="space-y-0.5">
          {NAV_SECONDARY.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded px-2.5 py-2 text-[13px] transition-colors ${
                    isActive ? 'bg-brand-700 text-white font-medium' : 'text-brand-200 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <item.icon size={16} strokeWidth={1.8} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-white/10 px-4 py-3 text-[10px] text-brand-400">
        СУ ГПЗ · демо-прототип v1.0
      </div>
    </aside>
  )
}
