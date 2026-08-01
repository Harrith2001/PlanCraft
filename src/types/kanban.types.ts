export type Priority = 'urgent' | 'high' | 'medium' | 'low'

export type LabelColor = 'purple' | 'blue' | 'green' | 'yellow' | 'red' | 'pink' | 'cyan'

export interface CardLabel {
  id: string
  name: string
  color: LabelColor
}

export interface Assignee {
  id: string
  name: string
  initials: string
  avatarColor: string
}

export interface ChecklistItem {
  id: string
  text: string
  checked: boolean
}

export interface Card {
  id: string
  number: number
  title: string
  description?: string
  priority: Priority
  labels: CardLabel[]
  dueDate?: string
  assignee?: Assignee
  columnId: string
  checklist: ChecklistItem[]
}

export interface Column {
  id: string
  title: string
  accentColor: string
  cardIds: string[]
  criteria: string[]
}

export interface KanbanState {
  cards: Record<string, Card>
  columns: Record<string, Column>
  columnOrder: string[]
  cardCounter: number
}

export type KanbanAction =
  | { type: 'ADD_CARD'; payload: { card: Omit<Card, 'number' | 'checklist'>; columnId: string } }
  | { type: 'UPDATE_CARD'; payload: { cardId: string; updates: Partial<Card> } }
  | { type: 'DELETE_CARD'; payload: { cardId: string; columnId: string } }
  | {
      type: 'MOVE_CARD'
      payload: {
        cardId: string
        sourceColumnId: string
        targetColumnId: string
        targetIndex: number
      }
    }
  | { type: 'REORDER_CARD'; payload: { columnId: string; oldIndex: number; newIndex: number } }
  | { type: 'TOGGLE_CHECKLIST'; payload: { cardId: string; itemId: string } }
  | { type: 'ADD_CHECKLIST_ITEM'; payload: { cardId: string; text: string } }
  | { type: 'REMOVE_CHECKLIST_ITEM'; payload: { cardId: string; itemId: string } }
  | { type: 'ADD_COLUMN'; payload: Column }
  | { type: 'DELETE_COLUMN'; payload: string }
  | { type: 'UPDATE_COLUMN'; payload: { columnId: string; criteria: string[] } }
  | { type: 'LOAD_STATE'; payload: KanbanState }
