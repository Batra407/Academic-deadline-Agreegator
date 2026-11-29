import React from 'react';
import { motion } from 'framer-motion';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Bell,
  Plus,
  ChevronDown,
  BookOpen,
  Settings,
  LogOut,
  LogIn,
  Command as CommandIcon,
  LayoutDashboard,
  Calendar,
  FolderKanban,
  Target,
  BarChart3,
} from 'lucide-react';
import { Button } from './ui/Button';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'planner', label: 'Planner', icon: Calendar },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Header({
  activeTab,
  setActiveTab,
  user,
  unreadCount,
  onOpenNotifications,
  onOpenAddTask,
  onOpenAddCourse,
  onOpenCustomize,
  onOpenAuth,
  onLogout,
  onOpenCommandPalette,
}) {
  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0A0A0C]/80 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left: Gold "D" Mark + Page Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 group rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C044]"
            title="Academic Deadline Aggregator"
          >
            <div className="relative w-8 h-8 rounded-[8px] flex items-center justify-center bg-gradient-to-br from-[#F5C044] to-[#E8A94C] shadow-[0_0_20px_-4px_rgba(245,192,68,0.45)] group-hover:scale-105 group-active:scale-[0.98] transition-transform">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#0A0A0C] fill-current">
                <path d="M4 3h7c4.418 0 8 3.582 8 8s-3.582 8-8 8H4V3zm4 4v8h3c2.209 0 4-1.791 4-4s-1.791-4-4-4H8z" />
              </svg>
            </div>
            <span className="hidden xl:inline text-sm font-display font-semibold tracking-tight text-[#F5F5F5]">
              Deadline<span className="text-[#F5C044]">.</span>
            </span>
          </button>

          {/* Desktop Navigation with Framer Motion sliding pill */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors active:scale-[0.98] ${
                    isActive ? 'text-[#0A0A0C] font-semibold' : 'text-[#92949C] hover:text-[#F5F5F5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C] shadow-[0_0_16px_-4px_rgba(245,192,68,0.5)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Command Palette, Quick Add, Bell, User Chip */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden sm:flex items-center gap-2 h-8 px-2.5 rounded-[8px] bg-[#131318] hover:bg-[#17171D] border border-white/[0.06] hover:border-white/[0.14] text-xs text-[#92949C] hover:text-[#F5F5F5] transition-all active:scale-[0.98]"
            title="Open Command Palette (⌘K)"
          >
            <CommandIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden lg:inline">Search</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-medium bg-white/[0.05] rounded-[4px] text-[#92949C]">
              ⌘K
            </kbd>
          </button>

          <Button
            variant="secondary"
            size="icon"
            onClick={onOpenAddTask}
            className="h-8 w-8 bg-[#131318] border-white/[0.06] hover:border-[#F5C044]/40 text-[#F5C044]"
            title="Quick Create Event"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
          </Button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative h-8 w-8 rounded-[8px] bg-[#131318] hover:bg-[#17171D] border border-white/[0.06] hover:border-white/[0.14] flex items-center justify-center text-[#92949C] hover:text-[#F5F5F5] transition-all active:scale-[0.98]"
            title="Notifications"
          >
            <Bell className="w-4 h-4" strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#F5C044] text-[#0A0A0C] text-[10px] font-bold tabular-nums flex items-center justify-center ring-2 ring-[#0A0A0C]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 h-8 pl-1.5 pr-2.5 rounded-[8px] bg-[#131318] hover:bg-[#17171D] border border-white/[0.06] hover:border-white/[0.14] transition-all active:scale-[0.98]"
                >
                  <div className="w-5 h-5 rounded-[6px] bg-gradient-to-br from-[#F5C044]/30 to-[#E8A94C]/20 border border-[#F5C044]/40 flex items-center justify-center text-[11px] font-bold text-[#F5C044]">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-[#F5F5F5] max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#92949C]" strokeWidth={1.5} />
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-60 rounded-[12px] bg-[#131318] border border-white/[0.08] p-1.5 shadow-2xl"
                >
                  <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                    <p className="text-xs font-semibold text-[#F5F5F5]">{user.name}</p>
                    <p className="text-[11px] text-[#92949C] truncate">{user.email}</p>
                  </div>

                  <DropdownMenu.Item
                    onSelect={() => setActiveTab('courses')}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.05] cursor-pointer outline-none"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#4ADE80]" strokeWidth={1.5} />
                    Manage Courses
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    onSelect={onOpenAddCourse}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.05] cursor-pointer outline-none"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#F5C044]" strokeWidth={1.5} />
                    Create New Course
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    onSelect={onOpenCustomize}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.05] cursor-pointer outline-none"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#5B8DEF]" strokeWidth={1.5} />
                    Workspace Settings
                  </DropdownMenu.Item>

                  <DropdownMenu.Separator className="h-px bg-white/[0.06] my-1" />

                  <DropdownMenu.Item
                    onSelect={onLogout}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs text-[#F0616D] hover:bg-[#F0616D]/10 cursor-pointer outline-none"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Sign Out
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <Button size="sm" onClick={onOpenAuth} className="h-8">
              <LogIn className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Sign In</span>
            </Button>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0C]/90 backdrop-blur-xl border-t border-white/[0.06] px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-[8px] text-[10px] font-medium transition-colors ${
                isActive ? 'text-[#F5C044]' : 'text-[#92949C]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
