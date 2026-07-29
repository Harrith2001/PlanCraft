# KanbanFlow

A drag-and-drop Kanban board built with React 19, TypeScript, and @dnd-kit. Showcases stateful UI with a context + reducer pattern, cross-column drag-and-drop, and a clean dark design system.

![KanbanFlow Board](https://via.placeholder.com/800x450/0d0d0f/7c3aed?text=KanbanFlow)

## Features

- **Drag & Drop** — Reorder cards within a column and move them across columns using @dnd-kit
- **Priority Filtering** — Filter cards by Urgent / High / Medium / Low with animated dim effect
- **Search** — Real-time card search across all columns
- **Add / Delete Cards** — Modal form with title, description, priority, due date, assignee, and labels
- **Add / Delete Columns** — Dynamic column management with color-coded accents
- **Due Date Indicators** — Color-coded (overdue, due soon, upcoming)
- **Assignee Avatars** — Color-coded initials per team member
- **Label Badges** — Multi-color tag system per card
- **Zero runtime errors** — Full TypeScript, clean build

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | Lucide React |
| State | React Context + useReducer |

## Folder Structure

```
src/
├── components/
│   ├── BoardColumn/      # Column with droppable area + header
│   ├── BoardHeader/      # Top nav: search, filters, add column
│   ├── KanbanCard/       # Sortable card with priority, labels, due date
│   ├── AddCardModal/     # Modal form for creating cards
│   ├── CardBadge/        # Colored label pill
│   └── PriorityBadge/   # Priority dot indicator
├── context/
│   └── KanbanContext.tsx # Global state with useReducer
├── data/
│   └── initialData.ts    # Seed data — cards, columns, assignees, labels
├── hooks/
│   └── useKanban.ts      # Context consumer hook
├── types/
│   └── kanban.types.ts   # All TypeScript interfaces
└── utils/
    └── kanban.utils.ts   # Date helpers, priority/label config maps
```

## State Architecture

State lives in a single `KanbanState` managed by `useReducer` inside `KanbanContext`:

```ts
interface KanbanState {
  cards: Record<string, Card>     // O(1) card lookup by id
  columns: Record<string, Column> // O(1) column lookup by id
  columnOrder: string[]           // ordered list of column ids
}
```

Actions: `ADD_CARD` | `UPDATE_CARD` | `DELETE_CARD` | `MOVE_CARD` | `REORDER_CARD` | `ADD_COLUMN` | `DELETE_COLUMN`

Cross-column drops are handled in `onDragOver` (live state update), same-column reorders in `onDragEnd`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
npm run build   # production build
npm run preview # preview the build
```
