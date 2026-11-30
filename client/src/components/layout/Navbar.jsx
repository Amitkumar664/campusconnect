import React from 'react';
import { Menu, Search, Calendar, ShieldCheck, Command } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onOpenMobileSidebar, onOpenCommandPalette }) => {
  const { user } = useAuth();
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="h-20 px-4 sm:px-8 border-b border-purple-500/20 bg-[#0A081D]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">
      {/* Left: Mobile hamburger & live date/system status */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-purple-500/25 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Live system health beacon */}
        <div className="hidden sm:flex items-center gap-2.5 text-xs text-slate-300 bg-[#161233]/90 px-3.5 py-2 rounded-xl border border-purple-500/25 shadow-inner">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
          </span>
          <span className="font-semibold text-white">{currentDate}</span>
          <span className="text-purple-500/40">•</span>
          <span className="text-[11px] text-cyan-300 font-mono">Live Portal</span>
        </div>
      </div>

      {/* Middle/Right: Quick Search Pill & Notification Dropdown */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Quick Search Trigger Pill */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2 text-xs text-slate-400 bg-[#161233]/90 px-3.5 py-2 rounded-xl border border-purple-500/25 hover:border-cyan-400/60 hover:text-white transition-all cursor-pointer shadow-inner group"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
          <span className="group-hover:text-white transition-colors">Quick search events & tickets...</span>
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-purple-300 bg-[#0E0C22] border border-purple-500/30 rounded-md shadow-sm">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>

        {/* Role badge */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs shadow-sm">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-400">Role:</span>
          <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-cyan-300 capitalize tracking-wide">{user?.role}</span>
        </div>

        {/* In-app Notification Dropdown */}
        <NotificationDropdown />

        {/* User initials bubble with halo */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-purple-500/20">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white font-extrabold text-sm flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-[#0A081D]" />
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-white leading-tight truncate max-w-[120px] tracking-tight">
              {user?.fullName}
            </p>
            <p className="text-[10px] text-cyan-300 font-mono font-medium uppercase tracking-wider mt-0.5">
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
