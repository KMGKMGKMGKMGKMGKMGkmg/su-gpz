import type { Role } from '../types'

export type PermAction =
  | 'need.create' | 'need.edit' | 'need.delete' | 'need.approve' | 'need.import'
  | 'price.edit'
  | 'gpz.form' | 'gpz.approve'
  | 'adjustment.create' | 'adjustment.approve'
  | 'execution.update'
  | 'export'
  | 'settings.edit'

const MATRIX: Record<Role, PermAction[]> = {
  Administrator: [
    'need.create', 'need.edit', 'need.delete', 'need.approve', 'need.import',
    'price.edit', 'gpz.form', 'gpz.approve', 'adjustment.create', 'adjustment.approve',
    'execution.update', 'export', 'settings.edit',
  ],
  Executive: ['need.approve', 'gpz.approve', 'adjustment.approve', 'export'],
  ResponsibleEmployee: [
    'need.create', 'need.edit', 'need.delete', 'need.import',
    'gpz.form', 'adjustment.create', 'execution.update', 'export',
  ],
  MarketAnalyst: ['price.edit', 'export'],
  Analyst: ['export'],
  Observer: [],
}

export function can(role: Role, action: PermAction): boolean {
  return MATRIX[role]?.includes(action) ?? false
}

export function isReadOnly(role: Role): boolean {
  return role === 'Observer' || role === 'Analyst'
}
