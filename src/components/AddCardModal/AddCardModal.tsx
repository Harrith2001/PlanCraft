import { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import type { Priority } from '../../types/kanban.types'
import { useKanban } from '../../hooks/useKanban'
import { generateId } from '../../utils/kanban.utils'
import { PRESET_LABELS, ASSIGNEES } from '../../data/initialData'
import { CardBadge } from '../CardBadge'

interface AddCardModalProps {
  columnId: string
  onClose: () => void
}

export function AddCardModal({ columnId, onClose }: AddCardModalProps) {
  const { dispatch } = useKanban()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([])
  const [dueDate, setDueDate] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const labels = PRESET_LABELS.filter((l) => selectedLabelIds.includes(l.id))
    const assignee = ASSIGNEES.find((a) => a.id === assigneeId)

    dispatch({
      type: 'ADD_CARD',
      payload: {
        columnId,
        card: {
          id: generateId('card'),
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          labels,
          dueDate: dueDate || undefined,
          assignee,
          columnId,
        },
      },
    })
    onClose()
  }

  const toggleLabel = (labelId: string) => {
    setSelectedLabelIds((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId],
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add new card"
        className="w-full max-w-md bg-[#16161a] border border-[#2a2a35] rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#222228]">
          <h2 className="text-sm font-semibold text-slate-200">New Card</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5
              transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1
              focus-visible:ring-[#7c3aed]/50"
            aria-label="Close modal"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="card-title" className="block text-xs font-medium text-slate-400 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="card-title"
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full bg-[#1a1a1f] border border-[#2a2a35] rounded-xl px-3.5 py-2.5
                text-sm text-slate-200 placeholder-slate-600
                focus:outline-none focus:border-[#7c3aed]/60 focus:ring-1 focus:ring-[#7c3aed]/20
                transition-colors"
            />
          </div>

          <div>
            <label htmlFor="card-desc" className="block text-xs font-medium text-slate-400 mb-1.5">
              Description
            </label>
            <textarea
              id="card-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more context..."
              rows={2}
              className="w-full bg-[#1a1a1f] border border-[#2a2a35] rounded-xl px-3.5 py-2.5
                text-sm text-slate-200 placeholder-slate-600 resize-none
                focus:outline-none focus:border-[#7c3aed]/60 focus:ring-1 focus:ring-[#7c3aed]/20
                transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="card-priority" className="block text-xs font-medium text-slate-400 mb-1.5">
                Priority
              </label>
              <select
                id="card-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-[#1a1a1f] border border-[#2a2a35] rounded-xl px-3 py-2.5
                  text-sm text-slate-200 cursor-pointer
                  focus:outline-none focus:border-[#7c3aed]/60 focus:ring-1 focus:ring-[#7c3aed]/20
                  transition-colors"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label htmlFor="card-due" className="block text-xs font-medium text-slate-400 mb-1.5">
                Due Date
              </label>
              <input
                id="card-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[#1a1a1f] border border-[#2a2a35] rounded-xl px-3 py-2.5
                  text-sm text-slate-200 cursor-pointer [color-scheme:dark]
                  focus:outline-none focus:border-[#7c3aed]/60 focus:ring-1 focus:ring-[#7c3aed]/20
                  transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="card-assignee" className="block text-xs font-medium text-slate-400 mb-1.5">
              Assignee
            </label>
            <select
              id="card-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full bg-[#1a1a1f] border border-[#2a2a35] rounded-xl px-3 py-2.5
                text-sm text-slate-200 cursor-pointer
                focus:outline-none focus:border-[#7c3aed]/60 focus:ring-1 focus:ring-[#7c3aed]/20
                transition-colors"
            >
              <option value="">Unassigned</option>
              {ASSIGNEES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">Labels</p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_LABELS.map((label) => {
                const selected = selectedLabelIds.includes(label.id)
                return (
                  <button
                    key={label.id}
                    type="button"
                    onClick={() => toggleLabel(label.id)}
                    className={`transition-all cursor-pointer rounded-full focus-visible:outline-none
                      focus-visible:ring-1 focus-visible:ring-white/30
                      ${selected ? 'ring-2 ring-white/20 scale-105' : 'opacity-40 hover:opacity-70'}
                    `}
                    aria-pressed={selected}
                    aria-label={`Toggle ${label.name} label`}
                  >
                    <CardBadge label={label} />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400
                bg-white/5 hover:bg-white/8 border border-[#2a2a35] hover:border-[#3a3a4a]
                transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1
                focus-visible:ring-white/20"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white
                bg-[#7c3aed] hover:bg-[#6d28d9]
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-colors cursor-pointer focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-[#7c3aed]/50"
            >
              Create Card
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
