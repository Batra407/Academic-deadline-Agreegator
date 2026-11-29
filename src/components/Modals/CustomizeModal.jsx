import React from 'react';
import { X, Check, Sliders, Eye, Sun, Sparkles } from 'lucide-react';

export default function CustomizeModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#14151B] border border-white/[0.1] shadow-2xl p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#343A49] flex items-center justify-center text-white">
              <Sliders className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white">
              Customize Academic Workspace
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#8E9099] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings options */}
        <div className="mt-5 space-y-4">
          <div>
            <span className="text-xs font-semibold text-[#8E9099] uppercase tracking-wider">
              Dashboard Widgets
            </span>
            <div className="mt-2.5 space-y-2">
              {[
                { key: 'showFocusWidget', label: 'Deep Work Time Widget' },
                { key: 'showAttentionWidget', label: 'Attention Quality Widget' },
                { key: 'showStabilityWidget', label: 'Focus Stability Bar Chart' },
                { key: 'showHeatmap', label: 'Annual Activity Heatmap Calendar' }
              ].map((item) => (
                <div 
                  key={item.key}
                  onClick={() => onUpdateSettings({ [item.key]: !settings[item.key] })}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#191B23] border border-white/[0.05] hover:border-white/10 cursor-pointer transition-colors"
                >
                  <span className="text-xs font-medium text-white">{item.label}</span>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                    settings[item.key] ? 'bg-[#D6A744] text-black' : 'bg-white/10 text-transparent'
                  }`}>
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-[#8E9099] uppercase tracking-wider">
              Daily Target Focus Hours
            </span>
            <div className="mt-2 flex gap-2">
              {[2, 3, 4, 5, 6].map((hrs) => (
                <button
                  key={hrs}
                  onClick={() => onUpdateSettings({ targetFocusHours: hrs })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    settings.targetFocusHours === hrs
                      ? 'bg-[#D6A744] text-[#0A0B0E] border-[#D6A744]'
                      : 'bg-[#191B23] text-[#8E9099] border-white/[0.06] hover:text-white'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/[0.06] flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-[#E5E5E5] text-[#0A0B0E] text-xs font-bold transition-all hover:scale-[1.02]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

