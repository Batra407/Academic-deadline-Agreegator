import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { TooltipProvider } from './components/ui/Popover';
import { CommandPalette } from './components/ui/CommandPalette';
import { DashboardSkeleton } from './components/ui/Skeleton';
import { ToastViewport } from './components/ui/Toast';

import Header from './components/Header';
import DashboardHeader from './components/DashboardHeader';
import SubHeaderDate from './components/SubHeaderDate';
import FocusTimeWidget from './components/Widgets/FocusTimeWidget';
import AttentionQualityWidget from './components/Widgets/AttentionQualityWidget';
import FocusStabilityWidget from './components/Widgets/FocusStabilityWidget';
import SessionHistoryList from './components/Widgets/SessionHistoryList';
import DailyTimeline from './components/Timeline/DailyTimeline';
import ActivityHeatmap from './components/ActivityCalendar/ActivityHeatmap';

// Modals
import AddTaskModal from './components/Modals/AddTaskModal';
import AddCourseModal from './components/Modals/AddCourseModal';
import AddProjectModal from './components/Modals/AddProjectModal';
import AddGoalModal from './components/Modals/AddGoalModal';
import TaskDetailModal from './components/Modals/TaskDetailModal';
import CustomizeModal from './components/Modals/CustomizeModal';
import NotificationsDrawer from './components/Modals/NotificationsDrawer';
import AuthModal from './components/Modals/AuthModal';

// Pages (Analytics is lazy-loaded for performance)
import PlannerPage from './components/Pages/PlannerPage';
import CoursesPage from './components/Pages/CoursesPage';
import ProjectsPage from './components/Pages/ProjectsPage';
import GoalsPage from './components/Pages/GoalsPage';
const AnalyticsPage = lazy(() => import('./components/Pages/AnalyticsPage'));

