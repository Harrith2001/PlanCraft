import { createContext, useReducer, useEffect, useRef, type ReactNode } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import type { KanbanState, KanbanAction, Card, ChecklistItem } from '../types/kanban.types'
import { initialState } from '../data/initialData'
import { generateId, buildDefaultChecklist } from '../utils/kanban.utils'

function kanbanReducer(state: KanbanState, action: KanbanAction): KanbanState {
  switch (action.type) {
    case 'ADD_CARD': {
      const { card, columnId } = action.payload
      const column = state.columns[columnId]
      const number = state.cardCounter + 1
      const checklist = buildDefaultChecklist(column.criteria)
      const newCard: Card = { ...card, number, checklist }
      return {
        ...state,
        cardCounter: number,
        cards: { ...state.cards, [card.id]: newCard },
        columns: {
          ...state.columns,
          [columnId]: { ...column, cardIds: [...column.cardIds, card.id] },
        },
      }
    }

    case 'UPDATE_CARD': {
      const { cardId, updates } = action.payload
      return {
        ...state,
        cards: { ...state.cards, [cardId]: { ...state.cards[cardId], ...updates } },
      }
    }

    case 'DELETE_CARD': {
      const { cardId, columnId } = action.payload
      const { [cardId]: _removed, ...remainingCards } = state.cards
      return {
        ...state,
        cards: remainingCards,
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            cardIds: state.columns[columnId].cardIds.filter((id) => id !== cardId),
          },
        },
      }
    }

    case 'MOVE_CARD': {
      const { cardId, sourceColumnId, targetColumnId, targetIndex } = action.payload
      if (sourceColumnId === targetColumnId) return state

      const sourceCol = state.columns[sourceColumnId]
      const targetCol = state.columns[targetColumnId]
      const newSourceIds = sourceCol.cardIds.filter((id) => id !== cardId)
      const newTargetIds = [...targetCol.cardIds]
      const clampedIndex = Math.min(targetIndex, newTargetIds.length)
      newTargetIds.splice(clampedIndex, 0, cardId)

      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: { ...state.cards[cardId], columnId: targetColumnId },
        },
        columns: {
          ...state.columns,
          [sourceColumnId]: { ...sourceCol, cardIds: newSourceIds },
          [targetColumnId]: { ...targetCol, cardIds: newTargetIds },
        },
      }
    }

    case 'REORDER_CARD': {
      const { columnId, oldIndex, newIndex } = action.payload
      const column = state.columns[columnId]
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: { ...column, cardIds: arrayMove(column.cardIds, oldIndex, newIndex) },
        },
      }
    }

    case 'TOGGLE_CHECKLIST': {
      const { cardId, itemId } = action.payload
      const card = state.cards[cardId]
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklist: card.checklist.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        },
      }
    }

    case 'ADD_CHECKLIST_ITEM': {
      const { cardId, text } = action.payload
      const card = state.cards[cardId]
      const newItem: ChecklistItem = { id: generateId('cl'), text, checked: false }
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: { ...card, checklist: [...card.checklist, newItem] },
        },
      }
    }

    case 'REMOVE_CHECKLIST_ITEM': {
      const { cardId, itemId } = action.payload
      const card = state.cards[cardId]
      return {
        ...state,
        cards: {
          ...state.cards,
          [cardId]: {
            ...card,
            checklist: card.checklist.filter((item) => item.id !== itemId),
          },
        },
      }
    }

    case 'ADD_COLUMN': {
      const col = action.payload
      return {
        ...state,
        columns: { ...state.columns, [col.id]: col },
        columnOrder: [...state.columnOrder, col.id],
      }
    }

    case 'UPDATE_COLUMN': {
      const { columnId, criteria } = action.payload
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: { ...state.columns[columnId], criteria },
        },
      }
    }

    case 'DELETE_COLUMN': {
      const columnId = action.payload
      const column = state.columns[columnId]
      const { [columnId]: _col, ...remainingColumns } = state.columns
      const newCards = { ...state.cards }
      column.cardIds.forEach((id) => delete newCards[id])
      return {
        ...state,
        cards: newCards,
        columns: remainingColumns,
        columnOrder: state.columnOrder.filter((id) => id !== columnId),
      }
    }

    case 'LOAD_STATE':
      return action.payload

    default:
      return state
  }
}

interface KanbanContextValue {
  state: KanbanState
  dispatch: React.Dispatch<KanbanAction>
}

const API_URL = (import.meta as { env: Record<string, string> }).env.VITE_API_URL ?? 'http://localhost:3001'
const STORAGE_KEY = 'kanbanflow-state'

function loadLocalState(): KanbanState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as KanbanState
  } catch { /* ignore */ }
  return initialState
}

export const KanbanContext = createContext<KanbanContextValue | null>(null)

export function KanbanProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(kanbanReducer, undefined, loadLocalState)
  const isFirstLoad = useRef(true)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // On mount: load from json-server; fall back silently to localStorage if unavailable
  useEffect(() => {
    fetch(`${API_URL}/kanban`)
      .then((r) => r.json())
      .then((data: KanbanState) => {
        dispatch({ type: 'LOAD_STATE', payload: data })
      })
      .catch(() => { /* server not running — localStorage fallback already loaded */ })
  }, [])

  // On every state change: save to both localStorage and json-server (debounced 400 ms)
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false
      return
    }

    // Immediate localStorage save
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch { /* ignore */ }

    // Debounced API save
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      fetch(`${API_URL}/kanban`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => { /* server not running — localStorage already saved */ })
    }, 400)
  }, [state])

  return (
    <KanbanContext.Provider value={{ state, dispatch }}>{children}</KanbanContext.Provider>
  )
}
