import { useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, Trash2 } from 'lucide-react'
import type { Card } from '../../types/kanban.types'
import { CardBadge } from '../CardBadge'
import { PriorityBadge } from '../PriorityBadge'
import { formatDueDate, isOverdue, isDueSoon } from '../../utils/kanban.utils'
import { useKanban } from '../../hooks/useKanban'

interface KanbanCardProps {
  card: Card
  isDragOverlay?: boolean
  onCardClick?: (cardId: string, rect: DOMRect) => void
  isRejected?: boolean
}

const PRIORITY_BORDER: Record<string, string> = {
  urgent: 'rgba(239,68,68,0.4)',
  high:   'rgba(249,115,22,0.28)',
  medium: 'rgba(255,255,255,0.07)',
  low:    'rgba(255,255,255,0.06)',
}

const PRIORITY_GLOW: Record<string, string> = {
  urgent: '0 0 0 1px rgba(239,68,68,0.22), 0 6px 36px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
  high:   '0 0 0 1px rgba(249,115,22,0.14), 0 6px 36px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
  medium: '0 4px 24px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
  low:    '0 4px 24px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
}

const PRIORITY_HOVER_SHADOW: Record<string, string> = {
  urgent: '0 0 0 1px rgba(239,68,68,0.32), 0 12px 48px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
  high:   '0 0 0 1px rgba(249,115,22,0.2),  0 12px 48px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
  medium: '0 12px 48px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
  low:    '0 12px 48px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
}

export function KanbanCard({ card, isDragOverlay = false, onCardClick, isRejected = false }: KanbanCardProps) {
  const { dispatch } = useKanban()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id })
  const cardRef = useRef<HTMLDivElement>(null)

  const style = { transform: CSS.Transform.toString(transform), transition }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    dispatch({ type: 'DELETE_CARD', payload: { cardId: card.id, columnId: card.columnId } })
  }

  const dueDateClass = card.dueDate
    ? isOverdue(card.dueDate)
      ? 'text-red-400'
      : isDueSoon(card.dueDate)
        ? 'text-amber-400'
        : 'text-slate-600'
    : ''

  const cardNumber = `KF-${card.number.toString().padStart(3, '0')}`
  const totalItems = card.checklist.length
  const doneItems  = card.checklist.filter((i) => i.checked).length
  const progress   = totalItems > 0 ? (doneItems / totalItems) * 100 : 0
  const allDone    = totalItems > 0 && doneItems === totalItems

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card-enter ${card.priority === 'urgent' && !isDragOverlay ? 'card-urgent' : ''} ${isRejected ? 'card-rejected' : ''}`}
      onClick={() => {
        if (!isDragging && onCardClick && cardRef.current) {
          onCardClick(card.id, cardRef.current.getBoundingClientRect())
        }
      }}
    >
      <div
        ref={cardRef}
        className={`group relative rounded-2xl p-4 cursor-pointer
          transition-all duration-250
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40
          ${isDragging ? 'opacity-20 scale-[0.98]' : 'opacity-100'}
          ${isDragOverlay ? 'rotate-[1.5deg] scale-[1.04] cursor-grabbing' : ''}
          ${isRejected ? 'card-rejected-ring' : ''}
        `}
        style={{
          background: 'linear-gradient(160deg, rgba(14,14,26,0.82) 0%, rgba(8,8,18,0.78) 100%)',
          backdropFilter: 'blur(16px) saturate(160%)',
          WebkitBackdropFilter: 'blur(16px) saturate(160%)',
          border: `1px solid ${isDragOverlay ? 'rgba(124,58,237,0.55)' : PRIORITY_BORDER[card.priority]}`,
          boxShadow: isDragOverlay
            ? '0 24px 64px rgba(0,0,0,0.85), 0 0 0 1px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.08)'
            : PRIORITY_GLOW[card.priority],
        }}
        onMouseEnter={(e) => {
          if (!isDragging && !isDragOverlay) {
            (e.currentTarget as HTMLDivElement).style.boxShadow = PRIORITY_HOVER_SHADOW[card.priority]
            ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
          }
        }}
        onMouseLeave={(e) => {
          if (!isDragging && !isDragOverlay) {
            (e.currentTarget as HTMLDivElement).style.boxShadow = PRIORITY_GLOW[card.priority]
            ;(e.currentTarget as HTMLDivElement).style.transform = ''
          }
        }}
        {...attributes}
        {...listeners}
      >
        {/* Card number */}
        <span className="absolute top-3.5 right-4 font-mono text-[9px] text-slate-800 select-none group-hover:opacity-0 transition-opacity duration-150 tracking-widest">
          {cardNumber}
        </span>

        {/* Delete button */}
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleDelete}
          className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-150
            p-1.5 rounded-lg text-slate-700 hover:text-red-400 hover:bg-red-500/10
            cursor-pointer focus-visible:opacity-100"
          aria-label="Delete card"
          tabIndex={-1}
        >
          <Trash2 size={11} />
        </button>

        {/* Priority + title */}
        <div className="flex items-start gap-2.5 pr-7">
          <div className="mt-[3px] flex-shrink-0">
            <PriorityBadge priority={card.priority} />
          </div>
          <h3 className="text-[13px] font-semibold text-slate-100 leading-snug tracking-[-0.015em]">
            {card.title}
          </h3>
        </div>

        {/* Description */}
        {card.description && (
          <p className="mt-2 ml-[18px] text-[11px] text-slate-600 leading-relaxed line-clamp-2">
            {card.description}
          </p>
        )}

        {/* Labels */}
        {card.labels.length > 0 && (
          <div className="mt-2.5 ml-[18px] flex flex-wrap gap-1.5">
            {card.labels.map((label) => (
              <CardBadge key={label.id} label={label} />
            ))}
          </div>
        )}

        {/* Checklist progress */}
        {totalItems > 0 && (
          <div className="mt-3 ml-[18px]">
            <div className="flex items-center gap-2">
              <div
                className="flex-1 h-[2px] rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    background: allDone
                      ? 'linear-gradient(90deg, #10b981, #34d399)'
                      : 'linear-gradient(90deg, #7c3aed88, #818cf866)',
                  }}
                />
              </div>
              <span className={`text-[9px] font-mono flex-shrink-0 tabular-nums ${allDone ? 'text-emerald-500' : 'text-slate-800'}`}>
                {doneItems}/{totalItems}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        {(card.dueDate || card.assignee) && (
          <div className="mt-3 ml-[18px] flex items-center justify-between">
            {card.dueDate ? (
              <span className={`flex items-center gap-1 text-[11px] font-medium ${dueDateClass}`}>
                <Calendar size={10} />
                {formatDueDate(card.dueDate)}
              </span>
            ) : (
              <span />
            )}
            {card.assignee && (
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0 ring-1 ring-black/40"
                style={{ backgroundColor: card.assignee.avatarColor }}
                title={card.assignee.name}
                aria-label={`Assigned to ${card.assignee.name}`}
              >
                {card.assignee.initials}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
