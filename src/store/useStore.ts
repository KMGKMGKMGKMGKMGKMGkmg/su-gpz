import { create } from 'zustand'
import type {
  Need, PriceSource, GpzItem, Adjustment, Execution, DocumentFile,
  Notification, AuditEntry, Comment, Role, NeedStatus, ExecutionStatus,
} from '../types'
import * as mock from '../data/mock'
import { quarterOfMonth } from '../lib/format'
import { findPossibleDuplicates } from '../lib/classify'

let idCounter = 1000
function nextId(prefix: string) {
  idCounter += 1
  return `${prefix}-${idCounter}`
}

function computeExecStatus(plan: number, actual: number, deadline: string): ExecutionStatus {
  const ratio = plan > 0 ? actual / plan : 0
  const overdue = new Date(deadline).getTime() < Date.now() && ratio < 1
  if (ratio >= 1) return 'Завершено'
  if (overdue) return 'Просрочено'
  if (ratio > 0) return 'Частично исполнено'
  return 'Не начато'
}

interface StoreState {
  departments: typeof mock.departments
  users: typeof mock.users
  needs: Need[]
  priceSources: PriceSource[]
  gpzItems: GpzItem[]
  adjustments: Adjustment[]
  executions: Execution[]
  documents: DocumentFile[]
  notifications: Notification[]
  auditLog: AuditEntry[]
  comments: Comment[]

  currentUserId: string
  currentRole: Role
  searchQuery: string

  setRole: (role: Role) => void
  setSearchQuery: (q: string) => void

  currentUser: () => (typeof mock.users)[number]
  userName: (id: string) => string
  deptName: (id: string) => string

  addAudit: (entry: Omit<AuditEntry, 'id' | 'date' | 'userName'>) => void

  addNeed: (data: Omit<Need, 'id' | 'code' | 'amount' | 'createdAt' | 'status' | 'inGpz'>) => Need
  updateNeed: (id: string, patch: Partial<Need>) => void
  deleteNeed: (id: string) => void
  approveNeed: (id: string) => void
  rejectNeed: (id: string) => void
  findDuplicates: (data: { name: string; category: string; departmentId: string; unit: string; plannedMonth: number }, excludeId?: string) => ReturnType<typeof findPossibleDuplicates>
  bulkImportNeeds: (rows: Array<Omit<Need, 'id' | 'code' | 'amount' | 'createdAt' | 'status' | 'inGpz'>>) => number

  addPriceSource: (data: Omit<PriceSource, 'id'>) => void
  deletePriceSource: (id: string) => void
  applyRecommendedPrice: (needId: string, recommended: number) => void

  formGpzFromNeed: (needId: string) => void
  removeFromGpz: (gpzItemId: string) => void
  updateGpzStatus: (id: string, status: GpzItem['status']) => void

  createAdjustment: (input: {
    gpzItemId: string
    field: Adjustment['field']
    fieldLabel: string
    newValue: string
    reason: string
    justification: string
  }) => void
  approveAdjustment: (id: string) => void
  rejectAdjustment: (id: string) => void

  updateExecution: (gpzItemId: string, actual: number, actualCompletionDate: string | null) => void

  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  pushNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void

  addComment: (needId: string, text: string) => void
  addDocument: (doc: Omit<DocumentFile, 'id' | 'uploadedAt'>) => void
}

