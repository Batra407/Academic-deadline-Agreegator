/**
 * Academic Deadline Aggregator — Design System Tokens & Component Inventory
 *
 * Component Inventory:
 * - UI Primitives (src/components/ui/):
 *   - Badge: Semantic status/type badges
 *   - Button: Primary (gold gradient), Secondary, Ghost, Danger with scale(0.98) press feedback
 *   - Card: #17171D surface, 1px rgba(255,255,255,0.06) border, 12px radius, hover glow
 *   - StatCard: Equal-height KPI card with tabular-nums animated count-up
 *   - EmptyState: Minimal line-art/icon illustration + benefit copy + CTA button
 *   - ProgressRing: SVG circular progress indicator with smooth animation
 *   - Skeleton: Layout-matched loading placeholders
 *   - Modal / Dialog (Radix UI Dialog): 16px radius, backdrop blur, keyboard escape
 *   - Select / Dropdown / Tooltip / Popover / Toast (Radix UI + custom dark theme)
 *   - CommandPalette (cmdk): Global ⌘K / Ctrl+K quick navigation & creation
 *   - AnimatedNumber: Tabular-nums count-up animation
 */

export const THEME_COLORS = {
  bgBase: '#0A0A0C',
  bgSurface: '#131318',
  bgCard: '#17171D',
  border: 'rgba(255, 255, 255, 0.06)',
  accentStart: '#F5C044',
  accentEnd: '#E8A94C',
  textPrimary: '#F5F5F5',
  textSecondary: '#92949C',
  textMuted: '#62646D',
};

export const SEMANTIC_EVENT_TYPES = {
  exam: {
    key: 'exam',
    label: 'Exam',
    match: ['exam', 'examination', 'quiz', 'midterm', 'final'],
    color: '#F0616D',
    bg: 'rgba(240, 97, 109, 0.14)',
    border: 'rgba(240, 97, 109, 0.35)',
    textClass: 'text-[#F0616D]',
  },
  lab: {
    key: 'lab',
    label: 'Lab',
    match: ['lab', 'laboratory'],
    color: '#5B8DEF',
    bg: 'rgba(91, 141, 239, 0.14)',
    border: 'rgba(91, 141, 239, 0.35)',
    textClass: 'text-[#5B8DEF]',
  },
  study: {
    key: 'study',
    label: 'Study Session',
    match: ['study session', 'study', 'lecture', 'reading', 'review'],
    color: '#4ADE80',
    bg: 'rgba(74, 222, 128, 0.14)',
    border: 'rgba(74, 222, 128, 0.35)',
    textClass: 'text-[#4ADE80]',
  },
  project: {
    key: 'project',
    label: 'Project',
    match: ['project', 'capstone'],
    color: '#C084FC',
    bg: 'rgba(192, 132, 252, 0.14)',
    border: 'rgba(192, 132, 252, 0.35)',
    textClass: 'text-[#C084FC]',
  },
  assignment: {
    key: 'assignment',
    label: 'Assignment',
    match: ['assignment', 'homework', 'personal task', 'other', 'task'],
    color: '#F5C044',
    bg: 'rgba(245, 192, 68, 0.14)',
    border: 'rgba(245, 192, 68, 0.35)',
    textClass: 'text-[#F5C044]',
  },
};

export function getSemanticType(taskType) {
  const normalized = (taskType || 'assignment').toLowerCase().trim();
  for (const entry of Object.values(SEMANTIC_EVENT_TYPES)) {
    if (entry.match.some((m) => normalized.includes(m))) {
      return entry;
    }
  }
  return SEMANTIC_EVENT_TYPES.assignment;
}

