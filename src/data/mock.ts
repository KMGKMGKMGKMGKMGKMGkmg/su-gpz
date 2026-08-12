import type {
  Department, User, Need, PriceSource, GpzItem, Adjustment, Execution,
  DocumentFile, Notification, AuditEntry, Comment, Priority, NeedStatus,
} from '../types'
import { suggestClassification } from '../lib/classify'
import { quarterOfMonth } from '../lib/format'

// --- seeded RNG for deterministic demo data ---
function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rng = mulberry32(42)
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min
const pick = <T,>(arr: readonly T[]): T => arr[randInt(0, arr.length - 1)]

// ---------- Departments ----------
export const departments: Department[] = [
  { id: 'dep-upto', code: 'УПТО', name: 'Управление по производству и товарным операциям', head: 'Ахметов Е.Б.', responsible: 'Сатпаева А.К.' },
  { id: 'dep-umts', code: 'УМТС', name: 'Управление материально-технического снабжения', head: 'Ким В.С.', responsible: 'Нурланова Д.Р.' },
  { id: 'dep-uks', code: 'УКС', name: 'Управление капитального строительства', head: 'Байжанов Т.А.', responsible: 'Смагулов Р.К.' },
  { id: 'dep-uit', code: 'УИТ', name: 'Управление информационных технологий', head: 'Ли С.В.', responsible: 'Омарова Г.Т.' },
  { id: 'dep-uot', code: 'УОТ', name: 'Управление охраны труда и промышленной безопасности', head: 'Джаксыбеков Н.С.', responsible: 'Волкова О.П.' },
  { id: 'dep-uf', code: 'УФ', name: 'Финансовое управление', head: 'Петров А.Н.', responsible: 'Тлеубергенова Ж.М.' },
  { id: 'dep-upk', code: 'УПК', name: 'Управление по работе с персоналом', head: 'Иванов И.И.', responsible: 'Абенова С.М.' },
]

// ---------- Users ----------
export const users: User[] = [
  { id: 'u-admin', name: 'Асылбек О.', initials: 'АО', role: 'Administrator', departmentId: 'dep-uit', email: 'admin@kmg-demo.kz' },
  { id: 'u-exec', name: 'Ахметов Е.Б.', initials: 'АЕ', role: 'Executive', departmentId: 'dep-upto', email: 'akhmetov@kmg-demo.kz' },
  { id: 'u-market', name: 'Нурланова Д.Р.', initials: 'НД', role: 'MarketAnalyst', departmentId: 'dep-umts', email: 'nurlanova@kmg-demo.kz' },
  { id: 'u-analyst', name: 'Тлеубергенова Ж.М.', initials: 'ТЖ', role: 'Analyst', departmentId: 'dep-uf', email: 'tleubergenova@kmg-demo.kz' },
  { id: 'u-observer', name: 'Абенова С.М.', initials: 'АС', role: 'Observer', departmentId: 'dep-upk', email: 'abenova@kmg-demo.kz' },
  { id: 'u-resp-upto', name: 'Сатпаева А.К.', initials: 'СА', role: 'ResponsibleEmployee', departmentId: 'dep-upto', email: 'satpayeva@kmg-demo.kz' },
  { id: 'u-resp-umts', name: 'Ким В.С.', initials: 'КВ', role: 'ResponsibleEmployee', departmentId: 'dep-umts', email: 'kim@kmg-demo.kz' },
  { id: 'u-resp-uks', name: 'Смагулов Р.К.', initials: 'СР', role: 'ResponsibleEmployee', departmentId: 'dep-uks', email: 'smagulov@kmg-demo.kz' },
  { id: 'u-resp-uit', name: 'Омарова Г.Т.', initials: 'ОГ', role: 'ResponsibleEmployee', departmentId: 'dep-uit', email: 'omarova@kmg-demo.kz' },
  { id: 'u-resp-uot', name: 'Волкова О.П.', initials: 'ВО', role: 'ResponsibleEmployee', departmentId: 'dep-uot', email: 'volkova@kmg-demo.kz' },
  { id: 'u-resp-uf', name: 'Петров А.Н.', initials: 'ПА', role: 'ResponsibleEmployee', departmentId: 'dep-uf', email: 'petrov@kmg-demo.kz' },
  { id: 'u-resp-upk', name: 'Иванов И.И.', initials: 'ИИ', role: 'ResponsibleEmployee', departmentId: 'dep-upk', email: 'ivanov@kmg-demo.kz' },
]