export const useStore = create<StoreState>((set, get) => ({
  departments: mock.departments,
  users: mock.users,
  needs: mock.needs,
  priceSources: mock.priceSources,
  gpzItems: mock.gpzItems,
  adjustments: mock.adjustments,
  executions: mock.executions,
  documents: mock.documents,
  notifications: mock.notifications,
  auditLog: mock.auditLog,
  comments: mock.comments,

  currentUserId: mock.CURRENT_USER_ID,
  currentRole: mock.users.find((u) => u.id === mock.CURRENT_USER_ID)!.role,
  searchQuery: '',

  setRole: (role) => set({ currentRole: role }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  currentUser: () => {
    const s = get()
    return s.users.find((u) => u.id === s.currentUserId) ?? s.users[0]
  },
  userName: (id) => get().users.find((u) => u.id === id)?.name ?? '—',
  deptName: (id) => get().departments.find((d) => d.id === id)?.name ?? '—',

  addAudit: (entry) => set((s) => ({
    auditLog: [{
      id: nextId('AL'),
      date: new Date().toISOString(),
      userName: s.currentUser().name,
      ...entry,
    }, ...s.auditLog],
  })),

  findDuplicates: (data, excludeId) => findPossibleDuplicates(data, get().needs, excludeId),

  addNeed: (data) => {
    const seq = get().needs.length + 1
    const need: Need = {
      ...data,
      id: nextId('need'),
      code: `ПТР-${data.year}-${String(seq).padStart(3, '0')}`,
      amount: data.quantity * data.price,
      status: 'Черновик',
      createdAt: new Date().toISOString(),
      inGpz: false,
    }
    set((s) => ({ needs: [need, ...s.needs] }))
    get().addAudit({ action: 'Создана потребность', entityType: 'need', entityId: need.id, entityLabel: need.name, oldValue: '—', newValue: need.status })
    get().pushNotification({ message: `Создана новая потребность ${need.code} — «${need.name}».`, type: 'info', relatedType: 'need', relatedId: need.id })
    return need
  },

  updateNeed: (id, patch) => {
    const before = get().needs.find((n) => n.id === id)
    if (!before) return
    set((s) => ({
      needs: s.needs.map((n) => {
        if (n.id !== id) return n
        const merged = { ...n, ...patch }
        merged.amount = merged.quantity * merged.price
        return merged
      }),
    }))
    const changedKeys = Object.keys(patch) as (keyof Need)[]
    for (const key of changedKeys) {
      if (key === 'comment') continue
      const oldV = String((before as any)[key])
      const newV = String((patch as any)[key])
      if (oldV !== newV) {
        get().addAudit({ action: `Изменено поле «${key}»`, entityType: 'need', entityId: id, entityLabel: before.name, oldValue: oldV, newValue: newV })
      }
    }
  },

  deleteNeed: (id) => {
    const need = get().needs.find((n) => n.id === id)
    set((s) => ({ needs: s.needs.filter((n) => n.id !== id) }))
    if (need) get().addAudit({ action: 'Удалена потребность', entityType: 'need', entityId: id, entityLabel: need.name, oldValue: need.status, newValue: '—' })
  },

  approveNeed: (id) => {
    const need = get().needs.find((n) => n.id === id)
    if (!need) return
    const oldStatus = need.status
    set((s) => ({ needs: s.needs.map((n) => (n.id === id ? { ...n, status: 'Согласовано' as NeedStatus } : n)) }))
    get().addAudit({ action: 'Потребность согласована', entityType: 'need', entityId: id, entityLabel: need.name, oldValue: oldStatus, newValue: 'Согласовано' })
    get().pushNotification({ message: `Потребность ${need.code} согласована.`, type: 'success', relatedType: 'need', relatedId: id })
  },

  rejectNeed: (id) => {
    const need = get().needs.find((n) => n.id === id)
    if (!need) return
    const oldStatus = need.status
    set((s) => ({ needs: s.needs.map((n) => (n.id === id ? { ...n, status: 'Отклонено' as NeedStatus } : n)) }))
    get().addAudit({ action: 'Потребность отклонена', entityType: 'need', entityId: id, entityLabel: need.name, oldValue: oldStatus, newValue: 'Отклонено' })
  },

  bulkImportNeeds: (rows) => {
    let count = 0
    for (const data of rows) {
      get().addNeed(data)
      count += 1
    }
    return count
  },

  addPriceSource: (data) => {
    const ps: PriceSource = { ...data, id: nextId('ps') }
    set((s) => ({ priceSources: [...s.priceSources, ps] }))
    const need = get().needs.find((n) => n.id === data.needId)
    if (need) get().addAudit({ action: 'Добавлен источник цены', entityType: 'need', entityId: need.id, entityLabel: need.name, oldValue: '—', newValue: `${ps.supplier}: ${ps.price}` })
  },

  deletePriceSource: (id) => set((s) => ({ priceSources: s.priceSources.filter((p) => p.id !== id) })),

  applyRecommendedPrice: (needId, recommended) => {
    const need = get().needs.find((n) => n.id === needId)
    if (!need) return
    const oldPrice = need.price
    get().updateNeed(needId, { price: recommended })
    get().addAudit({ action: 'Применена рекомендованная цена', entityType: 'need', entityId: needId, entityLabel: need.name, oldValue: String(oldPrice), newValue: String(recommended) })
  },

  formGpzFromNeed: (needId) => {
    const need = get().needs.find((n) => n.id === needId)
    if (!need || need.status !== 'Согласовано') return
    const seq = get().gpzItems.length + 1
    const item: GpzItem = {
      id: nextId('gpz'),
      code: `ГПЗ-${need.year}-${String(seq).padStart(3, '0')}`,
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
      status: 'Черновик',
    }
    set((s) => ({
      gpzItems: [item, ...s.gpzItems],
      needs: s.needs.map((n) => (n.id === needId ? { ...n, inGpz: true } : n)),
      executions: [...s.executions, {
        id: nextId('exec'),
        gpzItemId: item.id,
        plan: item.amount,
        actual: 0,
        plannedDeadline: new Date(item.year, Math.min(item.month, 11), 25).toISOString(),
        actualCompletionDate: null,
        status: 'Не начато',
        updatedAt: new Date().toISOString(),
      }],
    }))
    get().addAudit({ action: 'Позиция включена в ГПЗ', entityType: 'gpzItem', entityId: item.id, entityLabel: item.name, oldValue: '—', newValue: item.status })
    get().pushNotification({ message: `Позиция «${item.name}» включена в проект ГПЗ ${item.year}.`, type: 'info', relatedType: 'gpzItem', relatedId: item.id })
  },

  removeFromGpz: (gpzItemId) => {
    const item = get().gpzItems.find((g) => g.id === gpzItemId)
    if (!item) return
    set((s) => ({
      gpzItems: s.gpzItems.filter((g) => g.id !== gpzItemId),
      executions: s.executions.filter((e) => e.gpzItemId !== gpzItemId),
      needs: s.needs.map((n) => (n.id === item.needId ? { ...n, inGpz: false } : n)),
    }))
    get().addAudit({ action: 'Позиция исключена из ГПЗ', entityType: 'gpzItem', entityId: gpzItemId, entityLabel: item.name, oldValue: item.status, newValue: '—' })
  },

  updateGpzStatus: (id, status) => {
    const item = get().gpzItems.find((g) => g.id === id)
    if (!item) return
    const oldStatus = item.status
    set((s) => ({ gpzItems: s.gpzItems.map((g) => (g.id === id ? { ...g, status } : g)) }))
    get().addAudit({ action: 'Изменён статус ГПЗ', entityType: 'gpzItem', entityId: id, entityLabel: item.name, oldValue: oldStatus, newValue: status })
    if (status === 'Утверждено') {
      get().pushNotification({ message: `ГПЗ позиция ${item.code} утверждена.`, type: 'success', relatedType: 'gpzItem', relatedId: id })
    }
  },

  createAdjustment: (input) => {
    const item = get().gpzItems.find((g) => g.id === input.gpzItemId)
    if (!item) return
    const oldValue = input.field === 'quantity' ? String(item.quantity) : input.field === 'price' ? String(item.price) : input.field === 'month' ? String(item.month) : item.departmentId
    const seq = get().adjustments.length + 1
    let newAmount = item.amount
    if (input.field === 'quantity') newAmount = Number(input.newValue) * item.price
    if (input.field === 'price') newAmount = item.quantity * Number(input.newValue)

    const adj: Adjustment = {
      id: nextId('adj'),
      number: `КОР-${String(seq).padStart(3, '0')}/${item.year}`,
      date: new Date().toISOString(),
      gpzItemId: item.id,
      field: input.field,
      fieldLabel: input.fieldLabel,
      oldValue,
      newValue: input.newValue,
      oldAmount: item.amount,
      newAmount,
      reason: input.reason,
      justification: input.justification,
      initiatorUserId: get().currentUserId,
      departmentId: item.departmentId,
      approverUserId: 'u-exec',
      status: 'На рассмотрении',
    }
    set((s) => ({ adjustments: [adj, ...s.adjustments] }))
    get().addAudit({ action: 'Создана корректировка', entityType: 'gpzItem', entityId: item.id, entityLabel: item.name, oldValue, newValue: input.newValue })
    get().pushNotification({ message: `Создана новая корректировка ${adj.number} по позиции «${item.name}».`, type: 'info', relatedType: 'adjustment', relatedId: adj.id })
  },

  approveAdjustment: (id) => {
    const adj = get().adjustments.find((a) => a.id === id)
    if (!adj) return
    set((s) => ({ adjustments: s.adjustments.map((a) => (a.id === id ? { ...a, status: 'Утверждена' } : a)) }))
    set((s) => ({
      gpzItems: s.gpzItems.map((g) => {
        if (g.id !== adj.gpzItemId) return g
        const updated = { ...g }
        if (adj.field === 'quantity') updated.quantity = Number(adj.newValue)
        if (adj.field === 'price') updated.price = Number(adj.newValue)
        if (adj.field === 'month') { updated.month = Number(adj.newValue); updated.quarter = quarterOfMonth(updated.month) }
        updated.amount = updated.quantity * updated.price
        return updated
      }),
      executions: s.executions.map((e) => (e.gpzItemId === adj.gpzItemId ? { ...e, plan: adj.newAmount } : e)),
    }))
    const item = get().gpzItems.find((g) => g.id === adj.gpzItemId)
    get().addAudit({ action: 'Корректировка утверждена', entityType: 'gpzItem', entityId: adj.gpzItemId, entityLabel: item?.name ?? '', oldValue: adj.oldValue, newValue: adj.newValue })
  },

  rejectAdjustment: (id) => {
    const adj = get().adjustments.find((a) => a.id === id)
    if (!adj) return
    set((s) => ({ adjustments: s.adjustments.map((a) => (a.id === id ? { ...a, status: 'Отклонена' } : a)) }))
    const item = get().gpzItems.find((g) => g.id === adj.gpzItemId)
    get().addAudit({ action: 'Корректировка отклонена', entityType: 'gpzItem', entityId: adj.gpzItemId, entityLabel: item?.name ?? '', oldValue: adj.status, newValue: 'Отклонена' })
  },

  updateExecution: (gpzItemId, actual, actualCompletionDate) => {
    const exec = get().executions.find((e) => e.gpzItemId === gpzItemId)
    const item = get().gpzItems.find((g) => g.id === gpzItemId)
    if (!exec || !item) return
    const oldActual = exec.actual
    const status = computeExecStatus(exec.plan, actual, exec.plannedDeadline)
    set((s) => ({
      executions: s.executions.map((e) => (e.gpzItemId === gpzItemId ? { ...e, actual, status, actualCompletionDate, updatedAt: new Date().toISOString() } : e)),
      gpzItems: s.gpzItems.map((g) => (g.id === gpzItemId ? { ...g, status: status === 'Завершено' ? 'Завершено' : status === 'Не начато' ? g.status : 'В исполнении' } : g)),
    }))
    get().addAudit({ action: 'Обновлено исполнение', entityType: 'gpzItem', entityId: gpzItemId, entityLabel: item.name, oldValue: String(oldActual), newValue: String(actual) })
  },

  markNotificationRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  markAllNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  pushNotification: (n) => set((s) => ({ notifications: [{ id: nextId('ntf'), createdAt: new Date().toISOString(), read: false, ...n }, ...s.notifications] })),

  addComment: (needId, text) => {
    const comment: Comment = { id: nextId('cm'), needId, userName: get().currentUser().name, text, createdAt: new Date().toISOString() }
    set((s) => ({ comments: [...s.comments, comment] }))
  },

  addDocument: (doc) => set((s) => ({ documents: [...s.documents, { ...doc, id: nextId('doc'), uploadedAt: new Date().toISOString() }] })),
}))
