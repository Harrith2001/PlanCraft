import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { X, ChevronRight, Check, Plus, Trash2, Calendar, ArrowRight, ArrowLeft } from 'lucide-react'
import { useKanban } from '../../hooks/useKanban'
import { CardBadge } from '../CardBadge'
import { PRIORITY_CONFIG, formatDueDate, isOverdue, buildDefaultChecklist } from '../../utils/kanban.utils'

const DRAWER_W = 420
const OPEN_DURATION = 620
const CLOSE_DURATION = 380
const OPEN_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)'
const CLOSE_EASING = 'cubic-bezier(0.7, 0, 0.84, 0)'

interface CardDetailDrawerProps {
  cardId: string | null
  originRect?: DOMRect | null
  onClose: () => void
}

export function CardDetailDrawer({ cardId, originRect, onClose }: CardDetailDrawerProps) {
  const { state, dispatch } = useKanban()
  const [newItemText, setNewItemText] = useState('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState('')
  const [isEditingDesc, setIsEditingDesc] = useState(false)
  const [descValue, setDescValue] = useState('')

  const drawerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)

  const handleClose = () => {
    const drawer = drawerRef.current
    const content = contentRef.current
    const backdrop = backdropRef.current
    if (!drawer) { onClose(); return }

    const W = window.innerWidth
    const H = window.innerHeight

    let toTransform = 'translateX(100%)'
    let toRadius = '0px'

    if (originRect) {
      const drawerCX = W - DRAWER_W / 2
      const drawerCY = H / 2
      const cardCX = originRect.left + originRect.width / 2
      const cardCY = originRect.top + originRect.height / 2
      const tx = cardCX - drawerCX
      const ty = cardCY - drawerCY
      const sx = originRect.width / DRAWER_W
      const sy = originRect.height / H
      toTransform = `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`
      toRadius = '16px'
    }

    if (content) {
      content.animate(
        [{ opacity: '1' }, { opacity: '0' }],
        { duration: 180, easing: 'ease-in', fill: 'forwards' },
      )
    }

    if (backdrop) {
      backdrop.animate(
        [{ opacity: '1' }, { opacity: '0' }],
        { duration: CLOSE_DURATION, easing: CLOSE_EASING, fill: 'forwards' },
      )
    }

    const anim = drawer.animate(
      [
        { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '0px' },
        { transform: toTransform, borderRadius: toRadius },
      ],
      { duration: CLOSE_DURATION, easing: CLOSE_EASING, fill: 'forwards' },
    )

    anim.onfinish = () => onClose()
  }

  // Origin-expansion animation: drawer grows from card rect → full drawer size
  useLayoutEffect(() => {
    if (!cardId || !drawerRef.current || !contentRef.current) return

    const drawer = drawerRef.current
    const content = contentRef.current
    const W = window.innerWidth
    const H = window.innerHeight

    let fromTransform = 'translateX(100%)'
    let fromRadius = '0px'

    if (originRect) {
      const drawerCX = W - DRAWER_W / 2
      const drawerCY = H / 2
      const cardCX = originRect.left + originRect.width / 2
      const cardCY = originRect.top + originRect.height / 2
      const tx = cardCX - drawerCX
      const ty = cardCY - drawerCY
      const sx = originRect.width / DRAWER_W
      const sy = originRect.height / H
      fromTransform = `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`
      fromRadius = '16px'
    }

    drawer.animate(
      [
        { transform: fromTransform, borderRadius: fromRadius },
        { transform: 'translate(0px,0px) scale(1,1)', borderRadius: '0px' },
      ],
      { duration: OPEN_DURATION, easing: OPEN_EASING, fill: 'forwards' },
    )

    content.animate(
      [{ opacity: '0' }, { opacity: '0', offset: 0.3 }, { opacity: '1' }],
      { duration: OPEN_DURATION, easing: 'ease-out', fill: 'forwards' },
    )

    if (backdropRef.current) {
      backdropRef.current.animate(
        [{ opacity: '0' }, { opacity: '1' }],
        { duration: 280, easing: 'ease-out', fill: 'forwards' },
      )
    }
  }, [cardId])

  useEffect(() => {
    if (card) {
      setTitleValue(card.title)
      setDescValue(card.description ?? '')
    }
    setIsEditingTitle(false)
    setIsEditingDesc(false)
    setNewItemText('')
  }, [cardId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const card = cardId ? state.cards[cardId] : null
  if (!card) return null

  const colIndex = state.columnOrder.indexOf(card.columnId)
  const nextColId = state.columnOrder[colIndex + 1]
  const prevColId = state.columnOrder[colIndex - 1]
  const nextCol = nextColId ? state.columns[nextColId] : null
  const prevCol = prevColId ? state.columns[prevColId] : null
  const cardNumber = `KF-${card.number.toString().padStart(3, '0')}`

  const totalItems = card.checklist.length
  const doneItems = card.checklist.filter((i) => i.checked).length
  const progress = totalItems > 0 ? (doneItems / totalItems) * 100 : 0
  const allDone = totalItems === 0 || doneItems === totalItems
  // Backward: allowed when no checklist, or at least one item is unchecked
  const canMovePrev = totalItems === 0 || doneItems < totalItems
  const priorityConfig = PRIORITY_CONFIG[card.priority]
  const currentCol = state.columns[card.columnId]

  const handleToggle = (itemId: string) => {
    dispatch({ type: 'TOGGLE_CHECKLIST', payload: { cardId: card.id, itemId } })
  }
  const handleAddItem = () => {
    if (!newItemText.trim()) return
    dispatch({ type: 'ADD_CHECKLIST_ITEM', payload: { cardId: card.id, text: newItemText.trim() } })
    setNewItemText('')
  }
  const handleRemoveItem = (itemId: string) => {
    dispatch({ type: 'REMOVE_CHECKLIST_ITEM', payload: { cardId: card.id, itemId } })
  }
  const commitMove = (targetColId: string) => {
    const targetCol = state.columns[targetColId]
    dispatch({
      type: 'MOVE_CARD',
      payload: {
        cardId: card.id,
        sourceColumnId: card.columnId,
        targetColumnId: targetColId,
        targetIndex: targetCol.cardIds.length,
      },
    })
    const newColIndex = state.columnOrder.indexOf(targetColId)
    const newChecklist = buildDefaultChecklist(newColIndex, state.columnOrder.length)
    dispatch({ type: 'UPDATE_CARD', payload: { cardId: card.id, updates: { checklist: newChecklist } } })
    onClose()
  }
  const handleMoveToNext = () => { if (nextColId && allDone) commitMove(nextColId) }
  const handleMoveToPrev = () => { if (prevColId && canMovePrev) commitMove(prevColId) }
  const handleSaveTitle = () => {
    const trimmed = titleValue.trim()
    if (trimmed && trimmed !== card.title) {
      dispatch({ type: 'UPDATE_CARD', payload: { cardId: card.id, updates: { title: trimmed } } })
    } else {
      setTitleValue(card.title)
    }
    setIsEditingTitle(false)
  }
  const handleSaveDesc = () => {
    const trimmed = descValue.trim() || undefined
    if (trimmed !== card.description) {
      dispatch({ type: 'UPDATE_CARD', payload: { cardId: card.id, updates: { description: trimmed } } })
    }
    setIsEditingDesc(false)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
        style={{ opacity: 0 }}
        onClick={handleClose}
      />

      {/* Drawer shell — animated from card origin */}
      <div
        ref={drawerRef}
        className="fixed right-0 top-0 bottom-0 z-50 w-[420px] overflow-hidden"
        style={{
          background: 'rgba(11, 11, 19, 0.97)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '-24px 0 80px rgba(0,0,0,0.7)',
        }}
      >
        {/* Inner content — fades in after shape is expanded */}
        <div
          ref={contentRef}
          className="flex flex-col h-full"
          style={{ opacity: 0 }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 flex-shrink-0"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] text-slate-600 tracking-wide">{cardNumber}</span>
              <span className={`flex items-center gap-1.5 text-[11px] font-semibold ${priorityConfig.textClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${priorityConfig.dotClass}`} />
                {priorityConfig.label}
              </span>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5
                transition-colors cursor-pointer"
              aria-label="Close detail"
            >
              <X size={15} />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5 min-h-0">
            {/* Title */}
            <div>
              {isEditingTitle ? (
                <input
                  autoFocus
                  type="text"
                  value={titleValue}
                  onChange={(e) => setTitleValue(e.target.value)}
                  onBlur={handleSaveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveTitle()
                    if (e.key === 'Escape') { setTitleValue(card.title); setIsEditingTitle(false) }
                  }}
                  className="w-full text-[17px] font-bold text-slate-100 leading-snug
                    bg-transparent border-b outline-none py-0.5"
                  style={{ borderColor: 'rgba(124,58,237,0.5)' }}
                />
              ) : (
                <h2
                  onClick={() => setIsEditingTitle(true)}
                  className="text-[17px] font-bold text-slate-100 leading-snug cursor-text
                    hover:text-white transition-colors"
                  title="Click to edit"
                >
                  {card.title}
                </h2>
              )}
            </div>

            {/* Column breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600 flex-wrap">
              {prevCol && <span>{prevCol.title}</span>}
              {prevCol && <ChevronRight size={12} />}
              <span className="text-slate-400 font-medium">{currentCol?.title}</span>
              {nextCol && <ChevronRight size={12} />}
              {nextCol && <span>{nextCol.title}</span>}
            </div>

            {/* Labels */}
            {card.labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {card.labels.map((label) => (
                  <CardBadge key={label.id} label={label} />
                ))}
              </div>
            )}

            {/* Due date + assignee */}
            {(card.dueDate || card.assignee) && (
              <div className="flex items-center gap-4 flex-wrap">
                {card.dueDate && (
                  <div
                    className={`flex items-center gap-1.5 text-xs ${
                      isOverdue(card.dueDate) ? 'text-red-400' : 'text-slate-500'
                    }`}
                  >
                    <Calendar size={12} />
                    {formatDueDate(card.dueDate)}
                  </div>
                )}
                {card.assignee && (
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-1 ring-black/30 flex-shrink-0"
                      style={{ backgroundColor: card.assignee.avatarColor }}
                      aria-label={card.assignee.name}
                    >
                      {card.assignee.initials}
                    </div>
                    <span className="text-xs text-slate-500">{card.assignee.name}</span>
                  </div>
                )}
              </div>
            )}

            {/* Divider */}
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

            {/* Description */}
            <div>
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2.5">
                Description
              </p>
              {isEditingDesc ? (
                <textarea
                  autoFocus
                  value={descValue}
                  onChange={(e) => setDescValue(e.target.value)}
                  onBlur={handleSaveDesc}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') { setDescValue(card.description ?? ''); setIsEditingDesc(false) }
                  }}
                  rows={3}
                  placeholder="Add a description..."
                  className="w-full text-sm text-slate-300 leading-relaxed
                    rounded-xl px-3 py-2.5 outline-none resize-none"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(124,58,237,0.4)',
                  }}
                />
              ) : (
                <p
                  onClick={() => setIsEditingDesc(true)}
                  className={`text-sm leading-relaxed cursor-text rounded-xl px-3 py-2.5
                    hover:bg-white/[0.02] transition-colors
                    ${card.description ? 'text-slate-400' : 'text-slate-700 italic'}`}
                >
                  {card.description ?? 'Click to add description…'}
                </p>
              )}
            </div>

            {/* Divider */}
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

            {/* Checklist */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                  Criteria to advance
                </p>
                {totalItems > 0 && (
                  <span className={`text-[11px] font-semibold ${allDone ? 'text-emerald-400' : 'text-slate-600'}`}>
                    {doneItems}/{totalItems}
                  </span>
                )}
              </div>

              {totalItems > 0 && (
                <div
                  className="h-[3px] rounded-full mb-4 overflow-hidden"
                  style={{ background: 'rgba(255,255,255,0.07)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progress}%`,
                      background: allDone
                        ? 'linear-gradient(90deg, #10b981, #34d399)'
                        : 'linear-gradient(90deg, #7c3aed, #818cf8)',
                    }}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                {card.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 group py-1.5 rounded-lg px-1.5
                      hover:bg-white/[0.025] transition-colors"
                  >
                    <button
                      onClick={() => handleToggle(item.id)}
                      className={`w-4 h-4 rounded-[4px] flex items-center justify-center flex-shrink-0
                        border transition-all duration-150 cursor-pointer
                        ${item.checked
                          ? 'border-violet-500 bg-violet-600'
                          : 'border-slate-700 bg-transparent hover:border-slate-500'
                        }`}
                      aria-label={item.checked ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {item.checked && <Check size={10} className="text-white" strokeWidth={3} />}
                    </button>
                    <span
                      className={`text-sm flex-1 transition-colors leading-snug ${
                        item.checked ? 'text-slate-600 line-through' : 'text-slate-300'
                      }`}
                    >
                      {item.text}
                    </span>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-700
                        hover:text-red-400 transition-all cursor-pointer flex-shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}

                {card.checklist.length === 0 && (
                  <p className="text-xs text-slate-700 italic px-1.5 py-2">
                    No criteria yet — add items below to track progress.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 mt-3">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddItem() }}
                  placeholder="Add a criterion…"
                  className="flex-1 text-sm text-slate-300 placeholder-slate-700 bg-transparent
                    border-b outline-none py-1.5 transition-colors"
                  style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                  onFocus={(e) => { e.target.style.borderColor = 'rgba(124,58,237,0.4)' }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.07)' }}
                />
                <button
                  onClick={handleAddItem}
                  disabled={!newItemText.trim()}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-violet-400 hover:bg-violet-500/10
                    transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0"
                  aria-label="Add item"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            className="flex-shrink-0 px-6 py-4 flex flex-col gap-2.5"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            {/* Hint text */}
            {totalItems > 0 && (
              <p className="text-[11px] text-slate-700 text-center">
                {!allDone
                  ? `${doneItems}/${totalItems} done — check all to advance${prevCol ? ', uncheck to send back' : ''}`
                  : prevCol
                    ? 'All criteria met — uncheck one to send back for rework'
                    : null}
              </p>
            )}

            <div className="flex gap-2">
              {/* Previous column button */}
              {prevCol && (
                <button
                  onClick={handleMoveToPrev}
                  disabled={!canMovePrev}
                  title={!canMovePrev ? 'Uncheck at least one criterion to move back' : `Move back to ${prevCol.title}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl
                    text-sm font-medium transition-all duration-200 cursor-pointer
                    disabled:cursor-not-allowed flex-shrink-0"
                  style={
                    canMovePrev
                      ? {
                          background: 'rgba(255,255,255,0.05)',
                          color: '#94a3b8',
                          border: '1px solid rgba(255,255,255,0.1)',
                        }
                      : {
                          background: 'rgba(255,255,255,0.02)',
                          color: '#334155',
                          border: '1px dashed rgba(255,255,255,0.05)',
                        }
                  }
                >
                  <ArrowLeft size={13} />
                  {prevCol.title}
                </button>
              )}

              {/* Next button or complete badge */}
              {nextCol ? (
                <button
                  onClick={handleMoveToNext}
                  disabled={!allDone}
                  title={!allDone ? 'Complete all criteria to advance' : `Move to ${nextCol.title}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                    text-sm font-semibold transition-all duration-200 cursor-pointer
                    disabled:cursor-not-allowed"
                  style={
                    allDone
                      ? {
                          background: `linear-gradient(135deg, ${nextCol.accentColor}dd 0%, ${nextCol.accentColor}99 100%)`,
                          color: '#fff',
                          boxShadow: `0 0 24px ${nextCol.accentColor}30, inset 0 1px 0 rgba(255,255,255,0.12)`,
                        }
                      : {
                          background: 'rgba(255,255,255,0.04)',
                          color: '#475569',
                          border: '1px dashed rgba(255,255,255,0.08)',
                        }
                  }
                >
                  {nextCol.title}
                  <ArrowRight size={14} />
                </button>
              ) : (
                <div
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium"
                  style={{
                    background: 'rgba(16,185,129,0.07)',
                    border: '1px solid rgba(16,185,129,0.15)',
                    color: '#34d399',
                  }}
                >
                  <Check size={14} />
                  Task complete
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
