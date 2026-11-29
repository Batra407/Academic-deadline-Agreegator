import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  Plus,
  FolderGit2,
  Edit,
  Trash2,
  Clock,
  GripVertical,
  Kanban,
  GanttChart,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

const KANBAN_COLUMNS = [
  { id: 'Not Started', label: 'Backlog', dot: '#92949C' },
  { id: 'In Progress', label: 'In Progress', dot: '#F5C044' },
  { id: 'Review', label: 'Review', dot: '#C084FC' },
  { id: 'Completed', label: 'Done', dot: '#4ADE80' },
];

function isDueSoon(deadline) {
  if (!deadline) return false;
  const diffMs = new Date(deadline).getTime() - Date.now();
  return diffMs > -86400000 && diffMs < 48 * 3600 * 1000;
}

function DraggableProjectCard({ proj, onEditProject, onDeleteProject }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: proj.id,
    data: { proj },
  });

  const urgent = isDueSoon(proj.deadline) && proj.status !== 'Completed';
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 50 }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 rounded-[12px] bg-[#17171D] border border-white/[0.06] hover:border-white/[0.15] transition-shadow group ${
        isDragging ? 'shadow-2xl ring-1 ring-[#F5C044]/50 opacity-90' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <Badge color={proj.course?.color || '#C084FC'}>
          {proj.course ? proj.course.courseCode : 'Project'}
        </Badge>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEditProject(proj)}
            className="p-1 rounded-[6px] text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.06]"
            title="Edit Project"
          >
            <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete project "${proj.projectName}"?`)) {
                onDeleteProject(proj.id);
              }
            }}
            className="p-1 rounded-[6px] text-[#92949C] hover:text-[#F0616D] hover:bg-[#F0616D]/10"
            title="Delete Project"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            {...listeners}
            {...attributes}
            className="p-1 text-[#62646D] hover:text-[#F5F5F5] cursor-grab active:cursor-grabbing"
            title="Drag to move column"
          >
            <GripVertical className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <h4
        className={`text-sm font-display font-semibold ${
          proj.status === 'Completed' ? 'line-through text-[#92949C]' : 'text-[#F5F5F5]'
        }`}
      >
        {proj.projectName}
      </h4>

      {proj.description && (
        <p className="text-xs text-[#92949C] line-clamp-2 mt-1">{proj.description}</p>
      )}

      {/* Checklist Progress Bar */}
      <div className="mt-3 pt-3 border-t border-white/[0.06]">
        <div className="flex items-center justify-between text-[11px] text-[#92949C] mb-1.5 tabular-nums">
          <span>Checklist Progress</span>
          <span className="font-semibold text-[#F5F5F5]">{proj.progress || 0}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F5C044] to-[#E8A94C] transition-all duration-300"
            style={{ width: `${proj.progress || 0}%` }}
          />
        </div>
      </div>

      {/* Due Date Chip (red when < 48h away) */}
      <div className="mt-3 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[10px] font-medium border tabular-nums ${
            urgent
              ? 'bg-[#F0616D]/15 text-[#F0616D] border-[#F0616D]/35'
              : 'bg-white/[0.04] text-[#92949C] border-white/[0.06]'
          }`}
        >
          <Clock className="w-3 h-3" strokeWidth={1.5} />
          {proj.deadline ? new Date(proj.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date'}
        </span>
      </div>
    </div>
  );
}

