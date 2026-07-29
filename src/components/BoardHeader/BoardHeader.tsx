import { useState } from 'react'
import { Search, Plus, LayoutGrid } from 'lucide-react'
import type { Priority } from '../../types/kanban.types'
import { useKanban } from '../../hooks/useKanban'
import { generateId, COLUMN_ACCENT_COLORS } from '../../utils/kanban.utils'

const PRIORITY_FILTERS: Array<{ value: Priority | 'all'; label: string; dot?: string }> = [
  { value: 'all',    label: 'All' },
  { value: 'urgent', label: 'Urgent', dot: '#ef4444' },
  { value: 'high',   label: 'High',   dot: '#f97316' },
  { value: 'medium', label: 'Medium', dot: '#eab308' },
  { value: 'low',    label: 'Low',    dot: '#22c55e' },
]

interface BoardHeaderProps {
  filterPriority: Priority | 'all'
  onFilterChange: (p: Priority | 'all') => void
  searchQuery: string
  onSearchChange: (q: string) => void
}

export function BoardHeader({ filterPriority, onFilterChange, searchQuery, onSearchChange }: BoardHeaderProps) {
  const { state, dispatch } = useKanban()
  const [showAddColumn, setShowAddColumn] = useState(false)
  const [newColTitle, setNewColTitle]     = useState('')

  const totalCards   = Object.keys(state.cards).length
  const totalColumns = state.columnOrder.length
  const urgentCount  = Object.values(state.cards).filter((c) => c.priority === 'urgent').length

  const handleAddColumn = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newColTitle.trim()) return
    const color = COLUMN_ACCENT_COLORS[totalColumns % COLUMN_ACCENT_COLORS.length]
    dispatch({
      type: 'ADD_COLUMN',
      payload: { id: generateId('col'), title: newColTitle.trim(), accentColor: color, cardIds: [] },
    })
    setNewColTitle('')
    setShowAddColumn(false)
  }

  return (
    <header
      className="flex-shrink-0 sticky top-0 z-30"
      style={{
        background: 'rgba(3,3,10,0.78)',
        backdropFilter: 'blur(28px) saturate(180%)',
        WebkitBackdropFilter: 'blur(28px) saturate(180%)',
        borderBottom: '1px solid rgba(255,255,255,0.055)',
        boxShadow: '0 1px 0 rgba(124,58,237,0.06), 0 8px 32px rgba(0,0,0,0.35)',
      }}
    >
      <div className="flex items-center gap-3 px-5 py-3 flex-wrap">

        {/* Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #4338ca 50%, #0ea5e9 100%)',
              boxShadow: '0 0 0 1px rgba(124,58,237,0.5), 0 0 20px rgba(124,58,237,0.35)',
            }}
          >
            <LayoutGrid size={14} className="text-white" />
          </div>
          <div className="flex flex-col leading-none gap-0.5">
            <span className="text-[14px] font-bold text-white tracking-tight">PlanCraft</span>
            <span className="text-[10px] text-slate-600 tracking-widest uppercase font-medium">CS Final Year</span>
          </div>
        </div>

        {/* Divider */}
        <div className="w-px h-8 flex-shrink-0" style={{ background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)' }} />

        {/* Stats */}
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <span
            className="text-[10px] font-semibold px-2.5 py-1 rounded-full tracking-wide"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {totalCards} tasks
          </span>
          <span
            className="text-[10px] font-semibold px-2.5 py-1 rounded-full tracking-wide"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {totalColumns} columns
          </span>
          {urgentCount > 0 && (
            <span
              className="text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {urgentCount} urgent
            </span>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Search */}
        <div className="relative flex-shrink-0 w-44">
          <Search size={11} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="w-full rounded-xl pl-8 pr-3 py-2 text-[11px] text-slate-200 placeholder-slate-700
              transition-colors focus:outline-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            onFocus={(e)  => (e.target.style.borderColor = 'rgba(124,58,237,0.45)')}
            onBlur={(e)   => (e.target.style.borderColor = 'rgba(255,255,255,0.07)')}
          />
        </div>

        {/* Priority filters */}
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-xl flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          role="group"
          aria-label="Filter by priority"
        >
          {PRIORITY_FILTERS.map(({ value, label, dot }) => (
            <button
              key={value}
              onClick={() => onFilterChange(value)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-[10px] font-semibold
                transition-all duration-150 cursor-pointer focus-visible:outline-none
                focus-visible:ring-1 focus-visible:ring-violet-500/50 tracking-wide"
              style={
                filterPriority === value
                  ? {
                      background: 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(79,70,229,0.9))',
                      color: '#fff',
                      boxShadow: '0 0 12px rgba(124,58,237,0.35)',
                    }
                  : { color: '#475569' }
              }
              aria-pressed={filterPriority === value}
            >
              {dot && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />}
              {label}
            </button>
          ))}
        </div>

        {/* Add Column */}
        {showAddColumn ? (
          <form onSubmit={handleAddColumn} className="flex items-center gap-2 flex-shrink-0">
            <input
              autoFocus
              type="text"
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
              placeholder="Column name"
              onKeyDown={(e) => e.key === 'Escape' && setShowAddColumn(false)}
              className="rounded-xl px-3 py-1.5 text-[11px] text-slate-200 placeholder-slate-600 w-36 focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,58,237,0.45)' }}
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-white text-[11px] font-semibold rounded-xl transition-colors cursor-pointer"
              style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(79,70,229,0.9))' }}
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddColumn(false)}
              className="px-2.5 py-1.5 text-[11px] rounded-xl transition-colors cursor-pointer text-slate-600 hover:text-slate-400"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            onClick={() => setShowAddColumn(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold
              transition-all duration-150 cursor-pointer flex-shrink-0
              focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-violet-500/50"
            style={{
              color: '#64748b',
              border: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(255,255,255,0.02)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.borderColor = 'rgba(124,58,237,0.45)'
              el.style.background  = 'rgba(124,58,237,0.08)'
              el.style.color       = '#a78bfa'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.borderColor = 'rgba(255,255,255,0.07)'
              el.style.background  = 'rgba(255,255,255,0.02)'
              el.style.color       = '#64748b'
            }}
          >
            <Plus size={12} />
            Add Column
          </button>
        )}
      </div>
    </header>
  )
}
