import { useState, useRef, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { KanbanProvider } from './context/KanbanContext'
import { useKanban } from './hooks/useKanban'
import { BoardHeader } from './components/BoardHeader'
import { BoardColumn } from './components/BoardColumn'
import { KanbanCard } from './components/KanbanCard'
import { CardDetailDrawer } from './components/CardDetailDrawer'
import { buildDefaultChecklist } from './utils/kanban.utils'
import type { Priority, KanbanState } from './types/kanban.types'

function findColumnOfCard(state: KanbanState, cardId: string): string | undefined {
  return state.columnOrder.find((colId) => state.columns[colId]?.cardIds.includes(cardId))
}

// Forward: all checklist items must be checked.
// Backward: at least one must be unchecked (something is still incomplete).
// No checklist = always allowed.
function canMove(state: KanbanState, cardId: string, originColId: string, targetColId: string): boolean {
  const originIdx = state.columnOrder.indexOf(originColId)
  const targetIdx = state.columnOrder.indexOf(targetColId)
  const card = state.cards[cardId]
  if (!card || card.checklist.length === 0) return true
  const allChecked = card.checklist.every((item) => item.checked)
  return targetIdx > originIdx ? allChecked : !allChecked
}

function Board() {
  const { state, dispatch } = useKanban()
  const stateRef = useRef(state)
  stateRef.current = state

  const [activeCardId, setActiveCardId] = useState<string | null>(null)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [selectedCardOrigin, setSelectedCardOrigin] = useState<DOMRect | null>(null)
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [rejectedCardId, setRejectedCardId] = useState<string | null>(null)
  const [blockedColId, setBlockedColId] = useState<string | null>(null)

  const wasDraggedRef = useRef(false)
  // Column where the drag started — used as the semantic "source" for canMove checks
  const dragStartColIdRef = useRef<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragStart({ active }: DragStartEvent) {
    const s = stateRef.current
    const activeId = active.id as string
    dragStartColIdRef.current = findColumnOfCard(s, activeId) ?? null
    wasDraggedRef.current = true
    setActiveCardId(activeId)
    setRejectedCardId(null)
    setBlockedColId(null)
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) {
      setBlockedColId(null)
      return
    }
    const s = stateRef.current
    const activeId = active.id as string
    const overId = over.id as string

    // originColId: where drag started (semantic source for canMove)
    // currentColId: where card actually is now in state (real source for MOVE_CARD dispatch)
    const originColId = dragStartColIdRef.current
    const currentColId = findColumnOfCard(s, activeId)
    const targetColId = s.columns[overId] ? overId : findColumnOfCard(s, overId)

    if (!originColId || !currentColId || !targetColId) {
      setBlockedColId(null)
      return
    }

    // No column change needed
    if (currentColId === targetColId) {
      setBlockedColId(null)
      return
    }

    // Check move validity always using ORIGIN column (not current position)
    if (targetColId !== originColId && !canMove(s, activeId, originColId, targetColId)) {
      setBlockedColId(targetColId)
      // If card drifted to a non-origin column during drag, snap it back
      if (currentColId !== originColId) {
        const originCol = s.columns[originColId]
        dispatch({
          type: 'MOVE_CARD',
          payload: {
            cardId: activeId,
            sourceColumnId: currentColId,
            targetColumnId: originColId,
            targetIndex: originCol.cardIds.length,
          },
        })
      }
      return
    }

    setBlockedColId(null)

    const targetCol = s.columns[targetColId]
    const overIndex = targetCol.cardIds.indexOf(overId)
    const targetIndex = overIndex >= 0 ? overIndex : targetCol.cardIds.length

    dispatch({
      type: 'MOVE_CARD',
      payload: {
        cardId: activeId,
        sourceColumnId: currentColId,
        targetColumnId: targetColId,
        targetIndex,
      },
    })
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveCardId(null)
    requestAnimationFrame(() => {
      wasDraggedRef.current = false
    })

    const wasBlocked = blockedColId !== null && over !== null
    setBlockedColId(null)
    const originColId = dragStartColIdRef.current
    dragStartColIdRef.current = null

    if (wasBlocked) {
      const activeId = active.id as string
      setTimeout(() => {
        setRejectedCardId(activeId)
        setTimeout(() => setRejectedCardId(null), 750)
      }, 190)
      return
    }

    if (!over) return

    const s = stateRef.current
    const activeId = active.id as string
    const overId = over.id as string
    const finalColId = findColumnOfCard(s, activeId)

    if (!finalColId) return

    // Committed cross-column move: rebuild checklist to new column's criteria
    if (originColId && finalColId !== originColId) {
      const colIndex = s.columnOrder.indexOf(finalColId)
      const newChecklist = buildDefaultChecklist(colIndex, s.columnOrder.length)
      dispatch({ type: 'UPDATE_CARD', payload: { cardId: activeId, updates: { checklist: newChecklist } } })
    }

    // Same-column reorder
    if (active.id === over.id) return

    const col = s.columns[finalColId]
    const oldIndex = col.cardIds.indexOf(activeId)
    const newIndex = col.cardIds.indexOf(overId)

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      dispatch({ type: 'REORDER_CARD', payload: { columnId: finalColId, oldIndex, newIndex } })
    }
  }

  const openCard = useCallback((cardId: string, rect: DOMRect) => {
    if (wasDraggedRef.current) return
    setSelectedCardOrigin(rect)
    setSelectedCardId(cardId)
  }, [])

  const activeCard = activeCardId ? state.cards[activeCardId] : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen flex flex-col overflow-hidden">
        <BoardHeader
          filterPriority={filterPriority}
          onFilterChange={setFilterPriority}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex gap-4 h-full px-5 py-5 min-w-full">
            {state.columnOrder.map((colId) => (
              <BoardColumn
                key={colId}
                column={state.columns[colId]}
                filterPriority={filterPriority}
                searchQuery={searchQuery}
                onCardClick={openCard}
                rejectedCardId={rejectedCardId}
                isBlockedTarget={blockedColId === colId}
              />
            ))}
          </div>
        </main>
      </div>

      <DragOverlay
        dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}
      >
        {activeCard && <KanbanCard card={activeCard} isDragOverlay />}
      </DragOverlay>

      <CardDetailDrawer
        cardId={selectedCardId}
        originRect={selectedCardOrigin}
        onClose={() => setSelectedCardId(null)}
      />
    </DndContext>
  )
}

export default function App() {
  return (
    <KanbanProvider>
      <Board />
    </KanbanProvider>
  )
}
