import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  Code2,
  Trophy,
  Video,
  Ticket,
  CalendarCheck,
  BarChart3,
  QrCode,
  Users,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Compass,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (user?.role === 'admin') {
      return [
        { name: 'AI Analytics', path: '/admin/analytics', icon: BarChart3, badge: 'Soon' },
        { name: 'Admin Overview', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Event Management', path: '/admin/events', icon: Calendar },
        { name: 'Hackathon Desk', path: '/admin/hackathons', icon: Code2 },
        { name: 'Sports Tournaments', path: '/admin/sports', icon: Trophy },
        { name: 'Door Check-In Desk', path: '/admin/ticket-verification', icon: QrCode, badge: 'Soon' },
        { name: 'Master Bookings', path: '/admin/bookings', icon: Ticket },
        { name: 'User Directory', path: '/admin/users', icon: Users },
        { name: 'Broadcasts & Notices', path: '/admin/notifications', icon: Bell },
        { name: 'Account Settings', path: '/profile', icon: Settings }
      ];
    }

    // Default: Student Portal
    return [
      { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
      { name: 'Events', path: '/student/events', icon: Compass },
      { name: 'Hackathon Hub', path: '/student/hackathons', icon: Code2 },
      { name: 'Sports Hub', path: '/student/sports', icon: Trophy },
      { name: 'Virtual Events', path: '/student/virtual', icon: Video },
      { name: 'My Bookings', path: '/student/my-bookings', icon: CalendarCheck },
      { name: 'My Digital Tickets', path: '/student/my-tickets', icon: Ticket, highlight: true },
      { name: 'Profile & Settings', path: '/profile', icon: Settings }
    ];
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md lg:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-[#0A081D]/95 backdrop-blur-2xl border-r border-purple-500/20 transition-all duration-300 shadow-[8px_0_35px_rgba(0,0,0,0.8)] ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-purple-500/20 bg-[#0A081D]/90">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src="/campus-icon-transparent.png"
              alt="CampusConnect"
              className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(6,182,212,0.5)] flex-shrink-0"
            />
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-1 uppercase">
                  CAMPUS<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] via-[#38BDF8] to-[#06B6D4]">CONNECT</span>
                </span>
                <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400/80 font-semibold">
                  {user?.role === 'admin' ? 'Admin Suite' : 'Student Portal'}
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-[#161233] hover:bg-purple-500/20 hover:text-cyan-300 text-slate-400 items-center justify-center transition-all border border-purple-500/30"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white shadow-[0_4px_20px_rgba(124,58,237,0.45)]'
                    : link.highlight
                    ? 'text-cyan-300 bg-[#161233]/70 hover:bg-[#1C1842] hover:text-white border border-cyan-400/30'
                    : 'text-slate-400 hover:text-white hover:bg-[#161233]/80 hover:border hover:border-purple-500/20'
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-white' : link.highlight ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-400'
                  }`}
                />
                {!isCollapsed && (
                  <span className="truncate flex-1 tracking-tight">{link.name}</span>
                )}
                {!isCollapsed && link.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {link.badge}
                  </span>
                )}

                {/* Collapsed Tooltip */}
                {isCollapsed && (
                  <div className="fixed left-24 px-3 py-1.5 bg-[#161233] text-white text-xs rounded-md shadow-xl border border-purple-500/30 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                    {link.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Card & Logout */}
        <div className="p-3 border-t border-purple-500/20 bg-[#070512]">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#161233]/90 border border-purple-500/25 mb-2 shadow-inner">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white font-bold text-sm flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] flex-shrink-0">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-semibold text-white truncate tracking-tight">
                  {user?.fullName}
                </span>
                <span className="text-[10px] text-cyan-300 font-mono uppercase tracking-wider font-semibold">
                  {user?.role}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors group cursor-pointer"
          >
            <LogOut className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
