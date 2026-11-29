import React, { useState, useMemo, useEffect } from 'react';
import { ExternalLink, Calendar as CalendarIcon, Flame, Trophy, RefreshCw } from 'lucide-react';

function GithubIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function ActivityHeatmap({ activityMap = {}, initialGithubUser = 'forresttindall' }) {
  const [source, setSource] = useState('academic'); // 'academic' | 'github'
  const [githubUser, setGithubUser] = useState(initialGithubUser);
  const [githubInput, setGithubInput] = useState(initialGithubUser);
  const [githubData, setGithubData] = useState(null);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState(null);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Fetch GitHub contributions if user selects GitHub source
  useEffect(() => {
    if (source !== 'github' || !githubUser) return;
    let isCancelled = false;
    async function fetchGithubActivity() {
      setGithubLoading(true);
      setGithubError(null);
      try {
        const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(githubUser)}?y=last`);
        if (!res.ok) throw new Error('GitHub profile not found or rate-limited');
        const json = await res.json();
        if (!isCancelled && json.contributions) {
          // Map to date -> count dictionary
          const map = {};
          json.contributions.forEach(item => {
            map[item.date] = item.count;
          });
          setGithubData({
            map,
            total: json.total?.lastYear || json.contributions.reduce((acc, c) => acc + c.count, 0)
          });
        }
      } catch (err) {
        if (!isCancelled) {
          setGithubError(err.message || 'Could not fetch GitHub activity');
        }
      } finally {
        if (!isCancelled) setGithubLoading(false);
      }
    }
    fetchGithubActivity();
    return () => { isCancelled = true; };
  }, [source, githubUser]);

  // Active activity map based on source
  const activeMap = useMemo(() => {
    if (source === 'github' && githubData?.map) {
      return githubData.map;
    }
    return activityMap || {};
  }, [source, githubData, activityMap]);

  // Generate 52 weeks grid aligned to Sunday -> Saturday
  const { weeksData, monthLabels, stats } = useMemo(() => {
    const totalWeeks = 52;
    const now = new Date();
    
    // Find the end date (the coming Saturday or today aligned)
    const endDate = new Date(now);
    const dayOfWeek = endDate.getDay(); // 0 is Sunday, 6 is Saturday
    endDate.setDate(endDate.getDate() + (6 - dayOfWeek)); // Align to Saturday
    
    // Start date 52 weeks ago on Sunday
    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalWeeks * 7 - 1));

    const weeks = [];
    const months = [];
    let lastMonth = -1;
    let totalCount = 0;
    let activeDaysCount = 0;
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;

    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let w = 0; w < totalWeeks; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const dateObj = new Date(startDate);
        dateObj.setDate(startDate.getDate() + (w * 7 + d));
        const dateKey = dateObj.toISOString().split('T')[0];
        const isFuture = dateObj > now;
        const count = isFuture ? 0 : (activeMap[dateKey] || 0);

        if (!isFuture) {
          totalCount += count;
          if (count > 0) {
            activeDaysCount++;
            tempStreak++;
            if (tempStreak > maxStreak) maxStreak = tempStreak;
          } else {
            tempStreak = 0;
          }
        }

        // Color level calculation: 0 = none, 1-4 = increasing density
        let level = 0;
        if (count > 0) {
          if (count >= 5) level = 4;
          else if (count >= 3) level = 3;
          else if (count >= 2) level = 2;
          else level = 1;
        }

        days.push({
          date: dateKey,
          dateObj,
          dayOfWeek: d,
          weekIndex: w,
          count,
          level,
          isFuture
        });
      }

      // Check if this week contains the start of a new month
      const midWeekDate = days[3].dateObj;
      const monthIdx = midWeekDate.getMonth();
      if (monthIdx !== lastMonth && w < totalWeeks - 2) {
        months.push({
          label: shortMonths[monthIdx],
          weekIndex: w
        });
        lastMonth = monthIdx;
      }

      weeks.push(days);
    }

    // Compute current active streak ending today
    let checkDate = new Date(now);
    let streak = 0;
    while (true) {
      const key = checkDate.toISOString().split('T')[0];
      if (activeMap[key] && activeMap[key] > 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If today has 0, check if yesterday had activity
        if (streak === 0 && checkDate.toDateString() === now.toDateString()) {
          checkDate.setDate(checkDate.getDate() - 1);
          const yKey = checkDate.toISOString().split('T')[0];
          if (activeMap[yKey] && activeMap[yKey] > 0) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
            continue;
          }
        }
        break;
      }
    }
    currentStreak = streak;

    return {
      weeksData: weeks,
      monthLabels: months,
      stats: {
        totalCount: source === 'github' && githubData?.total !== undefined ? githubData.total : totalCount,
        activeDays: activeDaysCount,
        currentStreak,
        maxStreak
      }
    };
  }, [activeMap, source, githubData]);

  // Color mappings matching exact reference screenshot (charcoal base with vivid emerald matrix)
  const cellStyles = [
    'bg-[#181A20] border-[#22252E] hover:border-[#383D4A]', // Level 0 (visible dark tile matrix)
    'bg-[#0E4429] border-[#166534] hover:border-[#22c55e]', // Level 1
    'bg-[#15803D] border-[#16A34A] hover:border-[#4ade80]', // Level 2
    'bg-[#22C55E] border-[#4ADE80] hover:border-[#86efac]', // Level 3
    'bg-[#4ADE80] border-[#86EFAC] hover:border-white shadow-[0_0_8px_rgba(74,222,128,0.4)]' // Level 4
  ];

  return (
    <div className="w-full rounded-[28px] bg-[#101115] border border-white/[0.08] shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-6 sm:p-7 relative overflow-hidden transition-all duration-300">
      
      {/* Top Header / Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1A1C23] border border-white/10 flex items-center justify-center text-[#65C69A]">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#F5F5F5] tracking-wide flex items-center gap-2">
                Activity Calendar
                <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-[#1A1C23] text-[#92949C] border border-white/5">
                  {stats.totalCount} {source === 'academic' ? 'academic tasks & sessions' : 'contributions'} in past year
                </span>
              </h3>
              <p className="text-xs text-[#8E9099] mt-0.5">
                {source === 'academic' 
                  ? 'Real activity derived from submitted assignments, tasks, and completed focus sessions'
                  : `Real GitHub commit and pull request history for @${githubUser}`}
              </p>
            </div>
          </div>
        </div>

        {/* Source Toggle Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center p-1 rounded-xl bg-[#16171D] border border-white/[0.06]">
            <button
              onClick={() => setSource('academic')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                source === 'academic'
                  ? 'bg-[#22242D] text-[#65C69A] shadow-sm font-semibold'
                  : 'text-[#8E9099] hover:text-white'
              }`}
            >
              Academic Work
            </button>
            <button
              onClick={() => setSource('github')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                source === 'github'
                  ? 'bg-[#22242D] text-[#65C69A] shadow-sm font-semibold'
                  : 'text-[#8E9099] hover:text-white'
              }`}
            >
              <GithubIcon className="w-3.5 h-3.5" />
              GitHub
            </button>
          </div>

          {source === 'github' && (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={githubInput}
                onChange={(e) => setGithubInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setGithubUser(githubInput.trim());
                }}
                placeholder="Username"
                className="w-28 px-2.5 py-1.5 rounded-lg bg-[#16171D] border border-white/10 text-xs text-white placeholder-[#5E626E] focus:outline-none focus:border-[#65C69A]"
              />
              <button
                onClick={() => setGithubUser(githubInput.trim())}
                disabled={githubLoading}
                className="p-1.5 rounded-lg bg-[#1E2028] hover:bg-[#282B36] border border-white/10 text-white transition-colors"
                title="Refresh GitHub contributions"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${githubLoading ? 'animate-spin text-[#65C69A]' : 'text-[#8E9099]'}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Summary Pill Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="px-4 py-2.5 rounded-2xl bg-[#14151B] border border-white/[0.05] flex items-center justify-between">
          <span className="text-[11px] text-[#8E9099]">Total Logged</span>
          <span className="text-sm font-semibold text-white">{stats.totalCount}</span>
        </div>
        <div className="px-4 py-2.5 rounded-2xl bg-[#14151B] border border-white/[0.05] flex items-center justify-between">
          <span className="text-[11px] text-[#8E9099]">Active Days</span>
          <span className="text-sm font-semibold text-[#65C69A]">{stats.activeDays}</span>
        </div>
        <div className="px-4 py-2.5 rounded-2xl bg-[#14151B] border border-white/[0.05] flex items-center justify-between">
          <span className="text-[11px] text-[#8E9099] flex items-center gap-1">
            <Flame className="w-3 h-3 text-[#E8B45C]" /> Current Streak
          </span>
          <span className="text-sm font-semibold text-[#E8B45C]">{stats.currentStreak} d</span>
        </div>
        <div className="px-4 py-2.5 rounded-2xl bg-[#14151B] border border-white/[0.05] flex items-center justify-between">
          <span className="text-[11px] text-[#8E9099] flex items-center gap-1">
            <Trophy className="w-3 h-3 text-[#D6A744]" /> Best Streak
          </span>
          <span className="text-sm font-semibold text-[#D6A744]">{stats.maxStreak} d</span>
        </div>
      </div>

      {/* GitHub Error Notice if any */}
      {source === 'github' && githubError && (
        <div className="mb-4 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center justify-between">
          <span>Failed to load GitHub activity for "{githubUser}". Check username or try again.</span>
          <button 
            onClick={() => setSource('academic')}
            className="text-[11px] underline ml-2 hover:text-white"
          >
            Switch to Academic
          </button>
        </div>
      )}

      {/* Heatmap Card Inner Viewport */}
      <div className="relative overflow-x-auto pb-2 select-none flex justify-center">
        <div className="inline-block min-w-[770px] px-2">
          
          {/* Months Header row */}
          <div className="relative h-5 mb-1.5 ml-8 text-[11px] font-medium text-[#7E828D]">
            {monthLabels.map((m, idx) => (
              <span
                key={idx}
                className="absolute text-left"
                style={{ left: `${m.weekIndex * 14}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* Matrix Area: Left Day Labels + 52 Week Columns */}
          <div className="flex items-start">
            {/* Days on left: Sun=0 (hidden), Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6 */}
            <div className="flex flex-col h-[98px] justify-between text-[10px] font-medium text-[#7E828D] pr-2.5 select-none pt-[12px] pb-[12px]">
              <span className="leading-none">Mon</span>
              <span className="leading-none">Wed</span>
              <span className="leading-none">Fri</span>
            </div>

            {/* 52 Week Columns */}
            <div className="flex gap-[3px]">
              {weeksData.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((cell, dIdx) => {
                    const styleClass = cellStyles[cell.level];
                    return (
                      <div
                        key={dIdx}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                          setHoveredCell(cell);
                        }}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`w-[11px] h-[11px] rounded-[2.5px] border transition-all duration-150 cursor-pointer ${styleClass} ${
                          cell.isFuture ? 'opacity-30 cursor-default' : 'hover:scale-125 hover:z-20'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend Row: Less ▪ ▪ ▪ ▪ ▪ More */}
          <div className="flex items-center justify-center space-x-2 text-[11px] font-medium text-[#7E828D] mt-5">
            <span>Less</span>
            <div className="flex items-center space-x-1">
              {cellStyles.map((style, idx) => (
                <span
                  key={idx}
                  className={`w-[11px] h-[11px] rounded-[2.5px] border ${style.split(' ')[0]} ${style.split(' ')[1]}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>

        </div>
      </div>

      {/* Reference Attribution / Link at bottom as shown in screenshot */}
      <div className="mt-4 pt-3 border-t border-white/[0.04] flex items-center justify-center text-[11px] text-[#5E626E]">
        <a
          href="https://github.com/forresttindall/GitHub-Activity-Calendar"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 hover:text-[#92949C] transition-colors"
        >
          <span>github.com · GitHub - forresttindall/GitHub-Activity-Calendar</span>
          <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
        </a>
      </div>

      {/* Floating Hover Tooltip */}
      {hoveredCell && (
        <div 
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 px-3 py-1.5 rounded-xl bg-[#181A22] border border-white/10 text-xs text-white shadow-2xl backdrop-blur-md transition-opacity"
          style={{ top: `${tooltipPos.y - 8}px`, left: `${tooltipPos.x}px` }}
        >
          <div className="font-semibold flex items-center gap-1.5">
            <span className={hoveredCell.count > 0 ? 'text-[#65C69A]' : 'text-[#8E9099]'}>
              {hoveredCell.count === 0 ? 'No activity' : `${hoveredCell.count} ${source === 'academic' ? 'tasks & sessions' : 'contributions'}`}
            </span>
          </div>
          <div className="text-[10px] text-[#8E9099] mt-0.5">
            {hoveredCell.dateObj.toLocaleDateString(undefined, {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </div>
        </div>
      )}

    </div>
  );
}