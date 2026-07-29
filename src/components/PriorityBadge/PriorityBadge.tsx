import type { Priority } from '../../types/kanban.types'
import { PRIORITY_CONFIG } from '../../utils/kanban.utils'

interface PriorityBadgeProps {
  priority: Priority
  showLabel?: boolean
}

export function PriorityBadge({ priority, showLabel = false }: PriorityBadgeProps) {
  const { label, textClass, dotClass } = PRIORITY_CONFIG[priority]
  return (
    <span className={`inline-flex items-center gap-1.5 ${textClass}`}>
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dotClass}`} />
      {showLabel && <span className="text-xs font-medium">{label}</span>}
    </span>
  )
}
