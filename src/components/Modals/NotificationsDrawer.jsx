import React from 'react';
import { X, Bell, Clock, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';

export default function NotificationsDrawer({
  isOpen,
  onClose,
  notifications,
  onDismiss,
  onClearAll
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-sm bg-[#14151B] border-l border-white/[0.08] p-6 shadow-2xl flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-white/[0.06]">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-[#D6A744]/20 flex items-center justify-center text-[#D6A744]">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Notifications</h3>
                  <p className="text-[11px] text-[#8E9099]">Academic deadlines & alerts</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#8E9099] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="mt-5 space-y-3 overflow-y-auto max-h-[70vh] pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-10 h-10 text-[#65C69A] mx-auto opacity-70 mb-2" />
                  <p className="text-xs font-medium text-white">All Caught Up!</p>
                  <p className="text-[11px] text-[#8E9099] mt-1">No pending urgent alerts</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-2xl bg-[#1A1C24] border border-white/[0.05] hover:border-white/10 transition-colors relative group"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-semibold text-[#D6A744] uppercase tracking-wider">
                        {n.course}
                      </span>
                      <span className="text-[10px] text-[#7C808E]">{n.time}</span>
                    </div>
                    <p className="text-xs font-semibold text-white mt-1.5 leading-snug">
                      {n.title}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] text-[#65C69A] flex items-center gap-1 font-medium">
                        <Clock className="w-3 h-3" /> Due Soon
                      </span>
                      <button
                        onClick={() => onDismiss(n.id)}
                        className="text-[10px] text-[#8E9099] hover:text-white transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {notifications.length > 0 && (
            <div className="pt-4 border-t border-white/[0.06] flex justify-end">
              <button
                onClick={onClearAll}
                className="text-xs font-medium text-[#8E9099] hover:text-[#E57575] transition-colors"
              >
                Clear all notifications
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

