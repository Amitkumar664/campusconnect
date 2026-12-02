import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, ShieldCheck, LogOut, User, ChevronDown, Camera } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { useAuth } from '../../context/AuthContext';

const DefaultStudentAvatar = ({ className = 'w-9 h-9' }) => (
  <div
    className={`${className} rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] overflow-hidden`}
  >
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full p-1"
    >
      <circle cx="18" cy="13" r="6" fill="white" fillOpacity="0.92" />
      <path
        d="M7 31C7 24.9249 11.9249 20 18 20C24.0751 20 29 24.9249 29 31"
        fill="white"
        fillOpacity="0.88"
      />
    </svg>
  </div>
);

const Navbar = ({ onOpenMobileSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  };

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

      {/* Right: Role badge (Admin only), Notifications, Student Profile Pic + Name & Sign Out */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Role badge (hidden in student portal) */}
        {user?.role && user?.role !== 'student' && (
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs shadow-sm">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-400">Role:</span>
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-cyan-300 capitalize tracking-wide">{user?.role}</span>
          </div>
        )}

        {/* In-app Notification Dropdown */}
        <NotificationDropdown />

        {/* Student Profile Pic + Name Pill & Dropdown */}
        <div className="relative pl-2.5 sm:pl-3 border-l border-purple-500/20" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-[#161233]/90 border border-transparent hover:border-purple-500/30 transition-all cursor-pointer group"
          >
            <div className="relative shrink-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.fullName || 'Student Profile'}
                  className="w-9 h-9 rounded-xl object-cover border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                />
              ) : (
                <DefaultStudentAvatar className="w-9 h-9" />
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-[#0A081D]" />
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-tight truncate max-w-[130px] tracking-tight">
                {user?.fullName}
              </p>
              {user?.role !== 'student' ? (
                <p className="text-[10px] text-cyan-300 font-mono font-medium uppercase tracking-wider mt-0.5">
                  {user?.role}
                </p>
              ) : user?.department ? (
                <p className="text-[10px] text-cyan-300/80 font-mono font-medium truncate max-w-[130px] mt-0.5">
                  {user?.department}
                </p>
              ) : null}
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-transform duration-200 hidden sm:block ${
                profileMenuOpen ? 'rotate-180 text-cyan-400' : ''
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {profileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-[#0E0C22]/98 backdrop-blur-2xl border border-purple-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-2 z-50"
              >
                <div className="px-3 py-2.5 border-b border-purple-500/20 mb-1.5 flex items-center gap-2.5">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user?.fullName}
                      className="w-9 h-9 rounded-xl object-cover border border-cyan-400/40 shrink-0"
                    />
                  ) : (
                    <DefaultStudentAvatar className="w-9 h-9 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{user?.fullName}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:bg-purple-500/15 hover:text-white transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span>Profile & Photo Settings</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer mt-0.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
