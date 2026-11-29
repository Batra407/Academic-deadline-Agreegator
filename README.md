# Academic Deadline Aggregator

A dark-mode academic productivity workspace for university students that unifies exams, labs, assignments, projects, and deep-work focus sessions into one reactive planner.

## Demo

- **Live URL**: Local deployment verified on `http://127.0.0.1:3000` (production bundle verified via `npm run build`; ready for one-click Vercel/Netlify deploy with `dist/`).
- **Primary Views**: Overview Dashboard · Drag-and-Drop Planner · Courses · Projects Kanban · Goals & Streaks · Lazy-Loaded Analytics.

## Tech Stack

- **React 18 + Vite**: Fast component-driven UI with code-splitting (`React.lazy` for Analytics).
- **Zustand over Context**: Isolates the 1-second focus timer tick so sibling cards and the app shell never re-render every second.
- **Tailwind CSS + Radix UI**: Accessible, keyboard-navigable dialogs, popovers, and dropdowns styled to a strict `#0A0A0C` / `#131318` / `#17171D` token system.
- **Framer Motion**: Shared-element `layoutId` nav indicators and `180ms` route transitions that honor `prefers-reduced-motion`.
- **@dnd-kit/core**: Accessible pointer and touch drag-and-drop across Weekly Planner days and Projects Kanban columns.
- **cmdk**: ARIA-compliant `⌘K` / `Ctrl+K` command palette for fuzzy search and keyboard-only actions.
- **Recharts + @tanstack/react-virtual**: Dark-themed analytics charts and virtualized focus session history lists.
- **Lucide React + date-fns + react-day-picker**: Consistent `1.5px` stroke iconography and interactive date selection.

## Architecture

```text
src/
├── components/
│   ├── ui/               # Primitives: Button, Card, Badge, Dialog, Popover, Toast, CommandPalette, Skeleton, EmptyState, ProgressRing
│   ├── Widgets/          # FocusTimeWidget, AttentionQualityWidget, FocusStabilityWidget, SessionHistoryList
│   ├── Timeline/         # DailyTimeline with semantic blocks & ghost Suggested Time Blocks
│   ├── Pages/            # PlannerPage, CoursesPage, ProjectsPage, GoalsPage, AnalyticsPage (lazy)
│   └── Modals/           # AddTaskModal (conflict detection), AddCourseModal, AddProjectModal, AddGoalModal
├── data/
│   └── seedData.js       # Date-relative realistic academic seed data
├── design-system/
│   └── tokens.js         # Semantic event colors & theme tokens
├── repositories/
│   └── academicRepository.js  # Single data-access boundary (localStorage + Express/Prisma API)
├── store/
│   ├── useAcademicStore.js    # Workspace entities, optimistic updates, rollbacks, toasts
│   └── useTimerStore.js       # Isolated 1s timer state
├── types/
│   └── academic.js       # Co-located JSDoc typed models
└── utils/
    ├── statsEngine.js    # Explainable Attention Quality & Focus Stability formulas
    ├── conflictDetection.js   # Overlap & 48h overload (>3 deadlines) detection
    ├── suggestions.js    # Ghost study block generator for empty timelines
    └── sound.js          # Web Audio API completion chime
```

All UI components read and mutate data exclusively through Zustand stores backed by `academicRepository`. The repository automatically routes to the Express/Prisma API when an authenticated token is present and persists seamlessly to `localStorage` in standalone mode, keeping zero hardcoded stats in the UI.

## Features

- **Live Deep Work Timer + Explainable Stats Engine**: Starting the Overview timer tracks elapsed seconds in `useTimerStore` (`idle → running → paused → completed`), plays a synthetic Web Audio chime on completion, logs a persistent `FocusSession`, and dynamically recomputes **Deep Work Time**, **Attention Quality** (average session duration factor × 65% + task completion ratio × 35%), and **Focus Stability** (7-day session consistency + volume bonus).
- **⌘K Command Palette**: Fuzzy-searches events, courses, projects, and pages; supports keyboard-only actions (`"New exam"`, `"New study session"`, `"Start focus timer"`, `"Go to Planner"`) and displays recent items when opened empty.
- **Optimistic Drag-and-Drop Planner**: Drag events between days in Weekly view with instant UI updates, background persistence, and automatic rollback + toast on failure.
- **Deadline Conflict Detection**: Flags same-day time overlaps and `>3` deadlines in any 48-hour window inline inside the Add Event modal and highlights overloaded days on the Planner.
- **Suggested Time Blocks**: Empty Daily Timelines surface 2–3 ghost study blocks derived from upcoming incomplete deadlines that can be accepted in one click or dismissed.

## Engineering Decisions

### 1. Isolated Timer Store (`useTimerStore`) vs. Top-Level React State
- **Decision**: Keep `elapsedSec` and the 1-second interval inside a dedicated Zustand store subscribed to only by `FocusTimeWidget`.
- **Alternatives considered**: Storing `seconds` in `App.jsx` or React Context.
- **Why I chose this**: Top-level state or Context would trigger full-tree re-renders every 1,000ms across timelines and charts. Zustand selector subscriptions keep 1s updates scoped to a single card.
- **What I'd revisit**: Adding a Web Worker or `BroadcastChannel` sync if users run timers across multiple open browser tabs.

### 2. Repository Pattern (`academicRepository`) vs. Direct `fetch()` Calls in Components
- **Decision**: Encapsulate all CRUD and session logging behind a single repository interface that supports both the Express/Prisma backend and a seeded `localStorage` fallback.
- **Alternatives considered**: Calling `api.*` directly inside components.
- **Why I chose this**: Keeps components decoupled from transport details and guarantees the app is immediately interactive with realistic, persistent data in static/offline environments.
- **What I'd revisit**: Replacing `localStorage` fallback with IndexedDB + background sync queue for larger datasets.

### 3. Optimistic DnD Rescheduling with Rollback
- **Decision**: Update `events` in Zustand immediately on `onDragEnd`, then persist asynchronously and restore the previous snapshot with an error toast if persistence fails.
- **Alternatives considered**: Showing a loading spinner and waiting for the network response before moving the card.
- **Why I chose this**: Drag-and-drop feels broken if cards snap back while waiting on I/O. Optimistic updates keep interaction latency under 16ms.
- **What I'd revisit**: Adding conflict re-validation immediately upon drop.

### 4. Non-Blocking Conflict Warnings
- **Decision**: Display inline overlap and 48h overload (`>3` deadlines) warnings in `AddTaskModal` without disabling form submission.
- **Alternatives considered**: Hard-blocking overlapping events.
- **Why I chose this**: Students often have simultaneous deadlines (e.g., two assignments due at 11:59 PM) that still need to be tracked.
- **What I'd revisit**: Adding a "Find next free slot" one-click auto-shift button next to the overlap warning.

## Tradeoffs & Future Work

- **Authentication**: Standalone mode uses local persistence with seeded data; full multi-device sync requires signing in against the Express/Prisma backend (`server/`).
- **Push Notifications**: Browser Notification API & Web Audio chimes work while the tab is open; background push when closed would require a Service Worker + Web Push VAPID server.
- **Mobile Drag-and-Drop**: Touch sensor uses a 250ms press delay on mobile, while narrow viewports default to single-day Planner view for usability.
