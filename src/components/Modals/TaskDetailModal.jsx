import React, { useState } from 'react';
import { X, CheckCircle, Edit, Trash2, Clock, BookOpen, AlertCircle, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TaskDetailModal({
  isOpen,
  task,
  onClose,
  onToggleComplete,
  onEdit,
  onDelete
}) {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  if (!isOpen || !task) return null;

  const handleCompleteClick = () => {
    if (task.status !== 'Completed') {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#D6A744', '#65C69A', '#ffffff']
      });
    }
    const nextStatus = task.status === 'Completed' ? 'Not Started' : 'Completed';
    onToggleComplete(task.id, nextStatus);
  };

  const formatDeadline = (dateStr) => {
    if (!dateStr) return 'No deadline';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPriorityColor = (p) => {
    switch (p?.toLowerCase()) {
      case 'critical': return '#E57575';
      case 'high': return '#E8B45C';
      case 'low': return '#60A5FA';
      default: return '#D6A744';
    }
  };

  const priorityColor = getPriorityColor(task.priority);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#14151B] border border-white/[0.1] shadow-2xl p-6 overflow-hidden">
        <div 
          className="absolute -top-10 -right-10 w-36 h-36 rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: `${priorityColor}25` }}
        />

        {/* Top Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2">
            <span 
              className="w-2.5 h-2.5 rounded-full" 
              style={{ backgroundColor: task.course?.color || priorityColor }}
            />
            <span className="text-xs font-semibold text-[#8E9099] uppercase tracking-wider">
              {task.course ? `${task.course.courseCode} • ` : ''}{task.taskType || 'Task'}
            </span>
          </div>
          <button
            onClick={() => { setShowConfirmDelete(false); onClose(); }}
            className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#8E9099] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-4">
          <div>
            <h3 className={`text-xl font-bold tracking-tight ${task.status === 'Completed' ? 'line-through text-[#80838F]' : 'text-white'}`}>
              {task.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E9099] mt-2">
              <span className="flex items-center gap-1 text-[#D6A744]">
                <Calendar className="w-3.5 h-3.5" />
                {formatDeadline(task.deadline)}
              </span>
              {task.startTime && task.endTime && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {task.startTime} – {task.endTime}
                  </span>
                </>
              )}
              <span>•</span>
              <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-[#D1D3D8]">
                {task.estimatedHours} hrs est.
              </span>
              {task.weightage > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#D6A744]/10 text-[#D6A744] border border-[#D6A744]/20">
                  {task.weightage}% weight
                </span>
              )}
            </div>
          </div>

          {task.description && (
            <div className="p-3.5 rounded-2xl bg-[#1B1D25] border border-white/[0.06] text-xs text-[#CACCD4] leading-relaxed">
              {task.description}
            </div>
          )}

          {/* Status & Priority indicators */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-2xl bg-[#171821] border border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] text-[#8E9099]">Status</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                task.status === 'Completed'
                  ? 'bg-[#65C69A]/20 text-[#65C69A]'
                  : task.status === 'In Progress'
                  ? 'bg-[#D6A744]/20 text-[#D6A744]'
                  : 'bg-white/10 text-white'
              }`}>
                {task.status}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#171821] border border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] text-[#8E9099]">Priority</span>
              <span 
                className="text-xs font-semibold px-2 py-0.5 rounded-full border"
                style={{ 
                  color: priorityColor,
                  borderColor: `${priorityColor}40`,
                  backgroundColor: `${priorityColor}15`
                }}
              >
                {task.priority}
              </span>
            </div>
          </div>

          {/* Delete Confirmation Box */}
          {showConfirmDelete ? (
            <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 space-y-3">
              <p className="text-xs text-red-200 font-medium">
                Are you sure you want to delete this event? This will permanently remove it from the database.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowConfirmDelete(false)}
                  className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-medium text-white hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDelete(task.id);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-full bg-red-500 hover:bg-red-600 text-xs font-bold text-white shadow-md shadow-red-500/20"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          ) : (
            /* Action Buttons */
            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                onClick={handleCompleteClick}
                className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-full font-semibold text-xs transition-all ${
                  task.status === 'Completed'
                    ? 'bg-white/10 hover:bg-white/15 text-white'
                    : 'bg-[#65C69A] hover:bg-[#59B88D] text-[#0A0B0E] shadow-md shadow-[#65C69A]/20'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                <span>{task.status === 'Completed' ? 'Mark Incomplete' : 'Mark Completed'}</span>
              </button>

              <button
                onClick={() => onEdit(task)}
                className="p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[#CACCD4] hover:text-white transition-colors"
                title="Edit Task"
              >
                <Edit className="w-4 h-4" />
              </button>

              <button
                onClick={() => setShowConfirmDelete(true)}
                className="p-2.5 rounded-full bg-white/[0.06] hover:bg-red-500/20 text-[#8E9099] hover:text-[#E57575] transition-colors"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