export const CURRENT_USER_ID = 'u-admin'

function userInDept(depId: string): string {
  const found = users.find((u) => u.departmentId === depId && u.role === 'ResponsibleEmployee')
  return found ? found.id : users[0].id
}

// ---------- Need templates ----------
interface NeedTemplate {
  name: string
  deptId: string
  priceMin: number
  priceMax: number
  qtyMin: number
  qtyMax: number
  justification: string
}

const TEMPLATES: NeedTemplate[] = [
  { name: 'Поставка спецодежды для работников производственных цехов', deptId: 'dep-uot', priceMin: 28000, priceMax: 42000, qtyMin: 80, qtyMax: 220, justification: 'Обеспечение работников СИЗ согласно нормам охраны труда' },
  { name: 'Приобретение труб стальных бесшовных для трубопроводов', deptId: 'dep-uks', priceMin: 180000, priceMax: 260000, qtyMin: 40, qtyMax: 120, justification: 'Замена изношенных участков трубопровода' },
  { name: 'Капитальный ремонт насосного оборудования УПТО', deptId: 'dep-upto', priceMin: 2400000, priceMax: 3600000, qtyMin: 2, qtyMax: 6, justification: 'Выработан ресурс насосных агрегатов' },
  { name: 'Поставка запорной арматуры (задвижки, клапаны)', deptId: 'dep-umts', priceMin: 95000, priceMax: 160000, qtyMin: 20, qtyMax: 60, justification: 'Плановая замена арматуры на объектах' },
  { name: 'Услуги по охране производственных объектов', deptId: 'dep-uot', priceMin: 850000, priceMax: 1200000, qtyMin: 12, qtyMax: 12, justification: 'Обеспечение пропускного режима и охраны периметра' },
  { name: 'Поставка горюче-смазочных материалов', deptId: 'dep-upto', priceMin: 210000, priceMax: 280000, qtyMin: 30, qtyMax: 90, justification: 'Обеспечение автопарка и спецтехники топливом' },
  { name: 'Приобретение компьютерной техники для офиса', deptId: 'dep-uit', priceMin: 320000, priceMax: 480000, qtyMin: 15, qtyMax: 45, justification: 'Обновление парка устаревшей техники' },
  { name: 'Услуги связи и интернет для филиалов', deptId: 'dep-uit', priceMin: 180000, priceMax: 260000, qtyMin: 12, qtyMax: 12, justification: 'Обеспечение бесперебойной связи между объектами' },
  { name: 'Поставка средств индивидуальной защиты органов дыхания', deptId: 'dep-uot', priceMin: 12000, priceMax: 25000, qtyMin: 200, qtyMax: 500, justification: 'Обеспечение работников СИЗ на вредных участках' },
  { name: 'Ремонт кровли административного здания', deptId: 'dep-uks', priceMin: 4200000, priceMax: 5800000, qtyMin: 1, qtyMax: 1, justification: 'Устранение протечек кровли, износ более 70%' },
  { name: 'Поставка химических реагентов для очистки', deptId: 'dep-upto', priceMin: 65000, priceMax: 110000, qtyMin: 25, qtyMax: 70, justification: 'Обеспечение технологического процесса очистки' },
  { name: 'Услуги по утилизации промышленных отходов', deptId: 'dep-uot', priceMin: 380000, priceMax: 520000, qtyMin: 4, qtyMax: 4, justification: 'Исполнение экологических требований' },
  { name: 'Приобретение офисной мебели для нового корпуса', deptId: 'dep-upk', priceMin: 85000, priceMax: 140000, qtyMin: 30, qtyMax: 80, justification: 'Оснащение рабочих мест новых сотрудников' },
  { name: 'Поставка электрооборудования и щитов управления', deptId: 'dep-uks', priceMin: 540000, priceMax: 780000, qtyMin: 6, qtyMax: 18, justification: 'Модернизация системы электроснабжения' },
  { name: 'Услуги технического обслуживания автотранспорта', deptId: 'dep-upto', priceMin: 45000, priceMax: 75000, qtyMin: 40, qtyMax: 90, justification: 'Плановое ТО автопарка предприятия' },
  { name: 'Приобретение запасных частей для бурового оборудования', deptId: 'dep-umts', priceMin: 310000, priceMax: 460000, qtyMin: 10, qtyMax: 30, justification: 'Обеспечение бесперебойной работы буровых установок' },
  { name: 'Поставка кабельной продукции', deptId: 'dep-uks', priceMin: 4200, priceMax: 7800, qtyMin: 1500, qtyMax: 4000, justification: 'Прокладка кабельных линий на новом объекте' },
  { name: 'Строительство производственного цеха №4', deptId: 'dep-uks', priceMin: 18500000, priceMax: 24000000, qtyMin: 1, qtyMax: 1, justification: 'Расширение производственных мощностей' },
  { name: 'Поставка насосов центробежных многоступенчатых', deptId: 'dep-upto', priceMin: 1650000, priceMax: 2300000, qtyMin: 3, qtyMax: 8, justification: 'Замена насосного оборудования по графику ППР' },
  { name: 'Услуги проектирования объектов инфраструктуры', deptId: 'dep-uks', priceMin: 2200000, priceMax: 3100000, qtyMin: 2, qtyMax: 4, justification: 'Разработка проектной документации' },
  { name: 'Поставка силовых трансформаторов', deptId: 'dep-uks', priceMin: 5400000, priceMax: 7200000, qtyMin: 1, qtyMax: 3, justification: 'Замена трансформаторов с истёкшим ресурсом' },
  { name: 'Приобретение измерительных приборов и датчиков', deptId: 'dep-uit', priceMin: 95000, priceMax: 175000, qtyMin: 20, qtyMax: 55, justification: 'Оснащение узлов учёта современными приборами' },
  { name: 'Поставка задвижек стальных клиновых', deptId: 'dep-umts', priceMin: 145000, priceMax: 210000, qtyMin: 15, qtyMax: 40, justification: 'Замена задвижек на магистральных трубопроводах' },
  { name: 'Услуги обучения и аттестации по охране труда', deptId: 'dep-uot', priceMin: 28000, priceMax: 45000, qtyMin: 60, qtyMax: 150, justification: 'Плановое обучение персонала требованиям ОТ и ПБ' },
  { name: 'Поставка огнетушителей и средств пожаротушения', deptId: 'dep-uot', priceMin: 18000, priceMax: 32000, qtyMin: 100, qtyMax: 260, justification: 'Обновление средств пожаротушения на объектах' },
  { name: 'Капитальный ремонт резервуара РВС-2000', deptId: 'dep-uks', priceMin: 12500000, priceMax: 16800000, qtyMin: 1, qtyMax: 2, justification: 'Диагностика выявила критический износ резервуара' },
  { name: 'Поставка расходных материалов для ИТ-инфраструктуры', deptId: 'dep-uit', priceMin: 8500, priceMax: 18000, qtyMin: 150, qtyMax: 400, justification: 'Обеспечение непрерывной работы оргтехники' },
  { name: 'Услуги клининга производственных и офисных помещений', deptId: 'dep-upk', priceMin: 320000, priceMax: 420000, qtyMin: 12, qtyMax: 12, justification: 'Поддержание санитарных норм на объектах' },
  { name: 'Аренда специальной техники для строительных работ', deptId: 'dep-uks', priceMin: 680000, priceMax: 950000, qtyMin: 3, qtyMax: 9, justification: 'Нехватка собственной спецтехники на объекте' },
  { name: 'Поставка антикоррозийных покрытий для трубопроводов', deptId: 'dep-umts', priceMin: 52000, priceMax: 84000, qtyMin: 35, qtyMax: 90, justification: 'Защита трубопроводов от коррозии по регламенту' },
]

