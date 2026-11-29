import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Button } from './ui/Button';

export default function DashboardHeader({
  onAddEvent,
  onCustomize,
  completedCount = 0,
  totalCount = 0,
}) {
  const [bannerVisible, setBannerVisible] = useState(true);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C044] mb-1">
            YOUR DAILY PLAN
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#F5F5F5]">
            Stay on Track Today
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="ghost" onClick={onCustomize}>
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Customize</span>
          </Button>
          <Button variant="primary" onClick={onAddEvent}>
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Add Event</span>
          </Button>
        </div>
      </div>

      {/* Dismissible Motivational Banner */}
      <AnimatePresence>
        {bannerVisible && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-[#131318] border border-white/[0.06] relative overflow-hidden"
          >
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#F5C044] to-[#E8A94C]" />
            <div className="flex items-center gap-3 pl-1">
              <div className="w-8 h-8 rounded-[8px] bg-[#F5C044]/15 border border-[#F5C044]/25 flex items-center justify-center text-[#F5C044] flex-shrink-0">
                <Sparkles className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#F5F5F5]">Keep it going!</p>
                <p className="text-xs text-[#92949C]">
                  {totalCount === 0
                    ? 'Add your first exam, lab, or study block to build momentum for the week.'
                    : completedCount > 0
                    ? `You've completed ${completedCount} of ${totalCount} scheduled deliverables — stay steady.`
                    : `You have ${totalCount} upcoming deliverables queued. Start a focus block to knock one out.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss motivational banner"
              className="w-7 h-7 rounded-[8px] flex items-center justify-center text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.06] transition-colors flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
