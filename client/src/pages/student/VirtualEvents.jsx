import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Video,
  Lock,
  Unlock,
  ExternalLink,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Ticket,
  Sparkles
} from 'lucide-react';
import { eventAPI } from '../../services/api';

const VirtualEvents = () => {
  const [virtualEvents, setVirtualEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVirtualEvents = async () => {
    try {
      setLoading(true);
      const res = await eventAPI.getAll({ eventType: 'virtual' });
      if (res.data.success) {
        setVirtualEvents(res.data.events || []);
      }
    } catch (err) {
      console.error('Failed to load virtual events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVirtualEvents();
  }, []);

  const handleRegister = async (eventId) => {
    try {
      const res = await eventAPI.register(eventId);
      if (res.data.success) {
        fetchVirtualEvents();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register for virtual event');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <Video className="w-6 h-6 text-cyan-400" />
          <span>Virtual Webinars & Online Workshops</span>
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Access high-caliber virtual tech talks, industry webinars, and coding masterclasses. Meeting links unlock automatically upon registration.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-[#94A3B8]">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading virtual sessions...
        </div>
      ) : virtualEvents.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-[#0E0C22]/90 border border-purple-500/20 backdrop-blur-xl">
          <Video className="w-10 h-10 text-purple-400/50 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No virtual events scheduled</h3>
          <p className="text-xs text-[#94A3B8] mt-1">Check back soon for upcoming webinars and live-streamed hackathons.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {virtualEvents.map((event) => {
            const hasAccess = event.isRegistered && event.virtualMeetingUrl;

            return (
              <div
                key={event._id}
                className="rounded-2xl bg-[#0E0C22]/90 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 shadow-xl backdrop-blur-xl overflow-hidden flex flex-col justify-between"
              >
                {/* Banner */}
                <div className="h-40 relative bg-[#161233] overflow-hidden">
                  <img
                    src={event.bannerUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/10">
                      {event.platform || 'Online'}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-mono">
                      Live Stream
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-white line-clamp-1">{event.title}</h3>
                    <p className="text-xs text-[#94A3B8] mt-1 line-clamp-2 leading-relaxed">
                      {event.description}
                    </p>

                    <div className="mt-4 space-y-2 text-xs text-[#94A3B8]">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{event.startTime} - {event.endTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* Private Meeting Access Control */}
                  <div className="pt-3 border-t border-purple-500/15">
                    {hasAccess ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                          <Unlock className="w-4 h-4" />
                          <span>Meeting Link Unlocked</span>
                        </div>
                        <a
                          href={event.virtualMeetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                        >
                          <span>Join Live Meeting</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : event.isRegistered ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-cyan-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Pass Confirmed</span>
                        </div>
                        <p className="text-[11px] text-[#94A3B8]">
                          Meeting URL will be broadcasted to attendees 30 mins before kickoff.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-purple-400/80">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Meeting Link Locked (Registered attendees only)</span>
                        </div>
                        <button
                          onClick={() => handleRegister(event._id)}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all cursor-pointer"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>Register to Unlock Link</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VirtualEvents;