const YEARS: number[] = [
  ...Array(12).fill(2026),
  ...Array(6).fill(2025),
  ...Array(5).fill(2024),
  ...Array(4).fill(2023),
  ...Array(3).fill(2022),
]

const PRIORITIES: Priority[] = ['Низкий', 'Средний', 'Высокий', 'Критический']

function codeFor(prefix: string, year: number, seq: number): string {
  return `${prefix}-${year}-${String(seq).padStart(3, '0')}`
}

export const auditLog: AuditEntry[] = []
let auditSeq = 1
function pushAudit(entry: Omit<AuditEntry, 'id'>) {
  auditLog.push({ id: `AL-${String(auditSeq++).padStart(4, '0')}`, ...entry })
}

// ---------- Needs ----------
export const needs: Need[] = TEMPLATES.map((t, i) => {
  const year = YEARS[i]
  const cls = suggestClassification(t.name)
  const quantity = randInt(t.qtyMin, t.qtyMax)
  const price = randInt(t.priceMin, t.priceMax)
  const month = randInt(1, 12)
  const seq = i + 1
  const createdAt = new Date(year - 1, 9, randInt(1, 28)).toISOString()

  let status: NeedStatus
  if (year <= 2024) status = 'Согласовано'
  else if (i === 11) status = 'Отклонено'
  else if (i >= 6 && i <= 10) status = 'На согласовании'
  else if (i >= 3 && i <= 5) status = 'Черновик'
  else status = 'Согласовано'

  const need: Need = {
    id: `need-${seq}`,
    code: codeFor('ПТР', year, seq),
    name: t.name,
    description: `${t.name}. Требуется для обеспечения деятельности подразделения в ${year} году.`,
    category: cls.category,
    subcategory: cls.subcategory,
    classifierCode: cls.classifierCode,
    procurementType: cls.procurementType,
    quantity,
    unit: cls.unit,
    price,
    currency: 'KZT',
    amount: quantity * price,
    plannedMonth: month,
    year,
    departmentId: t.deptId,
    responsibleUserId: userInDept(t.deptId),
    justification: t.justification,
    priority: PRIORITIES[randInt(0, 3)],
    comment: '',
    status,
    createdAt,
    inGpz: false,
  }
  pushAudit({
    date: createdAt, userName: users.find((u) => u.id === need.responsibleUserId)!.name,
    action: 'Создана потребность', entityType: 'need', entityId: need.id, entityLabel: need.name,
    oldValue: '—', newValue: need.status,
  })
  if (status === 'Согласовано') {
    pushAudit({
      date: new Date(new Date(createdAt).getTime() + 3 * 86400000).toISOString(),
      userName: users.find((u) => u.id === 'u-exec')!.name,
      action: 'Потребность согласована', entityType: 'need', entityId: need.id, entityLabel: need.name,
      oldValue: 'На согласовании', newValue: 'Согласовано',
    })
  }
  return need
})

