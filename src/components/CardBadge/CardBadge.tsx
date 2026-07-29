import type { CardLabel } from '../../types/kanban.types'
import { LABEL_COLOR_CONFIG } from '../../utils/kanban.utils'

interface CardBadgeProps {
  label: CardLabel
}

export function CardBadge({ label }: CardBadgeProps) {
  const { bg, text } = LABEL_COLOR_CONFIG[label.color]
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${bg} ${text}`}
    >
      {label.name}
    </span>
  )
}
