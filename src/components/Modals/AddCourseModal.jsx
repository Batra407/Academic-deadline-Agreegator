import React, { useState } from 'react';
import { X, BookOpen, Sparkles, Check } from 'lucide-react';

export default function AddCourseModal({ isOpen, onClose, onSave, initialData = null }) {
  const [courseCode, setCourseCode] = useState(initialData?.courseCode || '');
  const [courseName, setCourseName] = useState(initialData?.courseName || '');
  const [semester, setSemester] = useState(initialData?.semester || 'Fall 2026');
  const [color, setColor] = useState(initialData?.color || '#D6A744');
  const [description, setDescription] = useState(initialData?.description || '');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const colorPresets = [
    { label: 'Amber Gold', hex: '#D6A744' },
    { label: 'Emerald Green', hex: '#65C69A' },
    { label: 'Royal Blue', hex: '#60A5FA' },
    { label: 'Lilac Purple', hex: '#B794F4' },
    { label: 'Coral Rose', hex: '#E57575' },
    { label: 'Bright Amber', hex: '#E8B45C' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseName.trim()) return;

    setLoading(true);
    try {
      await onSave({
        ...(initialData && { id: initialData.id }),
        courseCode: courseCode.trim(),
        courseName: courseName.trim(),
        semester: semester.trim(),
        color,
        description: description.trim() || null,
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
        <div 
          className="absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: `${color}25` }}
        />

        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            <div 
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: color }}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">
              {initialData ? 'Edit Academic Course' : 'Create Academic Course'}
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
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Course Code
              </label>
              <input
                type="text"
                required
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="e.g. CS 107"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
                Course Title
              </label>
              <input
                type="text"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Computer Organization"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Academic Term / Semester
            </label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder="e.g. Fall 2026"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-2">
              Theme Color
            </label>
            <div className="flex gap-2">
              {colorPresets.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform ${
                    color === c.hex ? 'scale-110 ring-2 ring-white/50' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                >
                  {color === c.hex && <Check className="w-4 h-4 text-black stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E9099] mb-1.5">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Instructor, office hours, syllabus details..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B1D25] border border-white/[0.08] focus:border-[#D6A744] text-white text-sm outline-none resize-none transition-colors"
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
              {loading ? 'Saving...' : initialData ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

