import { useState, useRef, useEffect } from 'react'
import { X, Plus, Trash2, GripVertical } from 'lucide-react'
import { useKanban } from '../../hooks/useKanban'
import { generateId, COLUMN_ACCENT_COLORS } from '../../utils/kanban.utils'

interface ColumnModalProps {
  mode: 'create' | 'edit'
  columnId?: string
  onClose: () => void
}

export function ColumnModal({ mode, columnId, onClose }: ColumnModalProps) {
  const { state, dispatch } = useKanban()

  const existingCol = columnId ? state.columns[columnId] : null

  const [title, setTitle] = useState(existingCol?.title ?? '')
  const [criteria, setCriteria] = useState<string[]>(existingCol?.criteria ?? [])
  const [newCriterion, setNewCriterion] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const newCriterionRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const addCriterion = () => {
    const trimmed = newCriterion.trim()
    if (!trimmed) return
    setCriteria((prev) => [...prev, trimmed])
    setNewCriterion('')
    newCriterionRef.current?.focus()
  }

  const removeCriterion = (idx: number) => {
    setCriteria((prev) => prev.filter((_, i) => i !== idx))
  }

  const updateCriterion = (idx: number, value: string) => {
    setCriteria((prev) => prev.map((c, i) => (i === idx ? value : c)))
  }

  const handleDragStart = (idx: number) => setDragIndex(idx)
  const handleDragEnter = (idx: number) => setDragOverIndex(idx)
  const handleDragEnd = () => {
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      setCriteria((prev) => {
        const next = [...prev]
        const [removed] = next.splice(dragIndex, 1)
        next.splice(dragOverIndex, 0, removed)
        return next
      })
    }
    setDragIndex(null)
    setDragOverIndex(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return

    if (mode === 'create') {
      const totalCols = state.columnOrder.length
      const accentColor = COLUMN_ACCENT_COLORS[totalCols % COLUMN_ACCENT_COLORS.length]
      dispatch({
        type: 'ADD_COLUMN',
        payload: {
          id: generateId('col'),
          title: cleanTitle,
          accentColor,
          cardIds: [],
          criteria: criteria.filter(Boolean),
        },
      })
    } else if (columnId) {
      dispatch({
        type: 'UPDATE_COLUMN',
        payload: { columnId, criteria: criteria.filter(Boolean) },
      })
    }
    onClose()
  }

  const isEdit = mode === 'edit'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-md rounded-2xl flex flex-col max-h-[85vh]"
        style={{
          background: 'rgba(10,10,20,0.97)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <h2 className="text-[14px] font-semibold text-slate-200">
            {isEdit ? `Edit criteria — ${existingCol?.title}` : 'New column'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5
              transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

            {/* Column name — only in create mode */}
            {!isEdit && (
              <div>
                <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest block mb-2">
                  Column name
                </label>
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Testing, Blocked, QA…"
                  required
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-200
                    placeholder-slate-700 outline-none transition-colors"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'rgba(124,58,237,0.5)')}
                  onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                />
              </div>
            )}

            {/* Criteria */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                  Criteria to advance
                </label>
                {criteria.length > 0 && (
                  <span className="text-[10px] text-slate-700">{criteria.length} item{criteria.length !== 1 ? 's' : ''}</span>
                )}
              </div>

              <p className="text-[11px] text-slate-700 leading-relaxed -mt-1">
                Cards must meet all criteria before moving to the next column.
                Drag <GripVertical size={10} className="inline" /> to reorder.
              </p>

              {/* Existing criteria */}
              <div className="flex flex-col gap-1.5">
                {criteria.map((c, idx) => (
                  <div
                    key={idx}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragEnter={() => handleDragEnter(idx)}
                    onDragEnd={handleDragEnd}
                    onDragOver={(e) => e.preventDefault()}
                    className="flex items-center gap-2 group rounded-xl px-2 py-1.5 transition-colors"
                    style={{
                      background: dragOverIndex === idx && dragIndex !== idx
                        ? 'rgba(124,58,237,0.1)'
                        : 'rgba(255,255,255,0.03)',
                      border: dragOverIndex === idx && dragIndex !== idx
                        ? '1px solid rgba(124,58,237,0.3)'
                        : '1px solid rgba(255,255,255,0.05)',
                      opacity: dragIndex === idx ? 0.4 : 1,
                    }}
                  >
                    <GripVertical
                      size={13}
                      className="text-slate-700 flex-shrink-0 cursor-grab active:cursor-grabbing"
                    />
                    <input
                      type="text"
                      value={c}
                      onChange={(e) => updateCriterion(idx, e.target.value)}
                      className="flex-1 text-sm text-slate-300 bg-transparent outline-none"
                      placeholder="Criterion…"
                    />
                    <button
                      type="button"
                      onClick={() => removeCriterion(idx)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-700
                        hover:text-red-400 transition-all cursor-pointer flex-shrink-0"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}

                {criteria.length === 0 && (
                  <p className="text-[11px] text-slate-700 italic py-2 text-center">
                    No criteria yet — cards will move freely between columns.
                  </p>
                )}
              </div>

              {/* Add criterion input */}
              <div
                className="flex items-center gap-2 rounded-xl px-3 py-2"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px dashed rgba(255,255,255,0.08)',
                }}
              >
                <input
                  ref={newCriterionRef}
                  type="text"
                  value={newCriterion}
                  onChange={(e) => setNewCriterion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCriterion() } }}
                  placeholder="Add a criterion…"
                  className="flex-1 text-sm text-slate-400 placeholder-slate-700 bg-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={addCriterion}
                  disabled={!newCriterion.trim()}
                  className="p-1 rounded-lg text-slate-600 hover:text-violet-400 hover:bg-violet-500/10
                    transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            className="flex-shrink-0 px-6 py-4 flex gap-2"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:text-slate-300
                transition-colors cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isEdit && !title.trim()}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white
                transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(79,70,229,0.9))',
                boxShadow: '0 0 20px rgba(124,58,237,0.25)',
              }}
            >
              {isEdit ? 'Save criteria' : 'Create column'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
