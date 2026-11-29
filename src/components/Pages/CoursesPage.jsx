import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  User,
  Plus,
  Edit,
  Trash2,
  Clock,
  CheckCircle2,
  FileText,
  GraduationCap,
  FolderOpen,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { EmptyState } from '../ui/EmptyState';
import { getSemanticType } from '../../design-system/tokens';

const DETAIL_TABS = ['overview', 'assignments', 'grades', 'materials'];

export default function CoursesPage({
  courses = [],
  tasks = [],
  onSelectTask,
  onAddTask,
  onOpenAddCourse,
  onEditCourse,
  onDeleteCourse,
}) {
  const [selectedCourse, setSelectedCourse] = useState(courses[0] || null);
  const [detailTab, setDetailTab] = useState('overview');

  const activeCourse =
    selectedCourse && courses.some((c) => c.id === selectedCourse.id)
      ? selectedCourse
      : courses[0] || null;

  const courseTasks = activeCourse
    ? tasks.filter((t) => t.courseId === activeCourse.id)
    : [];

  const getNextDeadlineChip = (courseId) => {
    const upcoming = tasks
      .filter((t) => t.courseId === courseId && t.status !== 'Completed' && t.deadline)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))[0];
    if (!upcoming) return null;
    const dayStr = new Date(upcoming.deadline).toLocaleDateString('en-US', { weekday: 'short' });
    return `Next: ${upcoming.title} — ${dayStr}`;
  };

  // Grade donut breakdown based on completed vs pending vs weightage
  const completedTasks = courseTasks.filter((t) => t.status === 'Completed');
  const pendingTasks = courseTasks.filter((t) => t.status !== 'Completed');
  const gradeChartData = [
    { name: 'Completed Weight', value: Math.max(1, completedTasks.length), color: '#4ADE80' },
    { name: 'Remaining Weight', value: Math.max(0, pendingTasks.length), color: '#252530' },
  ];
  const completionPct =
    courseTasks.length > 0 ? Math.round((completedTasks.length / courseTasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#F5F5F5] tracking-tight">
            Academic Courses
          </h1>
          <p className="text-xs text-[#92949C] mt-1">
            Track enrolled courses, upcoming deadlines, grade weightage, and syllabus materials
          </p>
        </div>

        <Button variant="primary" onClick={onOpenAddCourse}>
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Add Course</span>
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses added yet"
          description="Add your semester courses to organize assignments, track grade weightage, and view course timelines."
          ctaLabel="Create your first course"
          onAction={onOpenAddCourse}
        />
      ) : (
        <>
          {/* Course Cards Grid + "+ Add Course" card as last item */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {courses.map((course) => {
              const isSelected = activeCourse && activeCourse.id === course.id;
              const related = tasks.filter((t) => t.courseId === course.id);
              const done = related.filter((t) => t.status === 'Completed');
              const pct = related.length > 0 ? Math.round((done.length / related.length) * 100) : 0;
              const nextChip = getNextDeadlineChip(course.id);

              return (
                <Card
                  key={course.id}
                  hover
                  onClick={() => setSelectedCourse(course)}
                  className={`p-5 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#F5C044]/60 shadow-[0_0_24px_-10px_rgba(245,192,68,0.35)]'
                      : ''
                  }`}
                >
                  {/* Color-coded top accent bar */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ backgroundColor: course.color || '#F5C044' }}
                  />

                  <div>
                    <div className="flex items-center justify-between mb-3 pt-1">
                      <div className="flex items-center gap-2">
                        <Badge color={course.color || '#F5C044'}>{course.courseCode}</Badge>
                        <Badge variant="neutral">{course.credits || 3} cr</Badge>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditCourse(course);
                          }}
                          className="p-1 rounded-[6px] text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.06] transition-colors"
                          title="Edit Course"
                        >
                          <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Delete course "${course.courseCode}"?`)) {
                              onDeleteCourse(course.id);
                            }
                          }}
                          className="p-1 rounded-[6px] text-[#92949C] hover:text-[#F0616D] hover:bg-[#F0616D]/10 transition-colors"
                          title="Delete Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm font-display font-semibold text-[#F5F5F5] line-clamp-1">
                      {course.courseName}
                    </h3>
                    {course.instructor && (
                      <p className="text-xs text-[#92949C] mt-1 flex items-center gap-1.5">
                        <User className="w-3 h-3" strokeWidth={1.5} />
                        <span className="truncate">{course.instructor}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] text-[#92949C] tabular-nums">
                        <span className="text-[#F5F5F5] font-semibold">{done.length}</span>/{related.length} tasks done
                      </div>
                      <ProgressRing
                        progress={pct}
                        size={36}
                        strokeWidth={3}
                        color={course.color || '#F5C044'}
                        labelClassName="text-[9px] font-semibold text-[#F5F5F5]"
                      />
                    </div>

                    {nextChip && (
                      <div className="px-2.5 py-1 rounded-[6px] bg-[#131318] border border-white/[0.06] text-[11px] text-[#92949C] truncate">
                        {nextChip}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}

            {/* "+ Add Course" Card */}
            <button
              type="button"
              onClick={onOpenAddCourse}
              className="min-h-[195px] rounded-[12px] border border-dashed border-white/[0.12] hover:border-[#F5C044]/50 bg-[#131318]/40 hover:bg-[#17171D] flex flex-col items-center justify-center gap-2 text-[#92949C] hover:text-[#F5C044] transition-all active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-[10px] bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                <Plus className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-medium">Add Course</span>
            </button>
          </div>

          {/* Course Detail Workspace */}
          {activeCourse && (
            <Card raised className="p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: activeCourse.color || '#F5C044' }}
                    />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F5C044]">
                      {activeCourse.courseCode} · {activeCourse.semester}
                    </span>
                  </div>
                  <h2 className="text-xl font-display font-bold text-[#F5F5F5] mt-1">
                    {activeCourse.courseName}
                  </h2>
                  {activeCourse.instructor && (
                    <p className="text-xs text-[#92949C] mt-0.5">Instructor: {activeCourse.instructor}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Tabs: Overview / Assignments / Grades / Materials */}
                  <div className="flex p-1 rounded-[10px] bg-[#17171D] border border-white/[0.06]">
                    {DETAIL_TABS.map((t) => {
                      const active = detailTab === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setDetailTab(t)}
                          className={`relative px-3 py-1.5 rounded-[8px] text-xs font-medium capitalize transition-colors ${
                            active ? 'text-[#0A0A0C] font-semibold' : 'text-[#92949C] hover:text-[#F5F5F5]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="course-detail-tab"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C]"
                            />
                          )}
                          <span className="relative z-10">{t}</span>
                        </button>
                      );
                    })}
                  </div>

                  <Button variant="primary" size="sm" onClick={() => onAddTask(null, activeCourse.id)}>
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Add Task</span>
                  </Button>
                </div>
              </div>

              {detailTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#92949C]">
                      Deadlines Timeline
                    </h3>
                    {courseTasks.length === 0 ? (
                      <EmptyState
                        compact
                        icon={Clock}
                        title="No deadlines scheduled for this course"
                        description="Add exams, labs, or problem sets to build this course's timeline."
                        ctaLabel={`Add to ${activeCourse.courseCode}`}
                        onAction={() => onAddTask(null, activeCourse.id)}
                      />
                    ) : (
                      <div className="relative pl-5 space-y-3 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-white/[0.08]">
                        {courseTasks.map((t) => {
                          const sem = getSemanticType(t.taskType);
                          const isDone = t.status === 'Completed';
                          return (
                            <div
                              key={t.id}
                              onClick={() => onSelectTask(t)}
                              className="relative p-3.5 rounded-[10px] bg-[#17171D] border border-white/[0.06] hover:border-white/[0.14] cursor-pointer flex items-center justify-between gap-3 transition-all"
                            >
                              <span
                                className="absolute -left-[17px] w-2.5 h-2.5 rounded-full ring-4 ring-[#131318]"
                                style={{ backgroundColor: isDone ? '#4ADE80' : sem.color }}
                              />
                              <div className="min-w-0">
                                <p className={`text-xs font-semibold truncate ${isDone ? 'line-through text-[#92949C]' : 'text-[#F5F5F5]'}`}>
                                  {t.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge taskType={t.taskType} />
                                  {t.deadline && (
                                    <span className="text-[11px] text-[#92949C] tabular-nums">
                                      {new Date(t.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {isDone && <CheckCircle2 className="w-4 h-4 text-[#4ADE80] flex-shrink-0" strokeWidth={1.5} />}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Grade / Completion Donut Chart */}
                  <Card className="p-5 flex flex-col items-center justify-between">
                    <div className="w-full flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#F5F5F5]">Grade Progress</span>
                      <GraduationCap className="w-4 h-4 text-[#F5C044]" strokeWidth={1.5} />
                    </div>
                    <div className="h-44 w-full relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={gradeChartData}
                            dataKey="value"
                            innerRadius={52}
                            outerRadius={70}
                            stroke="none"
                            paddingAngle={3}
                          >
                            {gradeChartData.map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#131318',
                              borderColor: 'rgba(255,255,255,0.08)',
                              borderRadius: '8px',
                              fontSize: '11px',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xl font-display font-bold text-[#F5F5F5] tabular-nums">
                          {completionPct}%
                        </span>
                        <span className="text-[10px] text-[#92949C]">Completed</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#92949C] text-center">
                      {activeCourse.description || 'Complete deliverables to boost standing.'}
                    </p>
                  </Card>
                </div>
              )}

              {detailTab === 'assignments' && (
                <div className="space-y-2.5">
                  {courseTasks.length === 0 ? (
                    <EmptyState
                      compact
                      icon={FileText}
                      title="No assignments linked yet"
                      description="Add labs, problem sets, or exams to this course."
                      ctaLabel="Add Assignment"
                      onAction={() => onAddTask(null, activeCourse.id)}
                    />
                  ) : (
                    courseTasks.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => onSelectTask(t)}
                        className="p-3.5 rounded-[10px] bg-[#17171D] border border-white/[0.06] hover:border-white/[0.14] flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <Badge taskType={t.taskType} />
                          <span className="text-xs font-medium text-[#F5F5F5]">{t.title}</span>
                        </div>
                        <span className="text-xs text-[#92949C] tabular-nums">
                          {t.deadline ? new Date(t.deadline).toLocaleDateString() : 'No due date'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'grades' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <span className="text-xs text-[#92949C]">Completed Deliverables</span>
                    <p className="text-2xl font-display font-bold text-[#4ADE80] tabular-nums mt-1">
                      {completedTasks.length}
                    </p>
                  </Card>
                  <Card className="p-4">
                    <span className="text-xs text-[#92949C]">Pending Deliverables</span>
                    <p className="text-2xl font-display font-bold text-[#F5C044] tabular-nums mt-1">
                      {pendingTasks.length}
                    </p>
                  </Card>
                  <Card className="p-4">
                    <span className="text-xs text-[#92949C]">Total Weightage Logged</span>
                    <p className="text-2xl font-display font-bold text-[#F5F5F5] tabular-nums mt-1">
                      {courseTasks.reduce((sum, t) => sum + (t.weightage || 0), 0)}%
                    </p>
                  </Card>
                </div>
              )}

              {detailTab === 'materials' && (
                <EmptyState
                  compact
                  icon={FolderOpen}
                  title="Syllabus & course notes"
                  description={activeCourse.description || 'Store syllabus links, textbook chapters, and lecture notes inside task descriptions or course notes.'}
                  ctaLabel="Edit Course Notes"
                  onAction={() => onEditCourse(activeCourse)}
                />
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
