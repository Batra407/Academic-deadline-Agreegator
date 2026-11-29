import React, { useState } from 'react';
import { X, Target, Sparkles } from 'lucide-react';

export default function AddGoalModal({ isOpen, onClose, onSave, initialData = null }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [targetDate, setTargetDate] = useState(initialData?.targetDate ? initialData.targetDate.split('T')[0] : '');
  const [progress, setProgress] = useState(initialData?.progress || 0);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onSave({
        ...(initialData && { id: initialData.id }),
        title: title.trim(),
        description: description.trim() || null,
        targetDate: targetDate ? new Date(targetDate).toISOString() : null,
        progress: Number(progress),
        status: Number(progress) === 100 ? 'completed' : 'in_progress',
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#14151B] border border-white/[0.1] shadow-2xl p-7 overflow-hidden">
        {/* Glow corner */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#D6A744]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D6A744]/20 border border-[#D6A744]/30 flex items-center justify-center text-[#D6A744]">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">
              {initialData ? 'Edit Academic Goal' : 'Set New Academic Goal'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#8E9099] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Goal Description
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Maintain 3.85 GPA this quarter"
              className="w-full px-4 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Target Deadline (Optional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-[#8E9099]">
                Current Progress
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
              {loading ? 'Saving...' : initialData ? 'Update Goal' : 'Save Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

