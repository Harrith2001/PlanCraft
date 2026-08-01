import { useState } from 'react'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { Plus, MoreHorizontal, Trash2, ListChecks } from 'lucide-react'
import type { Column, Priority } from '../../types/kanban.types'
import { KanbanCard } from '../KanbanCard'
import { AddCardModal } from '../AddCardModal'
import { ColumnModal } from '../ColumnModal'
import { useKanban } from '../../hooks/useKanban'

interface BoardColumnProps {
  column: Column
  filterPriority: Priority | 'all'
  searchQuery: string
  onCardClick: (cardId: string, rect: DOMRect) => void
  rejectedCardId: string | null
  isBlockedTarget: boolean
}

export function BoardColumn({ column, filterPriority, searchQuery, onCardClick, rejectedCardId, isBlockedTarget }: BoardColumnProps) {
  const { state, dispatch } = useKanban()
  const [showAddCard, setShowAddCard] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [showCriteriaModal, setShowCriteriaModal] = useState(false)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  const isFiltered = (cardId: string): boolean => {
    const card = state.cards[cardId]
    if (!card) return true
    if (filterPriority !== 'all' && card.priority !== filterPriority) return true
    if (searchQuery && !card.title.toLowerCase().includes(searchQuery.toLowerCase())) return true
    return false
  }

  const visibleCount = column.cardIds.filter((id) => !isFiltered(id)).length

  const handleDeleteColumn = () => {
    if (window.confirm(`Delete "${column.title}" and all its cards?`)) {
      dispatch({ type: 'DELETE_COLUMN', payload: column.id })
    }
    setShowMenu(false)
  }

  return (
    <div className="column-enter flex flex-col flex-1 min-w-[240px] h-full">
      {/* Column header */}
      <div className="flex-shrink-0 mb-3 px-1">
        {/* Accent bar */}
        <div
          className="h-[2px] w-full rounded-full mb-3"
          style={{
            background: `linear-gradient(90deg, ${column.accentColor} 0%, ${column.accentColor}44 60%, transparent 100%)`,
            boxShadow: `0 0 12px ${column.accentColor}55`,
          }}
        />
        <div className="flex items-center gap-2">
          <h2 className="text-[12px] font-semibold text-slate-400 flex-1 select-none tracking-widest uppercase">
            {column.title}
          </h2>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full select-none tabular-nums"
            style={{
              backgroundColor: `${column.accentColor}18`,
              color: column.accentColor,
              border: `1px solid ${column.accentColor}30`,
            }}
          >
            {visibleCount}
          </span>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg text-slate-700 hover:text-slate-400 hover:bg-white/5
                transition-colors cursor-pointer focus-visible:outline-none
                focus-visible:ring-1 focus-visible:ring-white/20"
              aria-label={`${column.title} options`}
              aria-expanded={showMenu}
            >
              <MoreHorizontal size={13} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div
                  className="absolute right-0 top-8 z-20 rounded-xl shadow-2xl py-1 min-w-[148px]"
                  style={{
                    background: 'rgba(12,12,22,0.96)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.07)',
                  }}
                >
                  <button
                    onClick={() => { setShowCriteriaModal(true); setShowMenu(false) }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs text-slate-400
                      hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <ListChecks size={12} />
                    Edit criteria
                  </button>
                  <button
                    onClick={handleDeleteColumn}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400
                      hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} />
                    Delete column
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Cards area */}
      <div
        ref={setNodeRef}
        className={`flex-1 min-h-0 flex flex-col gap-2.5 rounded-2xl p-1.5 overflow-y-auto
          transition-all duration-200
          ${isBlockedTarget
            ? 'ring-1 ring-inset ring-red-500/30 bg-red-500/[0.04]'
            : isOver
              ? 'ring-1 ring-inset'
              : ''
          }`}
        style={isOver && !isBlockedTarget ? { backgroundColor: `${column.accentColor}0c` } : {}}
      >
        <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
          {column.cardIds.map((id) => {
            const card = state.cards[id]
            if (!card) return null
            const filtered = isFiltered(id)
            return (
              <div
                key={id}
                className={`transition-opacity duration-200 ${filtered ? 'opacity-[0.15] pointer-events-none' : 'opacity-100'}`}
              >
                <KanbanCard card={card} onCardClick={onCardClick} isRejected={rejectedCardId === card.id} />
              </div>
            )
          })}
        </SortableContext>

        {column.cardIds.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-12">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: `${column.accentColor}12`,
                border: `1px dashed ${column.accentColor}40`,
              }}
            />
            <p className="text-[11px] text-slate-700 select-none tracking-wide">Drop cards here</p>
          </div>
        )}
      </div>

      {/* Add card button */}
      <button
        onClick={() => setShowAddCard(true)}
        className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium
          text-slate-700 hover:text-slate-300
          transition-all duration-200 cursor-pointer group flex-shrink-0
          focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20"
        style={{
          border: '1px dashed rgba(255,255,255,0.07)',
          background: 'rgba(255,255,255,0.01)',
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.borderColor = `${column.accentColor}55`
          el.style.background   = `${column.accentColor}0a`
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLButtonElement
          el.style.borderColor = 'rgba(255,255,255,0.07)'
          el.style.background   = 'rgba(255,255,255,0.01)'
        }}
      >
        <Plus size={13} className="transition-colors duration-150" style={{ color: 'inherit' }} />
        Add card
      </button>

      {showAddCard && (
        <AddCardModal columnId={column.id} onClose={() => setShowAddCard(false)} />
      )}

      {showCriteriaModal && (
        <ColumnModal mode="edit" columnId={column.id} onClose={() => setShowCriteriaModal(false)} />
      )}
    </div>
  )
}
