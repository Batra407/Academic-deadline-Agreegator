import React, { useState, useEffect, useMemo } from 'react';
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock, AlertCircle, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent } from '../ui/Dialog';
import { Popover, PopoverTrigger, PopoverContent } from '../ui/Popover';
import { Button } from '../ui/Button';
import { SEMANTIC_EVENT_TYPES, getSemanticType } from '../../design-system/tokens';
import { detectEventConflicts } from '../../utils/conflictDetection';
import 'react-day-picker/dist/style.css';

const EVENT_TYPE_OPTIONS = [
  { value: 'Examination', label: 'Exam', sem: SEMANTIC_EVENT_TYPES.exam },
  { value: 'Lab', label: 'Lab', sem: SEMANTIC_EVENT_TYPES.lab },
  { value: 'Study Session', label: 'Study Session', sem: SEMANTIC_EVENT_TYPES.study },
  { value: 'Project', label: 'Project', sem: SEMANTIC_EVENT_TYPES.project },
  { value: 'Assignment', label: 'Assignment', sem: SEMANTIC_EVENT_TYPES.assignment },
];

export default function AddTaskModal({
  isOpen,
  onClose,
  onSave,
  courses = [],
  existingEvents = [],
  initialData = null,
  prefillDate = null,
  prefillCourseId = null,
  prefillTimes = null,
  prefillTaskType = null,
}) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [taskType, setTaskType] = useState('Assignment');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Not Started');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [estimatedHours, setEstimatedHours] = useState(1.5);
  const [weightage, setWeightage] = useState(0);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialData?.title || '');
    setCourseId(initialData?.courseId || prefillCourseId || '');
    setTaskType(prefillTaskType || initialData?.taskType || 'Assignment');
    setPriority(initialData?.priority || 'Medium');
    setStatus(initialData?.status || 'Not Started');

    const dateStr = prefillDate || (initialData?.deadline ? initialData.deadline.split('T')[0] : null);
    setSelectedDate(dateStr ? new Date(`${dateStr}T12:00:00`) : new Date());

    setStartTime(prefillTimes?.startTime || initialData?.startTime || '09:00');
    setEndTime(prefillTimes?.endTime || initialData?.endTime || '11:00');
    setEstimatedHours(initialData?.estimatedHours || 1.5);
    setWeightage(initialData?.weightage || 0);
    setDescription(initialData?.description || '');
    setError(null);
  }, [isOpen, initialData, prefillDate, prefillCourseId, prefillTimes, prefillTaskType]);

  // Live Deadline Conflict Detection (time overlaps + >3 deadlines in 48h window)
  const conflicts = useMemo(() => {
    const dateKey = format(selectedDate || new Date(), 'yyyy-MM-dd');
    return detectEventConflicts(
      { id: initialData?.id, dateKey, startTime, endTime },
      existingEvents
    );
  }, [selectedDate, startTime, endTime, initialData?.id, existingEvents]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const dateStr = format(selectedDate || new Date(), 'yyyy-MM-dd');
      const deadlineDateTime = new Date(`${dateStr}T${endTime || '23:59'}:00`);

      const payload = {
        ...(initialData && { id: initialData.id }),
        title: title.trim(),
        courseId: courseId || null,
        taskType,
        priority,
        status,
        deadline: deadlineDateTime.toISOString(),
        startTime,
        endTime,
        estimatedHours: Number(estimatedHours) || 1.0,
        weightage: Number(weightage) || 0,
        description: description.trim() || null,
      };

      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={initialData ? 'Edit Event' : 'Schedule Academic Event'}
        description="Color-coded by type and synced directly to your planner & timeline."
      >
        {error && (
          <div className="mb-4 p-3 rounded-[8px] bg-[#F0616D]/15 border border-[#F0616D]/30 text-xs text-[#F0616D] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        {/* Non-blocking Conflict & Overload Warnings */}
        {(conflicts.overlaps.length > 0 || conflicts.isOverloaded) && (
          <div className="mb-4 p-3 rounded-[10px] bg-[#E8A94C]/10 border border-[#E8A94C]/35 space-y-1.5">
            {conflicts.overlaps.length > 0 && (
              <div className="flex items-start gap-2 text-xs text-[#F5C044]">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Time overlap with{' '}
                  <strong className="font-semibold">{conflicts.overlaps[0].title}</strong> (
                  {conflicts.overlaps[0].startTime}–{conflicts.overlaps[0].endTime}).
                </span>
              </div>
            )}
            {conflicts.isOverloaded && (
              <div className="flex items-start gap-2 text-xs text-[#F0616D]">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Schedule overload: <strong>{conflicts.overloadCount} deadlines</strong> fall within
                  this 48-hour window.
                </span>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#92949C] mb-1.5">
              Event / Deadline Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Lab 3"
              className="w-full px-3.5 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-sm text-[#F5F5F5] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#92949C] mb-1.5">
              Event Type
            </label>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPE_OPTIONS.map((opt) => {
                const selected = getSemanticType(taskType).key === opt.sem.key;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTaskType(opt.value)}
                    style={{
                      borderColor: selected ? opt.sem.color : 'rgba(255,255,255,0.08)',
                      backgroundColor: selected ? opt.sem.bg : '#17171D',
                      color: selected ? opt.sem.color : '#92949C',
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border text-xs font-medium transition-all active:scale-[0.98]"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.sem.color }} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#92949C] mb-1.5">Date *</label>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="w-full px-3 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] hover:border-white/[0.16] text-xs text-[#F5F5F5] flex items-center gap-2 tabular-nums"
                  >
                    <CalendarIcon className="w-3.5 h-3.5 text-[#F5C044]" strokeWidth={1.5} />
                    <span>{format(selectedDate || new Date(), 'MMM d, yyyy')}</span>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="p-2 w-auto">
                  <DayPicker
                    mode="single"
                    selected={selectedDate}
                    onSelect={(d) => d && setSelectedDate(d)}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#92949C] mb-1.5">Start Time</label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-[#92949C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-xs text-[#F5F5F5] outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#92949C] mb-1.5">End Time</label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-[#92949C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-xs text-[#F5F5F5] outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#92949C] mb-1.5">
                Linked Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-xs text-[#F5F5F5] outline-none cursor-pointer"
              >
                <option value="">Personal / General</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode} — {c.courseName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#92949C] mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-xs text-[#F5F5F5] outline-none cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#92949C] mb-1.5">Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Syllabus chapters, submission portal link, or prep checklist..."
              className="w-full px-3.5 py-2 rounded-[8px] bg-[#17171D] border border-white/[0.08] focus:border-[#F5C044] text-xs text-[#F5F5F5] outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.06]">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Create Event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