// ---------- Price sources (market analysis) ----------
const SUPPLIERS = ['ТОО «СнабКомплект»', 'ТОО «ПромТехРесурс»', 'ТОО «КазСтройМаркет»', 'ТОО «ИндустрияСнаб»', 'ТОО «ТехноПоставка KZ»', 'ИП «Азия Трейд»']
const SOURCES = ['Коммерческое предложение', 'Прайс-лист поставщика', 'Электронная торговая площадка', 'Тендерная документация', 'Запрос ценовых предложений']

export const priceSources: PriceSource[] = []
let priceSeq = 1
const needsWithAnalysis = needs.filter((n) => n.status !== 'Отклонено').slice(0, 12)
for (const need of needsWithAnalysis) {
  const sourcesCount = randInt(3, 4)
  for (let j = 0; j < sourcesCount; j++) {
    const variance = 0.85 + rng() * 0.3
    priceSources.push({
      id: `ps-${priceSeq++}`,
      needId: need.id,
      supplier: pick(SUPPLIERS),
      source: pick(SOURCES),
      date: new Date(new Date(need.createdAt).getTime() + (j + 1) * 5 * 86400000).toISOString(),
      price: Math.round(need.price * variance),
      currency: 'KZT',
      terms: pick(['Предоплата 30%', 'Оплата по факту поставки', 'Отсрочка 15 дней', 'Полная предоплата']),
      document: `КП_${need.code}_${j + 1}.pdf`,
      comment: '',
    })
  }
  pushAudit({
    date: new Date(new Date(need.createdAt).getTime() + 6 * 86400000).toISOString(),
    userName: users.find((u) => u.id === 'u-market')!.name,
    action: 'Создан анализ рынка', entityType: 'need', entityId: need.id, entityLabel: need.name,
    oldValue: '—', newValue: `${sourcesCount} источника(ов)`,
  })
}