function KanbanColumn({ col, list, onEditProject, onDeleteProject }) {
  const { isOver, setNodeRef } = useDroppable({ id: col.id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-[12px] p-4 border min-h-[420px] flex flex-col transition-all ${
        isOver
          ? 'bg-[#1A1A24] border-[#F5C044]/60'
          : 'bg-[#131318] border-white/[0.06]'
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: col.dot }} />
          <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-[#F5F5F5]">
            {col.label}
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-[6px] bg-white/[0.05] text-[11px] font-semibold text-[#92949C] tabular-nums">
          {list.length}
        </span>
      </div>

      <div className="space-y-3 flex-1">
        {list.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-[11px] text-[#62646D] border border-dashed border-white/[0.05] rounded-[10px]">
            Drop project here
          </div>
        ) : (
          list.map((proj) => (
            <DraggableProjectCard
              key={proj.id}
              proj={proj}
              onEditProject={onEditProject}
              onDeleteProject={onDeleteProject}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function ProjectsPage({
  projects = [],
  courses = [],
  onOpenAddProject,
  onEditProject,
  onDeleteProject,
  onUpdateProjectStatus,
}) {
  const [filterCourse, setFilterCourse] = useState('all');
  const [layoutMode, setLayoutMode] = useState('kanban'); // 'kanban' | 'gantt'

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const filteredProjects =
    filterCourse === 'all'
      ? projects
      : projects.filter((p) => p.courseId === filterCourse);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || !active) return;
    const proj = active.data?.current?.proj;
    const targetCol = over.id;
    if (proj && targetCol && proj.status !== targetCol) {
      onUpdateProjectStatus?.(proj.id, targetCol);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#F5F5F5] tracking-tight">
            Academic Projects
          </h1>
          <p className="text-xs text-[#92949C] mt-1">
            Drag cards across stages or switch to timeline view to inspect multi-week deliverables
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Kanban / Gantt Toggle */}
          <div className="flex p-1 rounded-[10px] bg-[#131318] border border-white/[0.06]">
            {[
              { id: 'kanban', label: 'Board', icon: Kanban },
              { id: 'gantt', label: 'Timeline', icon: GanttChart },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = layoutMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setLayoutMode(mode.id)}
                  className={`relative px-3 py-1.5 rounded-[8px] text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    active ? 'text-[#0A0A0C] font-semibold' : 'text-[#92949C] hover:text-[#F5F5F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-view-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C]"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>

          {courses.length > 0 && (
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="h-9 px-3 rounded-[8px] bg-[#131318] border border-white/[0.06] text-xs font-medium text-[#F5F5F5] outline-none cursor-pointer"
            >
              <option value="all">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseCode}
                </option>
              ))}
            </select>
          )}

          <Button variant="primary" onClick={onOpenAddProject}>
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>New Project</span>
          </Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          accentColor="#C084FC"
          title="No academic projects active"
          description="Track multi-week coding labs, capstones, and research deliverables on a Kanban board or Gantt timeline."
          ctaLabel="Create your first project"
          onAction={onOpenAddProject}
        />
      ) : layoutMode === 'kanban' ? (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {KANBAN_COLUMNS.map((col) => {
              const list = filteredProjects.filter((p) => {
                if (col.id === 'Not Started') return !p.status || p.status === 'Not Started' || p.status === 'Backlog';
                return p.status === col.id;
              });
              return (
                <KanbanColumn
                  key={col.id}
                  col={col}
                  list={list}
                  onEditProject={onEditProject}
                  onDeleteProject={onDeleteProject}
                />
              );
            })}
          </div>
        </DndContext>
      ) : (
        /* Simple Gantt / Timeline View */
        <Card className="p-5 overflow-x-auto">
          <div className="min-w-[680px] space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#92949C] pb-3 border-b border-white/[0.06]">
              <span>Project Deliverable</span>
              <span>Progress & Target Date</span>
            </div>
            {filteredProjects.map((proj) => {
              const urgent = isDueSoon(proj.deadline) && proj.status !== 'Completed';
              return (
                <div
                  key={proj.id}
                  onClick={() => onEditProject(proj)}
                  className="grid grid-cols-12 items-center gap-4 p-3 rounded-[10px] bg-[#131318] border border-white/[0.06] hover:border-white/[0.14] cursor-pointer"
                >
                  <div className="col-span-4 min-w-0">
                    <p className="text-xs font-semibold text-[#F5F5F5] truncate">{proj.projectName}</p>
                    <p className="text-[11px] text-[#92949C] mt-0.5">
                      {proj.course ? proj.course.courseCode : 'Independent'} · {proj.status}
                    </p>
                  </div>
                  <div className="col-span-6">
                    <div className="w-full h-6 rounded-[6px] bg-white/[0.04] p-1 flex items-center">
                      <div
                        className="h-full rounded-[4px] flex items-center px-2 text-[10px] font-semibold text-[#0A0A0C] tabular-nums transition-all"
                        style={{
                          width: `${Math.max(12, proj.progress || 15)}%`,
                          backgroundColor: proj.status === 'Completed' ? '#4ADE80' : '#C084FC',
                        }}
                      >
                        {proj.progress || 0}%
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2 text-right">
                    <span
                      className={`text-[11px] font-medium tabular-nums ${
                        urgent ? 'text-[#F0616D]' : 'text-[#92949C]'
                      }`}
                    >
                      {proj.deadline ? new Date(proj.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No date'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
