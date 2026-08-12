import type { GpzItem, Execution, Department, Need, Adjustment } from '../types'
import { MONTHS } from '../types'

export interface BudgetSummary {
  plan: number
  actual: number
  remaining: number
  percent: number
  lineItems: number
}

export function budgetSummary(items: GpzItem[], executions: Execution[]): BudgetSummary {
  const plan = items.reduce((s, i) => s + i.amount, 0)
  const ids = new Set(items.map((i) => i.id))
  const actual = executions.filter((e) => ids.has(e.gpzItemId)).reduce((s, e) => s + e.actual, 0)
  return { plan, actual, remaining: Math.max(0, plan - actual), percent: plan ? Math.round((actual / plan) * 1000) / 10 : 0, lineItems: items.length }
}

export function monthlySeries(items: GpzItem[], executions: Execution[]) {
  const byMonth = MONTHS.map((label, idx) => {
    const monthItems = items.filter((i) => i.month === idx + 1)
    const ids = new Set(monthItems.map((i) => i.id))
    const plan = monthItems.reduce((s, i) => s + i.amount, 0)
    const actual = executions.filter((e) => ids.has(e.gpzItemId)).reduce((s, e) => s + e.actual, 0)
    return { month: label.slice(0, 3), plan, actual }
  })
  return byMonth
}

export function divisionSeries(items: GpzItem[], executions: Execution[], departments: Department[]) {
  return departments.map((d) => {
    const deptItems = items.filter((i) => i.departmentId === d.id)
    const ids = new Set(deptItems.map((i) => i.id))
    const plan = deptItems.reduce((s, i) => s + i.amount, 0)
    const actual = executions.filter((e) => ids.has(e.gpzItemId)).reduce((s, e) => s + e.actual, 0)
    return { code: d.code, name: d.name, plan, actual, lineItems: deptItems.length }
  })
}

export function categoryDistribution(items: GpzItem[]) {
  const map = new Map<string, number>()
  for (const i of items) map.set(i.category, (map.get(i.category) ?? 0) + i.amount)
  return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
}

export function pendingApprovalCount(needs: Need[]) {
  return needs.filter((n) => n.status === 'На согласовании').length
}

export function overdueCount(items: GpzItem[], executions: Execution[]) {
  const ids = new Set(items.map((i) => i.id))
  return executions.filter((e) => ids.has(e.gpzItemId) && e.status === 'Просрочено').length
}

export function adjustmentsCount(adjustments: Adjustment[], year: number) {
  return adjustments.filter((a) => new Date(a.date).getFullYear() === year).length
}