import { api } from './services/api';
import { useAcademicStore } from './store/useAcademicStore';
import { useTimerStore } from './store/useTimerStore';
import { computeDashboardStats } from './utils/statsEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [commandOpen, setCommandOpen] = useState(false);

  // Auth State
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Zustand Academic Store
  const courses = useAcademicStore((s) => s.courses);
  const events = useAcademicStore((s) => s.events);
  const projects = useAcademicStore((s) => s.projects);
  const goals = useAcademicStore((s) => s.goals);
  const focusSessions = useAcademicStore((s) => s.focusSessions);
  const notifications = useAcademicStore((s) => s.notifications);
  const loading = useAcademicStore((s) => s.loading);

  const loadWorkspace = useAcademicStore((s) => s.loadWorkspace);
  const createEvent = useAcademicStore((s) => s.createEvent);
  const updateEvent = useAcademicStore((s) => s.updateEvent);
  const updateEventStatus = useAcademicStore((s) => s.updateEventStatus);
  const rescheduleEventOptimistic = useAcademicStore((s) => s.rescheduleEventOptimistic);
  const deleteEvent = useAcademicStore((s) => s.deleteEvent);
  const createCourse = useAcademicStore((s) => s.createCourse);
  const updateCourse = useAcademicStore((s) => s.updateCourse);
  const deleteCourse = useAcademicStore((s) => s.deleteCourse);
  const createProject = useAcademicStore((s) => s.createProject);
  const updateProject = useAcademicStore((s) => s.updateProject);
  const updateProjectStatus = useAcademicStore((s) => s.updateProjectStatus);
  const deleteProject = useAcademicStore((s) => s.deleteProject);
  const createGoal = useAcademicStore((s) => s.createGoal);
  const updateGoal = useAcademicStore((s) => s.updateGoal);
  const deleteGoal = useAcademicStore((s) => s.deleteGoal);
  const markNotificationRead = useAcademicStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAcademicStore((s) => s.markAllNotificationsRead);

  const startTimer = useTimerStore((s) => s.startTimer);

  // Selected Date for Timeline
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal Control States
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [prefillDate, setPrefillDate] = useState(null);
  const [prefillCourseId, setPrefillCourseId] = useState(null);
  const [prefillTimes, setPrefillTimes] = useState(null);
  const [prefillTaskType, setPrefillTaskType] = useState(null);

  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('ada_settings');
    return saved
      ? JSON.parse(saved)
      : {
          showFocusWidget: true,
          showAttentionWidget: true,
          showStabilityWidget: true,
          showHeatmap: true,
          targetFocusHours: 4,
        };
  });

  useEffect(() => {
    localStorage.setItem('ada_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    async function init() {
      if (localStorage.getItem('ada_token')) {
        try {
          const currentUser = await api.auth.getMe();
          if (currentUser) setUser(currentUser);
        } catch {
          setUser(null);
        }
      }
      await loadWorkspace();
    }
    init();
  }, [loadWorkspace]);

  // Memoized Stats Engine derived strictly from real events & focus sessions
  const stats = useMemo(
    () => computeDashboardStats(events, focusSessions),
    [events, focusSessions]
  );

  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);
    await loadWorkspace();
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('ada_token');
    setUser(null);
    await loadWorkspace();
  };

  const openAddEvent = (dateKey = null, courseId = null, times = null, taskType = null) => {
    setEditingTask(null);
    setPrefillDate(dateKey);
    setPrefillCourseId(courseId);
    setPrefillTimes(times);
    setPrefillTaskType(taskType);
    setIsAddTaskOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    if (taskData.id) {
      await updateEvent(taskData.id, taskData);
    } else {
      await createEvent(taskData);
    }
    setEditingTask(null);
  };

  const handleToggleComplete = async (taskId, nextStatus) => {
    await updateEventStatus(taskId, nextStatus);
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  const handleDeleteTask = async (taskId) => {
    await deleteEvent(taskId);
    setSelectedTask(null);
  };

  const handleSaveCourse = async (courseData) => {
    if (courseData.id) await updateCourse(courseData.id, courseData);
    else await createCourse(courseData);
    setEditingCourse(null);
  };

  const handleSaveProject = async (projectData) => {
    if (projectData.id) await updateProject(projectData.id, projectData);
    else await createProject(projectData);
    setEditingProject(null);
  };

  const handleSaveGoal = async (goalData) => {
    if (goalData.id) await updateGoal(goalData.id, goalData);
    else await createGoal(goalData);
    setEditingGoal(null);
  };

  const handleQuickCreateGoal = async (tpl) => {
    await createGoal({
      title: tpl.title,
      description: tpl.description,
      progress: 0,
      status: 'In Progress',
    });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const toDateKey = (d) => {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  };

  const selectedDateStr = toDateKey(currentDate);
  const timelineTasks = events.filter((t) => toDateKey(t.deadline) === selectedDateStr);
  const completedGoalsCount = goals.filter(
    (g) => g.status === 'Completed' || g.progress === 100
  ).length;

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <div className="min-h-screen w-full bg-[#0A0A0C] text-[#F5F5F5] flex flex-col selection:bg-[#F5C044]/30 selection:text-white overflow-x-hidden">
          <Header
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            user={user}
            unreadCount={unreadCount}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenAddTask={() => openAddEvent()}
            onOpenAddCourse={() => {
              setEditingCourse(null);
              setIsAddCourseOpen(true);
            }}
            onOpenCustomize={() => setIsCustomizeOpen(true)}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />

          <main className="flex-1 w-full max-w-[1320px] mx-auto p-4 sm:p-6 pb-24 md:pb-10">
            {loading ? (
              <DashboardSkeleton />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeTab === 'overview' && (
                    <div className="space-y-6">
                      <DashboardHeader
                        onAddEvent={() => openAddEvent()}
                        onCustomize={() => setIsCustomizeOpen(true)}
                        completedCount={stats.completedTasksCount}
                        totalCount={events.length}
                      />

                      <SubHeaderDate
                        currentDate={currentDate}
                        onPrevDay={() =>
                          setCurrentDate((prev) => {
                            const next = new Date(prev);
                            next.setDate(next.getDate() - 1);
                            return next;
                          })
                        }
                        onNextDay={() =>
                          setCurrentDate((prev) => {
                            const next = new Date(prev);
                            next.setDate(next.getDate() + 1);
                            return next;
                          })
                        }
                        goalsCompleted={completedGoalsCount}
                        totalGoals={goals.length}
                        onOpenGoals={() => setActiveTab('goals')}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {settings.showFocusWidget && (
                          <FocusTimeWidget
                            initialMinutes={stats.deepWorkTodayMin}
                            targetHours={settings.targetFocusHours || 4}
                          />
                        )}
                        {settings.showAttentionWidget && (
                          <AttentionQualityWidget
                            score={stats.attentionQuality}
                            hasData={stats.hasData}
                            chartBars={stats.attentionSparkline}
                          />
                        )}
                        {settings.showStabilityWidget && (
                          <FocusStabilityWidget
                            score={stats.focusStability}
                            peakHour={stats.peakHour}
                            hasData={stats.hasData}
                          />
                        )}
                      </div>

                      <DailyTimeline
                        tasks={timelineTasks}
                        allTasks={events}
                        selectedDateStr={selectedDateStr}
                        onSelectTask={(task) => setSelectedTask(task)}
                        onToggleComplete={handleToggleComplete}
                        onAddEvent={() => openAddEvent(selectedDateStr)}
                        onAcceptSuggestion={(block) =>
                          createEvent({
                            title: block.title,
                            courseId: block.courseId,
                            taskType: block.taskType,
                            priority: block.priority || 'Medium',
                            status: 'Not Started',
                            deadline: block.deadline,
                            startTime: block.startTime,
                            endTime: block.endTime,
                            estimatedHours: 1.5,
                          })
                        }
                      />

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        <div className="lg:col-span-1">
                          <SessionHistoryList
                            sessions={focusSessions}
                            onStartFocus={() => startTimer()}
                          />
                        </div>
                        {settings.showHeatmap && (
                          <div className="lg:col-span-2">
                            <ActivityHeatmap activityMap={stats.activityMap} />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'planner' && (
                    <PlannerPage
                      tasks={events}
                      onSelectTask={(task) => setSelectedTask(task)}
                      onAddTask={(dateKey, cId, times) => openAddEvent(dateKey, cId, times)}
                      onRescheduleTask={(task, targetDateKey) =>
                        rescheduleEventOptimistic(task, targetDateKey)
                      }
                    />
                  )}

                  {activeTab === 'courses' && (
                    <CoursesPage
                      courses={courses}
                      tasks={events}
                      onSelectTask={(task) => setSelectedTask(task)}
                      onAddTask={(dateKey, cId) => openAddEvent(dateKey, cId)}
                      onOpenAddCourse={() => {
                        setEditingCourse(null);
                        setIsAddCourseOpen(true);
                      }}
                      onEditCourse={(course) => {
                        setEditingCourse(course);
                        setIsAddCourseOpen(true);
                      }}
                      onDeleteCourse={deleteCourse}
                    />
                  )}

                  {activeTab === 'projects' && (
                    <ProjectsPage
                      projects={projects}
                      courses={courses}
                      onOpenAddProject={() => {
                        setEditingProject(null);
                        setIsAddProjectOpen(true);
                      }}
                      onEditProject={(proj) => {
                        setEditingProject(proj);
                        setIsAddProjectOpen(true);
                      }}
                      onDeleteProject={deleteProject}
                      onUpdateProjectStatus={updateProjectStatus}
                    />
                  )}

                  {activeTab === 'goals' && (
                    <GoalsPage
                      goals={goals}
                      onOpenAddGoal={() => {
                        setEditingGoal(null);
                        setIsAddGoalOpen(true);
                      }}
                      onQuickCreateGoal={handleQuickCreateGoal}
                      onEditGoal={(goal) => {
                        setEditingGoal(goal);
                        setIsAddGoalOpen(true);
                      }}
                      onDeleteGoal={deleteGoal}
                      onToggleGoal={(id, status, progress) =>
                        updateGoal(id, { status, progress })
                      }
                    />
                  )}

                  {activeTab === 'analytics' && (
                    <Suspense fallback={<DashboardSkeleton />}>
                      <AnalyticsPage
                        analyticsData={stats}
                        workloadData={{ dailyWorkload: stats.dailyWorkload }}
                        courses={courses}
                        tasks={events}
                      />
                    </Suspense>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <CommandPalette
            open={commandOpen}
            onOpenChange={setCommandOpen}
            onNavigate={setActiveTab}
            onAddEvent={openAddEvent}
            onSelectTask={(t) => setSelectedTask(t)}
          />

          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            onAuthSuccess={handleAuthSuccess}
          />

          <AddTaskModal
            isOpen={isAddTaskOpen}
            onClose={() => {
              setIsAddTaskOpen(false);
              setEditingTask(null);
              setPrefillDate(null);
              setPrefillCourseId(null);
              setPrefillTimes(null);
              setPrefillTaskType(null);
            }}
            onSave={handleSaveTask}
            courses={courses}
            existingEvents={events}
            initialData={editingTask}
            prefillDate={prefillDate}
            prefillCourseId={prefillCourseId}
            prefillTimes={prefillTimes}
            prefillTaskType={prefillTaskType}
          />

          <AddCourseModal
            isOpen={isAddCourseOpen}
            onClose={() => {
              setIsAddCourseOpen(false);
              setEditingCourse(null);
            }}
            onSave={handleSaveCourse}
            initialData={editingCourse}
          />

          <AddProjectModal
            isOpen={isAddProjectOpen}
            onClose={() => {
              setIsAddProjectOpen(false);
              setEditingProject(null);
            }}
            onSave={handleSaveProject}
            courses={courses}
            initialData={editingProject}
          />

          <AddGoalModal
            isOpen={isAddGoalOpen}
            onClose={() => {
              setIsAddGoalOpen(false);
              setEditingGoal(null);
            }}
            onSave={handleSaveGoal}
            initialData={editingGoal}
          />

          <TaskDetailModal
            isOpen={!!selectedTask}
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onToggleComplete={handleToggleComplete}
            onEdit={(task) => {
              setSelectedTask(null);
              setEditingTask(task);
              setIsAddTaskOpen(true);
            }}
            onDelete={handleDeleteTask}
          />

          <CustomizeModal
            isOpen={isCustomizeOpen}
            onClose={() => setIsCustomizeOpen(false)}
            settings={settings}
            onUpdateSettings={(newSettings) =>
              setSettings((prev) => ({ ...prev, ...newSettings }))
            }
          />

          <NotificationsDrawer
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            notifications={notifications}
            onDismiss={markNotificationRead}
            onClearAll={markAllNotificationsRead}
          />

          <ToastViewport />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
