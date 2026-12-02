import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Calendar,
  Ticket,
  BarChart3,
  QrCode,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Download,
  Code2,
  Trophy,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { analyticsAPI, eventAPI, bookingAPI } from '../../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [kpis, setKpis] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminOverview = async () => {
      try {
        setLoading(true);
        const [overviewRes, bookingsRes, eventsRes] = await Promise.all([
          analyticsAPI.getOverview(),
          bookingAPI.getAll({ limit: 6 }),
          eventAPI.getAll({ limit: 5 })
        ]);

        if (overviewRes.data.success) {
          setKpis(overviewRes.data.kpis);
        }
        if (bookingsRes.data.success) {
          setRecentBookings(bookingsRes.data.bookings || []);
        }
        if (eventsRes.data.success) {
          setUpcomingEvents(eventsRes.data.events || []);
        }
      } catch (err) {
        console.error('Failed to load admin overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminOverview();
  }, []);

  const handleExportCSV = async () => {
    try {
      const res = await analyticsAPI.exportCSV('bookings');
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'campusconnect_bookings.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export CSV report');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner with Cyber Illustration */}
      <div className="relative overflow-hidden rounded-[28px] border border-purple-500/25 bg-[#0D0B1E] shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 group">
        {/* Background Graphic matching Login & Landing */}
        <div
          className="absolute inset-0 bg-cover bg-right sm:bg-center opacity-30 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
          style={{ backgroundImage: `url('/login-illustration.png')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070512] via-[#070512]/95 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070512]/90 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161233]/90 text-xs font-semibold text-cyan-300 mb-2 border border-cyan-400/40 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
            <span>Campus Operations Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            Executive Admin Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#A19BB5] mt-1 max-w-xl">
            Real-time management for college concerts, hackathons, athletic tournaments, ticket inventory, door check-ins and AI analytics.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 relative z-10">
          <button
            onClick={() => navigate('/admin/events')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Create Event</span>
          </button>
          <button
            onClick={() => navigate('/admin/ticket-verification')}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Door Check-In Desk</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-[#161233]/90 hover:bg-[#1E1945] text-white text-xs font-semibold border border-purple-500/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Registered Students</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-display font-bold text-white mt-2">
            {kpis?.totalStudents || 0}
          </h3>
          <p className="text-[11px] text-emerald-400 mt-1 font-medium">Active campus accounts</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Campus Events</span>
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-display font-bold text-white mt-2">
            {kpis?.totalEvents || 0}
          </h3>
          <p className="text-[11px] text-cyan-400 mt-1 font-medium">
            {kpis?.upcomingEvents || 0} upcoming & open
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Tickets Issued</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-display font-bold text-white mt-2">
            {kpis?.totalBookings || 0}
          </h3>
          <p className="text-[11px] text-emerald-400 mt-1 font-medium">
            {kpis?.overallUtilization || 0}% avg capacity fill
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Door Check-In Turnout</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-display font-bold text-white mt-2">
            {kpis?.totalCheckedIn || 0}
          </h3>
          <p className="text-[11px] text-amber-400 mt-1 font-medium">
            {kpis?.checkInRate || 0}% verified attendees
          </p>
        </div>
      </div>

      {/* Secondary Quick Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#161233]/90 border border-purple-500/20 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-[11px] text-slate-400">Active Hackathons</span>
            <p className="text-lg font-bold text-white mt-0.5">{kpis?.activeHackathons || 0}</p>
          </div>
          <Code2 className="w-5 h-5 text-cyan-400" />
        </div>

        <div className="p-4 rounded-xl bg-[#161233]/90 border border-purple-500/20 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-[11px] text-slate-400">Sports Tournaments</span>
            <p className="text-lg font-bold text-white mt-0.5">{kpis?.liveSports || 0}</p>
          </div>
          <Trophy className="w-5 h-5 text-amber-400" />
        </div>

        <div className="p-4 rounded-xl bg-[#161233]/90 border border-purple-500/20 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-[11px] text-slate-400">Sold-Out Events</span>
            <p className="text-lg font-bold text-white mt-0.5">{kpis?.soldOutEvents || 0}</p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        </div>

        <div className="p-4 rounded-xl bg-[#161233]/90 border border-purple-500/20 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-[11px] text-slate-400">Teams Formed</span>
            <p className="text-lg font-bold text-white mt-0.5">{kpis?.totalTeams || 0}</p>
          </div>
          <Users className="w-5 h-5 text-purple-400" />
        </div>
      </div>

      {/* Main Grid: Recent Bookings & Upcoming Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Registrations Table */}
        <div className="lg:col-span-2 rounded-[24px] bg-[#0E0C22]/90 border border-purple-500/20 overflow-hidden shadow-xl flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-purple-500/20 bg-[#161233] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-cyan-400" />
                  <span>Recent Ticket Bookings</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Live stream of incoming participant registrations</p>
              </div>

              <button
                onClick={() => navigate('/admin/bookings')}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                View All Bookings →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#070512] text-slate-400 uppercase text-[10px] tracking-wider border-b border-purple-500/20">
                  <tr>
                    <th className="py-3 px-4">Ticket Code</th>
                    <th className="py-3 px-4">Attendee</th>
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Door Check-In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/15">
                  {recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No bookings recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((b) => (
                      <tr key={b._id} className="hover:bg-purple-500/10 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">
                          {b.ticketCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-white">{b.attendeeDetails?.fullName || b.user?.fullName}</p>
                          <p className="text-[10px] text-slate-400">{b.attendeeDetails?.studentOrEmployeeId || b.user?.studentOrEmployeeId}</p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                          {b.event?.title}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                              b.checkInStatus === 'checked_in'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#161233] text-slate-400 border border-purple-500/20'
                            }`}
                          >
                            {b.checkInStatus === 'checked_in' ? 'Verified' : 'Unchecked'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analytics & Predictions Shortcut Card */}
        <div className="space-y-4">
          <div className="p-6 rounded-[24px] bg-gradient-to-br from-[#161233] to-[#0E0C22] border border-cyan-400/30 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Sparkles className="w-4 h-4 text-pink-500" />
              <span>Scikit-Learn Predictive Model</span>
            </div>
            <h3 className="text-lg font-bold text-white">AI Event Turnout Forecasting</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Regression modeling analyzes historical turnout across technical, cultural, and athletic tracks to forecast exact capacity demands.
            </p>

            <button
              onClick={() => navigate('/admin/analytics')}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Open Analytics Engine</span>
            </button>
          </div>

          <div className="p-5 rounded-[24px] bg-[#0E0C22]/90 border border-purple-500/20 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Quick Actions</h4>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/admin/ticket-verification')}
                className="w-full p-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] text-left text-xs font-medium text-white flex items-center justify-between transition-colors border border-purple-500/20 cursor-pointer"
              >
                <span>Door Staff Check-In Scanner</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
              <button
                onClick={() => navigate('/admin/hackathons')}
                className="w-full p-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] text-left text-xs font-medium text-white flex items-center justify-between transition-colors border border-purple-500/20 cursor-pointer"
              >
                <span>Review Hackathon Submissions</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
              <button
                onClick={() => navigate('/admin/notifications')}
                className="w-full p-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] text-left text-xs font-medium text-white flex items-center justify-between transition-colors border border-purple-500/20 cursor-pointer"
              >
                <span>Broadcast Event Announcement</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
