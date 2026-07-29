import type { Priority, LabelColor, ChecklistItem } from '../types/kanban.types'

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function formatDueDate(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  const diff = date.getTime() - now.getTime()
  const days = Math.round(diff / (1000 * 60 * 60 * 24))

  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  if (days <= 7) return `${days}d left`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function isOverdue(dateStr: string): boolean {
  const date = new Date(dateStr)
  date.setHours(0, 0, 0, 0)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return date < now
}

export function isDueSoon(dateStr: string): boolean {
  const date = new Date(dateStr)
  date.setHours(0, 0, 0, 0)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const diff = date.getTime() - now.getTime()
  return diff >= 0 && diff <= 3 * 24 * 60 * 60 * 1000
}

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; textClass: string; dotClass: string }
> = {
  urgent: { label: 'Urgent', textClass: 'text-red-400', dotClass: 'bg-red-400' },
  high: { label: 'High', textClass: 'text-orange-400', dotClass: 'bg-orange-400' },
  medium: { label: 'Medium', textClass: 'text-yellow-400', dotClass: 'bg-yellow-400' },
  low: { label: 'Low', textClass: 'text-green-400', dotClass: 'bg-green-400' },
}

export const LABEL_COLOR_CONFIG: Record<LabelColor, { bg: string; text: string }> = {
  purple: { bg: 'bg-purple-500/15', text: 'text-purple-300' },
  blue: { bg: 'bg-blue-500/15', text: 'text-blue-300' },
  green: { bg: 'bg-green-500/15', text: 'text-green-300' },
  yellow: { bg: 'bg-yellow-500/15', text: 'text-yellow-300' },
  red: { bg: 'bg-red-500/15', text: 'text-red-300' },
  pink: { bg: 'bg-pink-500/15', text: 'text-pink-300' },
  cyan: { bg: 'bg-cyan-500/15', text: 'text-cyan-300' },
}

export const COLUMN_ACCENT_COLORS = [
  '#7c3aed',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#64748b',
  '#ec4899',
  '#8b5cf6',
]

// Default checklist texts by column position (0-indexed)
export const COLUMN_CHECKLIST_TEXTS: Record<number, string[]> = {
  0: [
    'Requirements clearly defined',
    'Assigned to a team member',
    'Resources / materials gathered',
  ],
  1: [
    'Work / implementation complete',
    'Self-reviewed — no obvious errors',
    'Notes or documentation added',
  ],
  2: [
    'Peer review or feedback received',
    'All feedback addressed',
    'Final version ready to submit',
  ],
}

export const DONE_CHECKLIST_TEXTS = [
  'Submitted or handed in',
  'Confirmed as complete',
]

export function buildDefaultChecklist(colIndex: number, totalCols: number): ChecklistItem[] {
  const texts = colIndex >= totalCols - 1
    ? DONE_CHECKLIST_TEXTS
    : (COLUMN_CHECKLIST_TEXTS[colIndex] ?? [])
  return texts.map((text) => ({ id: generateId('cl'), text, checked: false }))
}
