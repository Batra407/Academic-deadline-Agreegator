import React, { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  FolderKanban,
  Target,
  BarChart3,
  Plus,
  Search,
  Sparkles,
  Play,
  GraduationCap,
  Clock,
} from 'lucide-react';
import { useAcademicStore } from '../../store/useAcademicStore';
import { useTimerStore } from '../../store/useTimerStore';

export function CommandPalette({
  open,
  onOpenChange,
  onNavigate,
  onAddEvent,
  onSelectTask,
}) {
  const [query, setQuery] = useState('');
  const courses = useAcademicStore((s) => s.courses);
  const projects = useAcademicStore((s) => s.projects);
  const events = useAcademicStore((s) => s.events);
  const recentItems = useAcademicStore((s) => s.recentItems);
  const recordRecentItem = useAcademicStore((s) => s.recordRecentItem);
  const startTimer = useTimerStore((s) => s.startTimer);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange((o) => !o);
      }
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const runAndClose = (fn, recentMeta = null) => {
    if (recentMeta) recordRecentItem(recentMeta);
    onOpenChange(false);
    fn?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
    >
      <div
        className="w-full max-w-xl rounded-[16px] bg-[#131318] border border-white/[0.08] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full" label="Global Command Palette">
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.06]">
            <Search className="w-4 h-4 text-[#92949C]" strokeWidth={1.5} />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-label="Search events, courses, projects, or run an action"
              placeholder="Type a command or search events, courses, projects..."
              className="w-full bg-transparent text-sm text-[#F5F5F5] placeholder-[#62646D] focus:outline-none"
            />
            <kbd className="px-1.5 py-0.5 text-[10px] font-medium text-[#92949C] bg-white/[0.05] border border-white/[0.08] rounded-[4px]">
              ESC
            </kbd>
          </div>

          <Command.List id="cmdk-list" className="max-h-[380px] overflow-y-auto p-2 space-y-2">
            <Command.Empty className="py-8 text-center text-xs text-[#92949C]">
              No matching events, courses, or actions found.
            </Command.Empty>

            {/* Recent Items when query is empty */}
            {!query && recentItems.length > 0 && (
              <Command.Group heading="Recent" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
                {recentItems.map((item) => (
                  <CommandItem
                    key={item.id}
                    icon={Clock}
                    label={item.label}
                    onSelect={() => runAndClose(item.onRun)}
                  />
                ))}
              </Command.Group>
            )}

            {/* Keyboard-first Action Commands */}
            <Command.Group heading="Actions" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
              <CommandItem
                icon={GraduationCap}
                label="New exam"
                shortcut="Exam"
                accent
                onSelect={() => runAndClose(() => onAddEvent(null, null, null, 'Examination'))}
              />
              <CommandItem
                icon={Plus}
                label="New study session"
                shortcut="Study"
                accent
                onSelect={() => runAndClose(() => onAddEvent(null, null, null, 'Study Session'))}
              />
              <CommandItem
                icon={Play}
                label="Start focus timer"
                shortcut="Timer"
                accent
                onSelect={() =>
                  runAndClose(() => {
                    startTimer();
                    onNavigate('overview');
                  })
                }
              />
              <CommandItem
                icon={Calendar}
                label="Go to Planner"
                onSelect={() => runAndClose(() => onNavigate('planner'))}
              />
            </Command.Group>

            <Command.Group heading="Pages" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
              <CommandItem icon={LayoutDashboard} label="Overview Dashboard" onSelect={() => runAndClose(() => onNavigate('overview'))} />
              <CommandItem icon={Calendar} label="Academic Planner" onSelect={() => runAndClose(() => onNavigate('planner'))} />
              <CommandItem icon={BookOpen} label="Courses" onSelect={() => runAndClose(() => onNavigate('courses'))} />
              <CommandItem icon={FolderKanban} label="Projects Kanban" onSelect={() => runAndClose(() => onNavigate('projects'))} />
              <CommandItem icon={Target} label="Goals & Streaks" onSelect={() => runAndClose(() => onNavigate('goals'))} />
              <CommandItem icon={BarChart3} label="Analytics & Charts" onSelect={() => runAndClose(() => onNavigate('analytics'))} />
            </Command.Group>

            {events.length > 0 && (
              <Command.Group heading="Events & Deadlines" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
                {events.slice(0, 8).map((ev) => (
                  <CommandItem
                    key={ev.id}
                    icon={Sparkles}
                    label={`${ev.title}${ev.course ? ` (${ev.course.courseCode})` : ''}`}
                    onSelect={() =>
                      runAndClose(() => onSelectTask?.(ev), {
                        id: ev.id,
                        label: ev.title,
                        onRun: () => onSelectTask?.(ev),
                      })
                    }
                  />
                ))}
              </Command.Group>
            )}

            {courses.length > 0 && (
              <Command.Group heading="Courses" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
                {courses.map((c) => (
                  <CommandItem
                    key={c.id}
                    icon={BookOpen}
                    label={`${c.courseCode} — ${c.courseName}`}
                    onSelect={() =>
                      runAndClose(() => onNavigate('courses'), {
                        id: c.id,
                        label: `${c.courseCode} — ${c.courseName}`,
                        onRun: () => onNavigate('courses'),
                      })
                    }
                  />
                ))}
              </Command.Group>
            )}

            {projects.length > 0 && (
              <Command.Group heading="Projects" className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#62646D]">
                {projects.map((p) => (
                  <CommandItem
                    key={p.id}
                    icon={FolderKanban}
                    label={p.projectName}
                    onSelect={() =>
                      runAndClose(() => onNavigate('projects'), {
                        id: p.id,
                        label: p.projectName,
                        onRun: () => onNavigate('projects'),
                      })
                    }
                  />
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function CommandItem({ icon: Icon, label, shortcut, onSelect, accent = false }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium text-[#F5F5F5] cursor-pointer aria-selected:bg-white/[0.08] aria-selected:text-white transition-colors"
    >
      <div className="flex items-center gap-2.5 truncate">
        <Icon className={`w-4 h-4 flex-shrink-0 ${accent ? 'text-[#F5C044]' : 'text-[#92949C]'}`} strokeWidth={1.5} />
        <span className="truncate">{label}</span>
      </div>
      {shortcut && (
        <kbd className="px-1.5 py-0.5 text-[10px] text-[#92949C] bg-white/[0.05] rounded-[4px]">
          {shortcut}
        </kbd>
      )}
    </Command.Item>
  );
}