// ---------- GPZ items ----------
export const gpzItems: GpzItem[] = []
let gpzSeq = 1
const approvedNeeds = needs.filter((n) => n.status === 'Согласовано' && n.id !== 'need-2')
for (const need of approvedNeeds) {
  need.inGpz = true
  const item: GpzItem = {
    id: `gpz-${gpzSeq}`,
    code: codeFor('ГПЗ', need.year, gpzSeq),
    needId: need.id,
    name: need.name,
    category: need.category,
    quantity: need.quantity,
    price: need.price,
    amount: need.amount,
    month: need.plannedMonth,
    quarter: quarterOfMonth(need.plannedMonth),
    year: need.year,
    departmentId: need.departmentId,
    responsibleUserId: need.responsibleUserId,
    status: need.year <= 2025 ? 'Завершено' : (gpzSeq % 4 === 0 ? 'В исполнении' : 'Утверждено'),
  }
  gpzItems.push(item)
  pushAudit({
    date: new Date(new Date(need.createdAt).getTime() + 10 * 86400000).toISOString(),
    userName: users.find((u) => u.id === 'u-exec')!.name,
    action: 'Позиция включена в ГПЗ', entityType: 'gpzItem', entityId: item.id, entityLabel: item.name,
    oldValue: '—', newValue: item.status,
  })
  gpzSeq++
}

// ---------- Adjustments ----------
export const adjustments: Adjustment[] = []
let adjSeq = 1
const adjustableItems = gpzItems.filter((g) => g.year >= 2025).slice(0, 10)
for (const item of adjustableItems) {
  const field: 'quantity' | 'price' = adjSeq % 2 === 0 ? 'price' : 'quantity'
  const oldQty = item.quantity
  const oldPrice = item.price
  const oldAmount = item.amount
  let newQty = oldQty
  let newPrice = oldPrice
  const changeFactor = 1 + (randInt(10, 40) / 100)
  if (field === 'quantity') newQty = Math.round(oldQty * changeFactor)
  else newPrice = Math.round(oldPrice * changeFactor)
  const newAmount = newQty * newPrice

  const status = adjSeq <= 8 ? 'Утверждена' : 'На рассмотрении'
  const date = new Date(2026, randInt(0, 6), randInt(1, 28)).toISOString()

  adjustments.push({
    id: `adj-${adjSeq}`,
    number: `КОР-${String(adjSeq).padStart(3, '0')}/${item.year}`,
    date,
    gpzItemId: item.id,
    field,
    fieldLabel: field === 'quantity' ? 'Количество' : 'Цена за единицу',
    oldValue: field === 'quantity' ? String(oldQty) : String(oldPrice),
    newValue: field === 'quantity' ? String(newQty) : String(newPrice),
    oldAmount,
    newAmount,
    reason: pick(['Изменение объёма потребности', 'Уточнение рыночной цены', 'Изменение технических требований', 'Корректировка сроков поставки', 'Изменение курса валюты']),
    justification: 'Служебная записка с обоснованием изменения объёма/стоимости позиции.',
    initiatorUserId: item.responsibleUserId,
    departmentId: item.departmentId,
    approverUserId: 'u-exec',
    status,
  })

  if (status === 'Утверждена') {
    item.quantity = newQty
    item.price = newPrice
    item.amount = newAmount
  }

  pushAudit({
    date, userName: users.find((u) => u.id === item.responsibleUserId)!.name,
    action: `Корректировка: ${field === 'quantity' ? 'количество' : 'цена'}`,
    entityType: 'gpzItem', entityId: item.id, entityLabel: item.name,
    oldValue: field === 'quantity' ? String(oldQty) : String(oldPrice),
    newValue: field === 'quantity' ? String(newQty) : String(newPrice),
  })
  adjSeq++
}

// ---------- Execution ----------
export const executions: Execution[] = []
let execSeq = 1
for (const item of gpzItems) {
  let actualRatio: number
  let status: Execution['status']
  const isPast = item.year <= 2025
  if (isPast) {
    actualRatio = 0.94 + rng() * 0.08
    status = 'Завершено'
  } else if (item.status === 'В исполнении') {
    actualRatio = 0.2 + rng() * 0.5
    status = actualRatio > 0.6 ? 'Частично исполнено' : 'В процессе'
  } else if (execSeq % 9 === 0) {
    actualRatio = 0.3
    status = 'Просрочено'
  } else {
    actualRatio = 0
    status = 'Не начато'
  }
  const actual = Math.round(item.amount * Math.min(actualRatio, 1))
  const deadlineMonth = Math.min(item.month + 1, 12)
  executions.push({
    id: `exec-${execSeq}`,
    gpzItemId: item.id,
    plan: item.amount,
    actual,
    plannedDeadline: new Date(item.year, deadlineMonth - 1, 25).toISOString(),
    actualCompletionDate: status === 'Завершено' ? new Date(item.year, deadlineMonth - 1, 20).toISOString() : null,
    status,
    updatedAt: new Date(item.year, Math.min(deadlineMonth, 11), 15).toISOString(),
  })
  execSeq++
}

