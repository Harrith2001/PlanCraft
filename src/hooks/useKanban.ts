import { useContext } from 'react'
import { KanbanContext } from '../context/KanbanContext'

export function useKanban() {
  const ctx = useContext(KanbanContext)
  if (!ctx) throw new Error('useKanban must be used within KanbanProvider')
  return ctx
}
