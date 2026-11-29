import React from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  CheckCircle2,
  Flame,
  Award,
  Plus,
  Edit,
  Trash2,
  Clock,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { EmptyState } from '../ui/EmptyState';

const GOAL_TEMPLATES = [
  { title: 'Complete 12h of Deep Work', description: 'Weekly focused study commitment', icon: Clock },
  { title: 'Finish 5 Upcoming Assignments', description: 'Submit ahead of deadline buffer', icon: CheckCircle2 },
  { title: 'Run 6 Pomodoro Sessions', description: 'Consistent 25-min study blocks', icon: Sparkles },
  { title: 'Complete Course Reading Quota', description: 'Stay ahead on lecture chapters', icon: BookOpen },
];

export default function GoalsPage({
  goals = [],
  onOpenAddGoal,
  onQuickCreateGoal,
  onEditGoal,
  onDeleteGoal,
  onToggleGoal,
}) {
  const completedCount = goals.filter((g) => g.status === 'Completed' || g.progress === 100).length;
  const progressPercent = goals.length > 0 ? Math.round((completedCount / goals.length) * 100) : 0;

  const handleToggle = (goal) => {
    const isNowCompleted = goal.status !== 'Completed' && goal.progress < 100;
    if (isNowCompleted) {
      confetti({
        particleCount: 45,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#F5C044', '#4ADE80'],
      });
    }
    onToggleGoal(goal.id, isNowCompleted ? 'Completed' : 'In Progress', isNowCompleted ? 100 : 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#F5F5F5] tracking-tight">
            Academic Goals & Streaks
          </h1>
          <p className="text-xs text-[#92949C] mt-1">
            Set weekly study targets, build consistency streaks, and celebrate milestones
          </p>
        </div>

        <Button variant="primary" onClick={onOpenAddGoal}>
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Set a Goal</span>
        </Button>
      </div>

      {/* Summary Header: Completion Ring + Streak Counter + Best Week Badge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-[#92949C]">Weekly Completion</span>
            <div className="text-2xl font-display font-bold text-[#F5F5F5] mt-1 tabular-nums">
              <AnimatedNumber value={completedCount} /> / {goals.length}
            </div>
            <p className="text-[11px] text-[#92949C] mt-1">Targets achieved</p>
          </div>
          <ProgressRing
            progress={progressPercent}
            size={64}
            strokeWidth={5}
            color="#4ADE80"
            labelClassName="text-xs font-bold text-[#F5F5F5]"
          />
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-[#92949C]">Active Streak</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-display font-bold text-[#F5C044] tabular-nums">
                <AnimatedNumber value={completedCount > 0 ? completedCount * 2 : 0} />
              </span>
              <span className="text-xs text-[#92949C]">days</span>
            </div>
            <p className="text-[11px] text-[#92949C] mt-1">Keep completing goals daily</p>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[#F5C044]/15 border border-[#F5C044]/30 flex items-center justify-center text-[#F5C044]">
            <Flame className="w-5 h-5" strokeWidth={1.5} />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-[#92949C]">Best Week</span>
            <div className="mt-1.5">
              <Badge variant={progressPercent >= 75 ? 'gold' : 'neutral'}>
                {progressPercent >= 75 ? 'Peak Momentum' : 'Building Rhythm'}
              </Badge>
            </div>
            <p className="text-[11px] text-[#92949C] mt-1.5 tabular-nums">
              {progressPercent}% goal completion rate
            </p>
          </div>
          <div className="w-11 h-11 rounded-[12px] bg-[#C084FC]/15 border border-[#C084FC]/30 flex items-center justify-center text-[#C084FC]">
            <Award className="w-5 h-5" strokeWidth={1.5} />
          </div>
        </Card>
      </div>

      {/* Quick Goal Templates */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#92949C] mb-3">
          Quick Goal Templates
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {GOAL_TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <button
                key={tpl.title}
                type="button"
                onClick={() => onQuickCreateGoal?.(tpl)}
                className="p-3.5 rounded-[12px] bg-[#131318] hover:bg-[#17171D] border border-white/[0.06] hover:border-[#F5C044]/40 text-left transition-all active:scale-[0.98] flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-[8px] bg-[#F5C044]/10 border border-[#F5C044]/20 flex items-center justify-center text-[#F5C044] flex-shrink-0">
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F5F5F5] truncate">{tpl.title}</p>
                  <p className="text-[11px] text-[#92949C] mt-0.5 line-clamp-1">{tpl.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Goals List */}
      <Card raised className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-display font-semibold text-[#F5F5F5]">
            Your Goals ({goals.length})
          </h3>
        </div>

        {goals.length === 0 ? (
          <EmptyState
            compact
            icon={Target}
            title="No weekly goals set yet"
            description="Pick a template above or create a custom academic target to start your streak."
            ctaLabel="Set your first goal"
            onAction={onOpenAddGoal}
          />
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const isCompleted = goal.status === 'Completed' || goal.progress === 100;
              return (
                <div
                  key={goal.id}
                  className={`p-4 rounded-[12px] bg-[#17171D] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCompleted ? 'border-[#4ADE80]/25 opacity-75' : 'border-white/[0.06] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggle(goal)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
                        isCompleted
                          ? 'bg-[#4ADE80] text-[#0A0A0C]'
                          : 'border border-white/25 hover:border-[#F5C044]'
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="w-4 h-4" strokeWidth={2} />}
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${isCompleted ? 'line-through text-[#92949C]' : 'text-[#F5F5F5]'}`}>
                          {goal.title}
                        </p>
                        <Flame className="w-3.5 h-3.5 text-[#F5C044]" strokeWidth={1.5} />
                      </div>
                      {goal.description && (
                        <p className="text-xs text-[#92949C] mt-0.5">{goal.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-32">
                      <div className="flex justify-between text-[11px] text-[#92949C] mb-1 tabular-nums">
                        <span>Progress</span>
                        <span className="text-[#F5F5F5] font-medium">{goal.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${goal.progress}%` }}
                          transition={{ duration: 0.5 }}
                          className="h-full rounded-full bg-gradient-to-r from-[#F5C044] to-[#4ADE80]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditGoal(goal)}
                        className="p-1.5 rounded-[8px] text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.06]"
                      >
                        <Edit className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete goal "${goal.title}"?`)) {
                            onDeleteGoal(goal.id);
                          }
                        }}
                        className="p-1.5 rounded-[8px] text-[#92949C] hover:text-[#F0616D] hover:bg-[#F0616D]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
