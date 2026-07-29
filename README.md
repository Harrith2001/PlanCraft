# PlanCraft

A cinematic drag-and-drop Kanban board built with React 19, TypeScript, and @dnd-kit. Features checklist-gated column transitions, backend persistence, and a dark cinematic UI with aurora gradients.

![PlanCraft Board](https://via.placeholder.com/800x450/03030a/7c3aed?text=PlanCraft)

## Live Demo

[harrith2001.github.io/PlanCraft](https://harrith2001.github.io/PlanCraft)

## Features

- **Drag & Drop** — Reorder cards within columns and move them across columns using @dnd-kit
- **Gated Column Moves** — Cards can only move forward when all checklist criteria are met; backward when at least one is unchecked
- **Backend Persistence** — json-server REST API stores state; localStorage as fallback
- **Priority Filtering** — Filter by Urgent / High / Medium / Low with animated dim effect
- **Search** — Real-time card search across all columns
- **Card Detail Drawer** — Expand any card to edit checklist, move between columns, update details
- **Add / Delete Cards** — Modal form with title, description, priority, due date, assignee, and labels
- **Add / Delete Columns** — Dynamic column management with color-coded accents
- **Due Date Indicators** — Color-coded overdue, due soon, upcoming
- **Cinematic UI** — Aurora gradients, film grain, vignette, glass cards, rejection shake animation

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Backend | json-server |
| Icons | Lucide React |
| State | React Context + useReducer |

## Folder Structure

```
kanban-board/
├── index.html                  # Vite HTML entry
├── db.json                     # json-server database
└── src/
    ├── main.tsx
    ├── App.tsx                 # Board + DnD logic
    ├── styles/
    │   └── index.css           # Cinematic theme, animations
    ├── components/
    │   ├── index.ts            # Barrel export
    │   ├── AddCardModal/
    │   ├── BoardColumn/
    │   ├── BoardHeader/
    │   ├── CardBadge/
    │   ├── CardDetailDrawer/
    │   ├── KanbanCard/
    │   └── PriorityBadge/
    ├── context/                # KanbanContext — state + API persistence
    ├── hooks/                  # useKanban
    ├── types/                  # kanban.types.ts
    ├── utils/                  # kanban.utils.ts
    └── data/                   # initialData.ts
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

Actions: `ADD_CARD` | `UPDATE_CARD` | `DELETE_CARD` | `MOVE_CARD` | `REORDER_CARD` | `ADD_COLUMN` | `DELETE_COLUMN` | `LOAD_STATE`

## Getting Started

```bash
npm install
npm run dev:full    # starts Vite + json-server together
```

Open [http://localhost:5173](http://localhost:5173). json-server runs on port 3001.

```bash
npm run build       # production build
npm run preview     # preview the build
```
