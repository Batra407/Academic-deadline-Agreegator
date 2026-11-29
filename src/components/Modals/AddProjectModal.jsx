import React, { useState } from 'react';
import { X, FolderGit2, AlertCircle } from 'lucide-react';

export default function AddProjectModal({
  isOpen,
  onClose,
  onSave,
  courses = [],
  initialData = null,
}) {
  const [projectName, setProjectName] = useState(initialData?.projectName || '');
  const [courseId, setCourseId] = useState(initialData?.courseId || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [startDate, setStartDate] = useState(initialData?.startDate ? initialData.startDate.split('T')[0] : '');
  const [deadline, setDeadline] = useState(initialData?.deadline ? initialData.deadline.split('T')[0] : '');
  const [priority, setPriority] = useState(initialData?.priority || 'Medium');
  const [status, setStatus] = useState(initialData?.status || 'In Progress');
  const [progress, setProgress] = useState(initialData?.progress || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await onSave({
        ...(initialData && { id: initialData.id }),
        projectName: projectName.trim(),
        courseId: courseId ? courseId : null,
        description: description.trim() || null,
        startDate: startDate ? new Date(startDate).toISOString() : null,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        priority,
        status,
        progress: Number(progress) || 0,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#14151B] border border-white/[0.1] shadow-2xl p-7 overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#D6A744]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between pb-5 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D6A744]/20 border border-[#D6A744]/30 flex items-center justify-center text-[#D6A744]">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">
              {initialData ? 'Edit Academic Project' : 'Create Academic Project'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#8E9099] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-[#E57575]/15 border border-[#E57575]/30 text-xs text-[#E57575] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Operating Systems Kernel Simulation"
              className="w-full px-4 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Associated Course
            </label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none cursor-pointer"
            >
              <option value="" className="bg-[#14151B]">Personal / Capstone Project</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#14151B]">
                  {c.courseCode} — {c.courseName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none cursor-pointer"
              >
                <option value="Low" className="bg-[#14151B]">Low</option>
                <option value="Medium" className="bg-[#14151B]">Medium</option>
                <option value="High" className="bg-[#14151B]">High</option>
                <option value="Critical" className="bg-[#14151B]">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none cursor-pointer"
              >
                <option value="Not Started" className="bg-[#14151B]">Not Started</option>
                <option value="In Progress" className="bg-[#14151B]">In Progress</option>
                <option value="Completed" className="bg-[#14151B]">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-[#8E9099]">
                Completion Progress
              </label>
              <span className="text-xs font-bold text-[#D6A744]">{progress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              className="w-full accent-[#D6A744] cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deliverables, repository link, team roles..."
              className="w-full px-4 py-2 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-xs outline-none resize-none transition-colors"
            />
          </div>

          <div className="pt-3 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-[#8E9099] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#D6A744] to-[#F5C767] hover:from-[#E5B650] hover:to-[#FFD680] text-[#0A0B0E] text-xs font-bold shadow-lg shadow-[#D6A744]/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

