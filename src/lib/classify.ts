import type { Need } from '../types'

export interface ClassificationSuggestion {
  category: string
  subcategory: string
  classifierCode: string
  procurementType: 'Товар' | 'Работа' | 'Услуга'
  unit: string
}

interface Rule {
  keywords: string[]
  suggestion: ClassificationSuggestion
}

const RULES: Rule[] = [
  {
    keywords: ['спецодежд', 'сиз', 'средств', 'индивидуальн', 'защит'],
    suggestion: { category: 'Спецодежда и СИЗ', subcategory: 'Спецодежда', classifierCode: 'КТРУ 14.12.30', procurementType: 'Товар', unit: 'компл' },
  },
  {
    keywords: ['труб', 'арматур', 'задвиж', 'фланец', 'запорн'],
    suggestion: { category: 'Запасные части', subcategory: 'Трубопроводная арматура', classifierCode: 'КТРУ 25.30.14', procurementType: 'Товар', unit: 'шт' },
  },
  {
    keywords: ['насос', 'двигател', 'редуктор', 'компрессор'],
    suggestion: { category: 'Оборудование', subcategory: 'Насосно-компрессорное оборудование', classifierCode: 'КТРУ 28.13.14', procurementType: 'Товар', unit: 'шт' },
  },
  {
    keywords: ['ремонт', 'реконструкц', 'строительств', 'монтаж', 'кровл'],
    suggestion: { category: 'Строительно-монтажные работы', subcategory: 'Капитальный ремонт', classifierCode: 'КТРУ 43.29.19', procurementType: 'Работа', unit: 'усл.ед' },
  },
  {
    keywords: ['охран', 'клининг', 'уборк', 'утилизац', 'обслуживан', 'аренд'],
    suggestion: { category: 'Услуги', subcategory: 'Прочие услуги', classifierCode: 'КТРУ 80.10.12', procurementType: 'Услуга', unit: 'месяц' },
  },
  {
    keywords: ['компьютер', 'ноутбук', 'сервер', 'ит ', 'принтер', 'связ', 'интернет', 'кабел'],
    suggestion: { category: 'ИТ и связь', subcategory: 'Компьютерная техника', classifierCode: 'КТРУ 26.20.11', procurementType: 'Товар', unit: 'шт' },
  },
  {
    keywords: ['гсм', 'топлив', 'реагент', 'химикат', 'масл'],
    suggestion: { category: 'Товарно-материальные ценности', subcategory: 'ГСМ и химреагенты', classifierCode: 'КТРУ 19.20.29', procurementType: 'Товар', unit: 'т' },
  },
  {
    keywords: ['проектир', 'изыскан', 'экспертиз'],
    suggestion: { category: 'Услуги', subcategory: 'Проектно-изыскательские работы', classifierCode: 'КТРУ 71.12.11', procurementType: 'Услуга', unit: 'усл.ед' },
  },
  {
    keywords: ['мебел'],
    suggestion: { category: 'Товарно-материальные ценности', subcategory: 'Офисная мебель', classifierCode: 'КТРУ 31.01.11', procurementType: 'Товар', unit: 'шт' },
  },
  {
    keywords: ['трансформатор', 'кабель', 'электрооборудован', 'щит'],
    suggestion: { category: 'Оборудование', subcategory: 'Электрооборудование', classifierCode: 'КТРУ 27.12.10', procurementType: 'Товар', unit: 'шт' },
  },
  {
    keywords: ['обучен', 'аттестац', 'подготовк'],
    suggestion: { category: 'Услуги', subcategory: 'Обучение и аттестация', classifierCode: 'КТРУ 85.59.11', procurementType: 'Услуга', unit: 'усл.ед' },
  },
  {
    keywords: ['огнетушител', 'пожарн'],
    suggestion: { category: 'Товарно-материальные ценности', subcategory: 'Средства пожаротушения', classifierCode: 'КТРУ 25.29.12', procurementType: 'Товар', unit: 'шт' },
  },
]

const DEFAULT_SUGGESTION: ClassificationSuggestion = {
  category: 'Прочее', subcategory: 'Не определено', classifierCode: 'КТРУ 00.00.00', procurementType: 'Товар', unit: 'шт',
}

export function suggestClassification(name: string): ClassificationSuggestion {
  const lower = name.toLowerCase()
  for (const rule of RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) return rule.suggestion
  }
  return DEFAULT_SUGGESTION
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-zа-я0-9 ]/gi, '').trim()
}

function tokenOverlap(a: string, b: string): number {
  const ta = new Set(normalize(a).split(/\s+/).filter((t) => t.length > 2))
  const tb = new Set(normalize(b).split(/\s+/).filter((t) => t.length > 2))
  if (ta.size === 0 || tb.size === 0) return 0
  let common = 0
  ta.forEach((t) => { if (tb.has(t)) common += 1 })
  return common / Math.min(ta.size, tb.size)
}

export interface DuplicateMatch {
  need: Need
  score: number
}

export function findPossibleDuplicates(
  candidate: Pick<Need, 'name' | 'category' | 'departmentId' | 'unit' | 'plannedMonth'>,
  existing: Need[],
  excludeId?: string,
): DuplicateMatch[] {
  const matches: DuplicateMatch[] = []
  for (const n of existing) {
    if (n.id === excludeId) continue
    const nameScore = tokenOverlap(candidate.name, n.name)
    if (nameScore < 0.45) continue
    let score = nameScore * 0.6
    if (candidate.category === n.category) score += 0.15
    if (candidate.departmentId === n.departmentId) score += 0.15
    if (candidate.unit === n.unit) score += 0.05
    if (candidate.plannedMonth === n.plannedMonth) score += 0.05
    matches.push({ need: n, score: Math.min(1, score) })
  }
  return matches.sort((a, b) => b.score - a.score).slice(0, 5)
}