// ---------- Documents ----------
export const documents: DocumentFile[] = []
let docSeq = 1
for (const need of needs.slice(0, 15)) {
  documents.push({
    id: `doc-${docSeq++}`,
    relatedType: 'need',
    relatedId: need.id,
    fileName: `Обоснование_${need.code}.pdf`,
    fileType: 'PDF',
    size: `${randInt(120, 980)} КБ`,
    uploadedAt: need.createdAt,
    uploadedBy: users.find((u) => u.id === need.responsibleUserId)!.name,
  })
}
for (const ps of priceSources.slice(0, 20)) {
  documents.push({
    id: `doc-${docSeq++}`,
    relatedType: 'priceSource',
    relatedId: ps.id,
    fileName: ps.document,
    fileType: 'PDF',
    size: `${randInt(80, 500)} КБ`,
    uploadedAt: ps.date,
    uploadedBy: users.find((u) => u.id === 'u-market')!.name,
  })
}

// ---------- Comments ----------
export const comments: Comment[] = []
let commentSeq = 1
for (const need of needs.slice(0, 5)) {
  comments.push({
    id: `cm-${commentSeq++}`,
    needId: need.id,
    userName: users.find((u) => u.id === need.responsibleUserId)!.name,
    text: 'Прошу ускорить согласование, срок поставки ограничен планом производства.',
    createdAt: need.createdAt,
  })
  comments.push({
    id: `cm-${commentSeq++}`,
    needId: need.id,
    userName: users.find((u) => u.id === 'u-exec')!.name,
    text: 'Принято к рассмотрению, направлено на анализ рынка.',
    createdAt: new Date(new Date(need.createdAt).getTime() + 2 * 86400000).toISOString(),
  })
}

// ---------- Notifications ----------
const pendingNeed = needs.find((n) => n.status === 'На согласовании')
const needWithoutAnalysis = needs.find((n) => !priceSources.some((p) => p.needId === n.id) && n.status !== 'Отклонено')
const overdueExec = executions.find((e) => e.status === 'Просрочено')
const overdueItem = overdueExec ? gpzItems.find((g) => g.id === overdueExec.gpzItemId) : undefined

export const notifications: Notification[] = [
  { id: 'ntf-1', message: pendingNeed ? `Потребность ${pendingNeed.code} ожидает согласования.` : 'Есть потребности, ожидающие согласования.', type: 'warning', relatedType: 'need', relatedId: pendingNeed?.id, read: false, createdAt: new Date(2026, 6, 20).toISOString() },
  { id: 'ntf-2', message: needWithoutAnalysis ? `Позиция ${needWithoutAnalysis.code} не имеет анализа рынка.` : 'Есть позиции без анализа рынка.', type: 'danger', relatedType: 'need', relatedId: needWithoutAnalysis?.id, read: false, createdAt: new Date(2026, 6, 21).toISOString() },
  { id: 'ntf-3', message: overdueItem ? `Срок исполнения позиции ${overdueItem.code} истекает через 5 дней.` : 'Есть позиции с истекающим сроком исполнения.', type: 'warning', relatedType: 'gpzItem', relatedId: overdueItem?.id, read: false, createdAt: new Date(2026, 6, 22).toISOString() },
  { id: 'ntf-4', message: 'Создана новая корректировка по позиции ГПЗ.', type: 'info', relatedType: 'adjustment', relatedId: adjustments[0]?.id, read: true, createdAt: new Date(2026, 6, 18).toISOString() },
  { id: 'ntf-5', message: 'ГПЗ на 2026 год готов к согласованию.', type: 'success', relatedType: 'gpzItem', read: true, createdAt: new Date(2026, 6, 15).toISOString() },
  { id: 'ntf-6', message: 'Импорт из Excel завершён: 472 из 500 строк успешно загружены.', type: 'info', read: true, createdAt: new Date(2026, 6, 10).toISOString() },
]

auditLog.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
