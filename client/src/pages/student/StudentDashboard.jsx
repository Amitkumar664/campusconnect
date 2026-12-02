import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Ticket,
  Code2,
  Trophy,
  ArrowRight,
  Sparkles,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { eventAPI, bookingAPI } from '../../services/api';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [eventsRes, bookingsRes] = await Promise.all([
          eventAPI.getAll(),
          bookingAPI.getMy()
        ]);

        if (eventsRes.data.success) {
          setEvents(eventsRes.data.events || []);
        }
        if (bookingsRes.data.success) {
          setMyBookings(bookingsRes.data.bookings || []);
        }
      } catch (err) {
        console.error('Failed to load student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const upcomingConfirmedTickets = myBookings.filter(
    (b) => b.status === 'confirmed' && b.checkInStatus !== 'checked_in'
  );

  const activeHackathons = events.filter((e) => e.eventType === 'hackathon' && e.status !== 'completed');
  const activeSports = events.filter((e) => e.eventType === 'sports' && e.status !== 'completed');

  return (
    <div className="space-y-8">
      {/* Personalized Cyber Concert Welcome Section */}
      <div className="relative overflow-hidden rounded-[28px] border border-purple-500/25 bg-[#0D0B1E] shadow-[0_20px_50px_rgba(0,0,0,0.8)] min-h-[230px] flex flex-col justify-between group">
        {/* Background Graphic matching Login & Landing */}
        <div
          className="absolute inset-0 bg-cover bg-right sm:bg-center opacity-35 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
          style={{ backgroundImage: `url('/login-illustration.png')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070512] via-[#070512]/95 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070512]/90 via-transparent to-transparent pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 p-6 sm:p-8 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161233]/90 border border-cyan-400/40 text-xs font-semibold text-cyan-300 mb-3 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
            <span>Campus Experiences & Live Fests</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            Welcome back, {user?.fullName || 'Student'}! 👋
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#A19BB5] leading-relaxed">
            One verified digital pass for every college concert, coding sprint, hackathon, and sports championship showdown.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/student/events')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(124,58,237,0.5)] transition-all cursor-pointer"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/student/my-tickets')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#161233]/90 hover:bg-[#1E1945] text-white text-xs sm:text-sm font-semibold border border-purple-500/30 transition-all cursor-pointer"
            >
              <Ticket className="w-4 h-4 text-cyan-400" />
              <span>My Digital Tickets ({upcomingConfirmedTickets.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Total Bookings</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">{myBookings.length}</h3>
            <p className="text-[11px] text-emerald-400 mt-1 font-medium">All-time passes</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center shadow-inner">
            <Ticket className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Upcoming Events</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">{upcomingConfirmedTickets.length}</h3>
            <p className="text-[11px] text-cyan-400 mt-1 font-medium">Ready for check-in</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-inner">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Active Hackathons</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">{activeHackathons.length}</h3>
            <p className="text-[11px] text-pink-400 mt-1 font-medium">Prizes & Team builds</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400 flex items-center justify-center shadow-inner">
            <Code2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/20 shadow-lg hover:border-purple-500/40 transition-all flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Sports Tournaments</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">{activeSports.length}</h3>
            <p className="text-[11px] text-amber-400 mt-1 font-medium">Cricket, Football & more</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-inner">
            <Trophy className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Upcoming Registered Passes & Featured Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upcoming Registered Passes */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
              <Ticket className="w-4 h-4 text-cyan-400" />
              <span>Upcoming Passes</span>
            </h2>
            <button
              onClick={() => navigate('/student/my-tickets')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              View Wallet →
            </button>
          </div>

          {upcomingConfirmedTickets.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#0E0C22]/90 border border-purple-500/20 text-center">
              <Ticket className="w-8 h-8 text-purple-400/40 mx-auto mb-2 opacity-50" />
              <p className="text-xs text-slate-400">No upcoming event tickets booked yet.</p>
              <button
                onClick={() => navigate('/student/events')}
                className="mt-3 text-xs font-semibold text-cyan-400 hover:underline"
              >
                Browse open events →
              </button>
            </div>
          ) : (
            upcomingConfirmedTickets.slice(0, 3).map((booking) => (
              <div
                key={booking._id}
                onClick={() => setActiveTicket(booking)}
                className="p-4 rounded-2xl bg-[#0E0C22]/90 border border-purple-500/20 hover:border-cyan-400/50 cursor-pointer transition-all shadow-md hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] group"
              >
                <div className="flex items-center justify-between text-xs mb-2 font-mono">
                  <span className="font-bold text-cyan-300">{booking.ticketCode}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-sans font-medium text-[10px]">
                    Confirmed Pass
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {booking.event?.title}
                </h3>
                <div className="mt-2 text-xs text-slate-400 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-400" />
                    {booking.event?.eventDate ? new Date(booking.event.eventDate).toLocaleDateString() : 'TBD'}
                  </span>
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    {booking.event?.venue}
                  </span>
                </div>
                {booking.qrCode && (
                  <div className="mt-3 pt-3 border-t border-purple-500/15 flex items-center justify-between text-xs text-cyan-400 font-medium">
                    <span>Click to view QR pass</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Right Column: Featured & Popular College Events */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span>Featured & Open Events</span>
            </h2>
            <button
              onClick={() => navigate('/student/events')}
              className="text-xs font-semibold text-purple-300 hover:text-white transition-colors"
            >
              Browse All ({events.length}) →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {events.slice(0, 4).map((event) => {
              const isFull = event.registeredCount >= event.capacity;
              return (
                <div
                  key={event._id}
                  className="rounded-2xl bg-[#0E0C22]/90 border border-purple-500/20 overflow-hidden hover:border-purple-500/40 transition-all shadow-md hover:shadow-xl flex flex-col group"
                >
                  <div className="h-36 relative overflow-hidden bg-[#161233]">
                    <img
                      src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-purple-500/30">
                        {event.category}
                      </span>
                      {event.isVirtual && (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-sm">
                          Virtual
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-black/80 text-cyan-300 border border-cyan-400/30">
                      {event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free Entry'}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{event.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{event.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-purple-500/15 flex items-center justify-between text-xs">
                      <div className="text-slate-400">
                        <span className="font-semibold text-white">{event.registeredCount}</span> / {event.capacity} seats
                      </div>
                      <button
                        onClick={() => navigate('/student/events')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          event.isRegistered
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : isFull
                            ? 'bg-[#161233] text-slate-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white shadow-sm cursor-pointer'
                        }`}
                      >
                        {event.isRegistered ? 'Registered ✓' : isFull ? 'Sold Out' : 'View & Book'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick QR Pass Preview Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm rounded-[24px] bg-[#0E0C22] border border-purple-500/30 p-6 text-center shadow-2xl relative"
          >
            <h3 className="text-base font-bold text-white">{activeTicket.event?.title}</h3>
            <p className="text-xs text-slate-400 mt-1">Ticket Code: <span className="font-mono font-bold text-cyan-400">{activeTicket.ticketCode}</span></p>

            <div className="my-5 p-4 bg-white rounded-2xl inline-block shadow-inner">
              {activeTicket.qrCode && (
                <img src={activeTicket.qrCode} alt="Ticket QR Code" className="w-48 h-48 mx-auto" />
              )}
            </div>

            <p className="text-xs text-slate-400">
              Present this QR code at the door for instant check-in.
            </p>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => navigate('/student/my-tickets')}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-xs font-bold cursor-pointer shadow-md"
              >
                Open Full Ticket Pass
              </button>
              <button
                onClick={() => setActiveTicket(null)}
                className="px-4 py-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] text-white text-xs font-semibold border border-purple-500/25 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
