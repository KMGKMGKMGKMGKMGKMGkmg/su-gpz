export const STATUS_STYLES: Record<string, string> = {
  // Need
  'Черновик': 'bg-slate-100 text-slate-600 border-slate-300',
  'На согласовании': 'bg-amber-50 text-amber-700 border-amber-300',
  'Согласовано': 'bg-emerald-50 text-emerald-700 border-emerald-300',
  'Отклонено': 'bg-rose-50 text-rose-700 border-rose-300',
  // GPZ
  'Утверждено': 'bg-emerald-50 text-emerald-700 border-emerald-300',
  'В исполнении': 'bg-brand-50 text-brand-700 border-brand-300',
  'Завершено': 'bg-emerald-100 text-emerald-800 border-emerald-400',
  // Adjustment
  'На рассмотрении': 'bg-amber-50 text-amber-700 border-amber-300',
  'Утверждена': 'bg-emerald-50 text-emerald-700 border-emerald-300',
  // Execution
  'Не начато': 'bg-slate-100 text-slate-600 border-slate-300',
  'В процессе': 'bg-brand-50 text-brand-700 border-brand-300',
  'Частично исполнено': 'bg-amber-50 text-amber-700 border-amber-300',
  'Просрочено': 'bg-rose-50 text-rose-700 border-rose-300',
  // Priority
  'Низкий': 'bg-slate-100 text-slate-600 border-slate-300',
  'Средний': 'bg-brand-50 text-brand-700 border-brand-300',
  'Высокий': 'bg-amber-50 text-amber-700 border-amber-300',
  'Критический': 'bg-rose-50 text-rose-700 border-rose-300',
}

export function statusClass(status: string): string {
  return STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600 border-slate-300'
}
