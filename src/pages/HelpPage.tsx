import { Link } from 'react-router-dom'
import { PageHeader, SectionLabel } from '../components/Misc'

const STEPS = [
  { title: 'Создайте потребность', text: 'Раздел «Потребность» → «Новая потребность». Начните вводить наименование — категория и классификация подберутся автоматически.', to: '/needs' },
  { title: 'Добавьте источники цен', text: 'Раздел «Анализ рынка цен» → откройте потребность → добавьте 2–3 источника с разными ценами.', to: '/market-analysis' },
  { title: 'Рассчитайте рекомендованную цену', text: 'В карточке анализа цен нажмите «Рассчитать и применить рекомендованную цену».', to: '/market-analysis' },
  { title: 'Согласуйте потребность', text: 'В разделе «Потребность» согласуйте позицию (доступно ролям «Руководитель» и «Администратор»).', to: '/needs' },
  { title: 'Включите позицию в ГПЗ', text: 'Раздел «Формирование ГПЗ» → «Включить в ГПЗ» рядом с согласованной потребностью.', to: '/gpz' },
  { title: 'Создайте корректировку', text: 'Раздел «Корректировки» → измените количество или цену позиции с обоснованием.', to: '/adjustments' },
  { title: 'Посмотрите изменение бюджета', text: 'На главной странице KPI и графики обновятся с учётом корректировки.', to: '/' },
  { title: 'Внесите фактическое исполнение', text: 'Раздел «Исполнение плана» → обновите факт по позиции.', to: '/execution' },
  { title: 'Проверьте % исполнения', text: 'Прогресс-бар и статус позиции обновятся автоматически.', to: '/execution' },
  { title: 'Откройте отчёт', text: 'Раздел «Отчёт об исполнении» — примените фильтры и экспортируйте в Excel.', to: '/reports' },
  { title: 'Изучите историю изменений', text: 'Откройте карточку позиции (клик по строке) → вкладка «История».', to: '/needs' },
]

export default function HelpPage() {
  return (
    <div>
      <PageHeader title="Помощь" subtitle="Демонстрационный сценарий и краткое описание модулей системы" />

      <div className="card mb-4 p-4">
        <SectionLabel>Сквозной процесс</SectionLabel>
        <p className="text-[13px] text-slate-600">Потребность → Анализ цен → Формирование ГПЗ → Согласование → Корректировка → Исполнение → Отчёт → Архив</p>
      </div>

      <div className="card p-4">
        <SectionLabel>Демонстрационный сценарий (пошагово)</SectionLabel>
        <div className="space-y-3">
          {STEPS.map((s, i) => (
            <Link key={i} to={s.to} className="flex items-start gap-3 rounded border border-slate-200 p-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-[11px] font-semibold text-white">{i + 1}</span>
              <div>
                <div className="text-[13px] font-medium text-slate-700">{s.title}</div>
                <div className="text-[12px] text-slate-500">{s.text}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
