export type Role =
  | 'Administrator'
  | 'Executive'
  | 'ResponsibleEmployee'
  | 'MarketAnalyst'
  | 'Analyst'
  | 'Observer'

export const ROLE_LABELS: Record<Role, string> = {
  Administrator: 'Администратор',
  Executive: 'Руководитель',
  ResponsibleEmployee: 'Ответственный исполнитель',
  MarketAnalyst: 'Специалист по анализу рынка',
  Analyst: 'Аналитик',
  Observer: 'Наблюдатель',
}

export interface User {
  id: string
  name: string
  initials: string
  role: Role
  departmentId: string
  email: string
}

export interface Department {
  id: string
  code: string
  name: string
  head: string
  responsible: string
}

export type Priority = 'Низкий' | 'Средний' | 'Высокий' | 'Критический'

export type NeedStatus = 'Черновик' | 'На согласовании' | 'Согласовано' | 'Отклонено'

export interface Need {
  id: string
  code: string
  name: string
  description: string
  category: string
  subcategory: string
  classifierCode: string
  procurementType: 'Товар' | 'Работа' | 'Услуга'
  quantity: number
  unit: string
  price: number
  currency: 'KZT' | 'USD' | 'EUR'
  amount: number
  plannedMonth: number
  year: number
  departmentId: string
  responsibleUserId: string
  justification: string
  priority: Priority
  comment: string
  status: NeedStatus
  createdAt: string
  inGpz: boolean
}

export interface PriceSource {
  id: string
  needId: string
  supplier: string
  source: string
  date: string
  price: number
  currency: 'KZT' | 'USD' | 'EUR'
  terms: string
  document: string
  comment: string
}

export type GpzStatus = 'Черновик' | 'На согласовании' | 'Утверждено' | 'В исполнении' | 'Завершено'

export interface GpzItem {
  id: string
  code: string
  needId: string
  name: string
  category: string
  quantity: number
  price: number
  amount: number
  month: number
  quarter: number
  year: number
  departmentId: string
  responsibleUserId: string
  status: GpzStatus
}

export type AdjustmentStatus = 'На рассмотрении' | 'Утверждена' | 'Отклонена'

export interface Adjustment {
  id: string
  number: string
  date: string
  gpzItemId: string
  field: 'quantity' | 'price' | 'month' | 'departmentId'
  fieldLabel: string
  oldValue: string
  newValue: string
  oldAmount: number
  newAmount: number
  reason: string
  justification: string
  initiatorUserId: string
  departmentId: string
  approverUserId: string
  status: AdjustmentStatus
}

export type ExecutionStatus = 'Не начато' | 'В процессе' | 'Частично исполнено' | 'Завершено' | 'Просрочено'

export interface Execution {
  id: string
  gpzItemId: string
  plan: number
  actual: number
  plannedDeadline: string
  actualCompletionDate: string | null
  status: ExecutionStatus
  updatedAt: string
}

export interface DocumentFile {
  id: string
  relatedType: 'need' | 'gpzItem' | 'priceSource'
  relatedId: string
  fileName: string
  fileType: string
  size: string
  uploadedAt: string
  uploadedBy: string
}

export interface Notification {
  id: string
  message: string
  type: 'info' | 'warning' | 'success' | 'danger'
  relatedType?: string
  relatedId?: string
  read: boolean
  createdAt: string
}

export interface AuditEntry {
  id: string
  date: string
  userName: string
  action: string
  entityType: string
  entityId: string
  entityLabel: string
  oldValue: string
  newValue: string
}

export interface Comment {
  id: string
  needId: string
  userName: string
  text: string
  createdAt: string
}

export const CATEGORIES = [
  'Товарно-материальные ценности',
  'Спецодежда и СИЗ',
  'Оборудование',
  'Запасные части',
  'Строительно-монтажные работы',
  'Услуги',
  'ИТ и связь',
  'Капитальные вложения',
  'Прочее',
] as const

export const UNITS = ['шт', 'компл', 'т', 'м', 'м2', 'м3', 'кг', 'л', 'усл.ед', 'месяц'] as const

export const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]
