import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Search,
  Calendar,
  MapPin,
  RotateCcw,
  Ticket,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Star,
  Send,
  Flame,
  Music,
  Film,
  Trophy,
  Phone,
  CheckCircle2,
  Users,
  Clock,
  LogOut,
  SlidersHorizontal,
  Code2,
  Brain,
  Rocket,
  Camera,
  BookOpen,
  Laptop,
  Gamepad2,
  CircleDot,
  Radio,
  Mail,
  HelpCircle,
  Menu,
  X,
  Compass,
  Check,
  User,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventAPI } from '../services/api';

// ==========================================
// 1. MENU CONFIGURATION PER USER SPECIFICATION
// ==========================================
const MENU_ITEMS = [
  {
    id: 'hackathons',
    label: 'Hackathons',
    type: 'dropdown',
    category: 'hackathon',
    items: [
      { id: 'coding-hackathons', label: 'Coding Hackathons', icon: Code2, query: 'coding' },
      { id: 'ai-ml-hackathons', label: 'AI/ML Hackathons', icon: Brain, query: 'ai' },
      { id: 'startup-hackathons', label: 'Startup Hackathons', icon: Rocket, query: 'startup' },
      { id: 'innovation-challenges', label: 'Innovation Challenges', icon: Sparkles, query: 'innovation' }
    ]
  },
  {
    id: 'events',
    label: 'Events',
    type: 'dropdown',
    category: 'events',
    items: [
      { id: 'music-concerts', label: 'Music & Concerts', icon: Music, query: 'music' },
      { id: 'dj-nights', label: 'DJ Nights', icon: Radio, query: 'dj' },
      { id: 'dance-shows', label: 'Dance Shows', icon: Flame, query: 'dance' },
      { id: 'cultural-events', label: 'Cultural Events', icon: Sparkles, query: 'cultural' },
      { id: 'photography-exhibitions', label: 'Photography Exhibitions', icon: Camera, query: 'photography' },
      { id: 'workshops-seminars', label: 'Workshops & Seminars', icon: BookOpen, query: 'workshop' },
      { id: 'tech-events', label: 'Tech Events', icon: Laptop, query: 'tech' },
      { id: 'festivals-celebrations', label: 'Festivals & Celebrations', icon: Compass, query: 'festival' }
    ]
  },
  {
    id: 'sports',
    label: 'Sports',
    type: 'dropdown',
    category: 'sports',
    items: [
      { id: 'cricket', label: 'Cricket', icon: Trophy, query: 'cricket' },
      { id: 'football', label: 'Football', icon: Trophy, query: 'football' },
      { id: 'basketball', label: 'Basketball', icon: Trophy, query: 'basketball' },
      { id: 'badminton', label: 'Badminton', icon: Trophy, query: 'badminton' },
      { id: 'volleyball', label: 'Volleyball', icon: CircleDot, query: 'volleyball' },
      { id: 'esports', label: 'Esports', icon: Gamepad2, query: 'esports' },
      { id: 'athletics', label: 'Athletics', icon: Flame, query: 'athletics' }
    ]
  },
  {
    id: 'contacts',
    label: 'Contacts',
    type: 'dropdown',
    items: [
      { id: 'contact-organizers', label: 'Event Organizers', icon: Users, targetId: 'contact-organizers' },
      { id: 'contact-support', label: 'Support Team', icon: HelpCircle, targetId: 'contact-support' },
      { id: 'contact-us', label: 'Contact Us', icon: Mail, targetId: 'footer-contact' }
    ]
  }
];

const MY_TICKETS_MENU = [
  { label: 'Upcoming Bookings', path: '/student/my-tickets', icon: Ticket },
  { label: 'Booking History', path: '/student/my-bookings', icon: Clock },
  { label: 'Cancelled Tickets', path: '/student/my-tickets', icon: CheckCircle2 }
];

const DATES = [
  'All Dates',
  'Today',
  'This Weekend',
  'Next 7 Days',
  'This Month'
];

const Landing = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Events from backend
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeSubcategory, setActiveSubcategory] = useState(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState('All Dates');
  const [selectedTicketType, setSelectedTicketType] = useState('all');

  // UI state for dropdowns
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({});
  const [ticketsDropdownOpen, setTicketsDropdownOpen] = useState(false);
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [ticketTypeDropdownOpen, setTicketTypeDropdownOpen] = useState(false);
  const dropdownTimeoutRef = useRef(null);
  const dateDropdownRef = useRef(null);
  const ticketDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target)) {
        setDateDropdownOpen(false);
      }
      if (ticketDropdownRef.current && !ticketDropdownRef.current.contains(e.target)) {
        setTicketTypeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchTrigger = () => {
    const el = document.getElementById('upcoming-events') || document.getElementById('events-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Newsletter email state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Fetch real events from database
  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true);
        const res = await eventAPI.getAll();
        if (res.data.success && res.data.events) {
          setEvents(res.data.events);
        }
      } catch (err) {
        console.error('Failed to load events for landing page:', err);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.dropdown-trigger') && !e.target.closest('.dropdown-container')) {
        setOpenDropdown(null);
        setTicketsDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleDropdownEnter = (id) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setOpenDropdown(id);
    setTicketsDropdownOpen(false);
  };

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 200);
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      // 1. Category filter
      if (selectedCategory !== 'all') {
        const cat = (ev.category || '').toLowerCase();
        const type = (ev.eventType || '').toLowerCase();
        if (selectedCategory === 'hackathon' && !cat.includes('hackathon') && !type.includes('hackathon')) return false;
        if (selectedCategory === 'sports' && !cat.includes('sport') && !cat.includes('cricket') && !cat.includes('football')) return false;
        if (selectedCategory === 'events' && (cat.includes('hackathon') || cat.includes('sport'))) return false;
      }

      // 2. Subcategory / Keyword filter
      if (activeSubcategory && activeSubcategory.query) {
        const subQ = activeSubcategory.query.toLowerCase();
        const titleMatch = (ev.title || '').toLowerCase().includes(subQ);
        const descMatch = (ev.description || '').toLowerCase().includes(subQ);
        const catMatch = (ev.category || '').toLowerCase().includes(subQ);
        const typeMatch = (ev.eventType || '').toLowerCase().includes(subQ);
        const sportMatch = (ev.sportType || '').toLowerCase().includes(subQ);
        const tagsMatch = Array.isArray(ev.tags) && ev.tags.some(t => t.toLowerCase().includes(subQ));
        
        // Special case for 'free' query
        if (subQ === 'free' && (ev.ticketPrice || 0) === 0) return true;

        if (!titleMatch && !descMatch && !catMatch && !typeMatch && !sportMatch && !tagsMatch) {
          return false;
        }
      }

      // 3. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (ev.title || '').toLowerCase().includes(q);
        const descMatch = (ev.description || '').toLowerCase().includes(q);
        const catMatch = (ev.category || '').toLowerCase().includes(q);
        const venueMatch = (ev.venue || '').toLowerCase().includes(q);
        const sportMatch = (ev.sportType || '').toLowerCase().includes(q);
        const tagsMatch = Array.isArray(ev.tags) && ev.tags.some(t => t.toLowerCase().includes(q));
        if (!titleMatch && !descMatch && !catMatch && !venueMatch && !sportMatch && !tagsMatch) return false;
      }

      // 4. Ticket Type filter
      if (selectedTicketType !== 'all') {
        if (selectedTicketType === 'free' && (ev.ticketPrice || 0) > 0) return false;
        if (selectedTicketType === 'paid' && (ev.ticketPrice || 0) === 0) return false;
      }

      // 5. Date Range filter
      if (selectedDateFilter && selectedDateFilter !== 'All Dates') {
        const evDate = new Date(ev.eventDate);
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

        if (selectedDateFilter === 'Today') {
          if (evDate < todayStart || evDate > todayEnd) return false;
        } else if (selectedDateFilter === 'This Weekend') {
          const day = now.getDay();
          const daysToFriday = (5 - day + 7) % 7;
          const friday = new Date(todayStart);
          friday.setDate(todayStart.getDate() + daysToFriday);
          const sunday = new Date(friday);
          sunday.setDate(friday.getDate() + 2);
          sunday.setHours(23, 59, 59, 999);
          if (evDate < friday || evDate > sunday) return false;
        } else if (selectedDateFilter === 'Next 7 Days') {
          const next7 = new Date(todayStart);
          next7.setDate(todayStart.getDate() + 7);
          next7.setHours(23, 59, 59, 999);
          if (evDate < todayStart || evDate > next7) return false;
        } else if (selectedDateFilter === 'This Month') {
          const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          if (evDate < todayStart || evDate > monthEnd) return false;
        }
      }

      return true;
    });
  }, [events, selectedCategory, activeSubcategory, searchQuery, selectedTicketType, selectedDateFilter]);

  const handleSelectSubcategory = (menu, subItem) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);

    if (menu.id === 'contacts') {
      const target = document.getElementById(subItem.targetId || 'footer-contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (menu.id === 'all-events') {
      setSelectedCategory('all');
      setActiveSubcategory(subItem.query ? subItem : null);
    } else {
      setSelectedCategory(menu.category || 'all');
      setActiveSubcategory(subItem);
    }

    const el = document.getElementById('upcoming-events');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveSubcategory(null);
    setSelectedDateFilter('All Dates');
    setSelectedTicketType('all');
  };

  const handleTicketsClick = (targetPath = '/student/my-tickets') => {
    setTicketsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (isAuthenticated) {
      navigate(targetPath);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(targetPath)}`);
    }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setTimeout(() => setNewsletterSubscribed(false), 4000);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="min-h-screen bg-[#070611] text-[#ECE8F5] font-sans selection:bg-[#8B5CF6] selection:text-white overflow-x-hidden">
      {/* Background radial atmosphere */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-[#7C3AED]/[0.14] via-[#6366F1]/[0.06] to-transparent rounded-full blur-[180px] pointer-events-none" />
      <div className="fixed top-1/2 -right-32 w-[600px] h-[600px] bg-[#EC4899]/[0.05] rounded-full blur-[200px] pointer-events-none" />

      {/* ========================================================
          1. TOP NAVIGATION BAR (Exact match with Dropdowns & My Tickets)
         ======================================================== */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 py-5 relative z-40">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo with User's Official CampusConnect Torus Logo */}
          <Link to="/" onClick={handleResetFilters} className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/campus-icon-transparent.png"
              alt="CampusConnect Logo"
              className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(6,182,212,0.45)] group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-xl sm:text-2xl text-white tracking-tight leading-none uppercase">
                CAMPUS<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A855F7] via-[#38BDF8] to-[#06B6D4]">CONNECT</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase font-semibold">
                College Events & Ticketing
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Menu (All Events + Category Dropdowns + My Tickets) */}
          <nav className="hidden xl:flex items-center bg-[#121024]/90 backdrop-blur-md border border-purple-500/20 rounded-full px-2 py-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            {/* 1. All Events (Single Unified Button) */}
            <button
              onClick={() => {
                handleResetFilters();
                const el = document.getElementById('events-grid');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === 'all' && !activeSubcategory
                  ? 'bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] text-white shadow-[0_0_15px_rgba(124,58,237,0.6)] font-bold'
                  : 'text-[#9E98AE] hover:text-white hover:bg-white/5'
              }`}
            >
              All Events
            </button>

            {/* Dropdown Menus: Hackathons, Events, Sports, Contacts */}
            {MENU_ITEMS.map((menu) => {
              const isOpen = openDropdown === menu.id;
              const isCategoryActive = selectedCategory === menu.category;

              return (
                <div
                  key={menu.id}
                  className="relative dropdown-container"
                  onMouseEnter={() => handleDropdownEnter(menu.id)}
                  onMouseLeave={handleDropdownLeave}
                >
                  <button
                    onClick={() => {
                      if (openDropdown === menu.id) setOpenDropdown(null);
                      else handleDropdownEnter(menu.id);
                    }}
                    className={`dropdown-trigger flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isCategoryActive
                        ? 'bg-[#1E183F] text-white border border-purple-500/40 font-bold shadow-sm'
                        : 'text-[#9E98AE] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{menu.label}</span>
                    <ChevronDown className={`w-3 h-3 text-purple-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu Panel */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-full mt-2 w-64 bg-[#0E0C22]/95 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-2 z-50 divide-y divide-purple-500/10"
                      >
                        <div className="py-1">
                          {menu.items.map((subItem) => {
                            const SubIcon = subItem.icon || Sparkles;
                            const isCurrent = activeSubcategory?.id === subItem.id;
                            return (
                              <button
                                key={subItem.id}
                                onClick={() => handleSelectSubcategory(menu, subItem)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all cursor-pointer ${
                                  isCurrent
                                    ? 'bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] text-white font-bold shadow-md'
                                    : 'text-[#C7C3D6] hover:bg-purple-600/20 hover:text-white'
                                }`}
                              >
                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                  isCurrent ? 'bg-white/20' : 'bg-[#1C1838] text-purple-400'
                                }`}>
                                  <SubIcon className="w-3.5 h-3.5" />
                                </div>
                                <span className="truncate">{subItem.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Standalone User Feature: My Tickets */}
            <div
              className="relative dropdown-container ml-1"
              onMouseEnter={() => {
                if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
                setTicketsDropdownOpen(true);
                setOpenDropdown(null);
              }}
              onMouseLeave={() => {
                dropdownTimeoutRef.current = setTimeout(() => {
                  setTicketsDropdownOpen(false);
                }, 200);
              }}
            >
              <button
                onClick={() => handleTicketsClick('/student/my-tickets')}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#8B5CF6]/30 via-[#A855F7]/30 to-[#EC4899]/30 border border-purple-400/40 hover:border-purple-400 hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>My Tickets</span>
                <ChevronDown className={`w-3 h-3 text-purple-400 transition-transform duration-200 ${ticketsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* My Tickets Dropdown */}
              <AnimatePresence>
                {ticketsDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-[#0E0C22]/95 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-2 z-50"
                  >
                    <div className="px-3 py-1.5 border-b border-purple-500/15 mb-1">
                      <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-bold">
                        User Bookings
                      </span>
                    </div>
                    {MY_TICKETS_MENU.map((item, idx) => {
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleTicketsClick(item.path)}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 text-[#C7C3D6] hover:bg-purple-600/20 hover:text-white transition-all cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-lg bg-[#1C1838] flex items-center justify-center text-purple-400 shrink-0">
                            <ItemIcon className="w-3.5 h-3.5" />
                          </div>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                  className="px-4 py-2 rounded-xl bg-[#1C1838] border border-purple-500/30 text-white text-xs sm:text-sm font-semibold hover:border-purple-500 transition-all shadow-sm flex items-center gap-2"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C084FC]" />
                </Link>
                <button
                  onClick={logout}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(124,58,237,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl bg-[#121024] border border-purple-500/30 text-slate-300 hover:text-white"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="xl:hidden mt-4 bg-[#0E0C22]/95 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-4 shadow-2xl overflow-hidden"
            >
              <div className="space-y-2">
                {/* All Events (Single Unified Button) */}
                <button
                  onClick={() => {
                    handleResetFilters();
                    setMobileMenuOpen(false);
                    const el = document.getElementById('events-grid');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                    else window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    selectedCategory === 'all' && !activeSubcategory
                      ? 'text-white bg-purple-600/20 font-bold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  All Events
                </button>

                {MENU_ITEMS.map((menu) => (
                  <div key={menu.id} className="border-t border-purple-500/10 pt-2">
                    <button
                      onClick={() => setMobileExpanded(prev => ({ ...prev, [menu.id]: !prev[menu.id] }))}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-[#D8B4FE] hover:bg-white/5"
                    >
                      <span>{menu.label}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded[menu.id] ? 'rotate-180' : ''}`} />
                    </button>

                    {mobileExpanded[menu.id] && (
                      <div className="pl-4 pr-2 py-1 space-y-1">
                        {menu.items.map((subItem) => (
                          <button
                            key={subItem.id}
                            onClick={() => handleSelectSubcategory(menu, subItem)}
                            className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-[#C7C3D6] hover:text-white hover:bg-purple-600/20 flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                            <span>{subItem.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {/* My Tickets in Mobile Menu */}
                <div className="border-t border-purple-500/15 pt-2">
                  <button
                    onClick={() => handleTicketsClick('/student/my-tickets')}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600/30 to-pink-600/30 border border-purple-500/40 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-pink-400" />
                      <span>My Tickets</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-purple-300" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ========================================================
          2. HERO CARD SECTION (Strictly CampusConnect)
         ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-12 relative z-30">
        <div className="relative rounded-[32px] border border-purple-500/20 shadow-[0_30px_90px_rgba(0,0,0,0.85)] group">
          {/* Background Atmospheric Concert Crowd Image (Clipped inside rounded corners) */}
          <div className="absolute inset-0 rounded-[32px] overflow-hidden pointer-events-none">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80')`
              }}
            />
            {/* Deep Dark Purple Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A16] via-[#0B0A16]/80 to-[#0B0A16]/40" />
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0B0A16]/40 to-[#0B0A16]" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 px-6 sm:px-12 pt-20 sm:pt-28 pb-14 sm:pb-16 max-w-4xl">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[11px] font-mono uppercase tracking-widest text-[#D8B4FE] mb-6 backdrop-blur-md">
              <Flame className="w-3.5 h-3.5 text-[#F43F5E] fill-[#F43F5E]" />
              <span>FEATURED CAMPUSCONNECT EVENT</span>
            </div>

            {/* Giant Title */}
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-white tracking-tight leading-[1.08] mb-5 drop-shadow-lg">
              Discover Unforgettable Live Experiences
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base md:text-lg text-[#C7C3D6] max-w-2xl leading-relaxed mb-10 font-normal">
              Explore top concerts, cultural festivals, tech summits, and sports events. Reserve your spot seamlessly with verified campus entry passes.
            </p>

            {/* --- Floating Modern Search Bar --- */}
            <div className="bg-[#0E0C1F]/95 backdrop-blur-2xl border border-purple-500/30 rounded-2xl p-2.5 sm:p-3 shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col md:flex-row items-center gap-2.5 max-w-3xl">
              {/* Field 1: Title or Category Search */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearchTrigger();
                  }}
                  placeholder="Search by title, hackathon, or category..."
                  className="w-full pl-10 pr-9 py-2.5 bg-[#161233]/90 border border-purple-500/25 rounded-xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Field 2: Custom Date Selector Dropdown (No native OS square select) */}
              <div className="relative w-full md:w-56" ref={dateDropdownRef}>
                <button
                  type="button"
                  onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
                  className="w-full pl-3.5 pr-3 py-2.5 bg-[#161233]/90 hover:bg-[#1C1838] border border-purple-500/25 hover:border-cyan-400/50 rounded-xl text-xs sm:text-sm text-white flex items-center justify-between transition-all shadow-sm cursor-pointer"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="truncate font-medium">{selectedDateFilter}</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-purple-300 transition-transform duration-200 shrink-0 ${dateDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {dateDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 right-0 top-full mt-2 bg-[#0E0C22]/98 backdrop-blur-2xl border border-purple-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-1.5 z-50 space-y-1"
                    >
                      {DATES.map((d) => {
                        const isSelected = selectedDateFilter === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              setSelectedDateFilter(d);
                              setDateDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-md'
                                : 'text-[#C7C3D6] hover:bg-purple-600/20 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-purple-400/60'}`} />
                              <span>{d}</span>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons: Search & Reset */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                  type="button"
                  onClick={handleSearchTrigger}
                  className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_25px_rgba(124,58,237,0.5)] transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-purple-500/20 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. EXPLORE UPCOMING EVENTS ✨ SECTION
         ======================================================== */}
      <section id="upcoming-events" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 relative z-20">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight flex items-center gap-2">
              <span>Explore Upcoming Events</span>
              <Sparkles className="w-5 h-5 text-[#A855F7] fill-[#A855F7]" />
            </h2>
            <p className="text-xs sm:text-sm text-[#9E98AE] mt-1">
              Handpicked campus celebrations, hackathons and live gatherings on CampusConnect
            </p>
          </div>

          {/* Right Filter Dropdown: "All Tickets ▾" (Custom Cyber Dropdown) */}
          <div className="relative" ref={ticketDropdownRef}>
            <button
              type="button"
              onClick={() => setTicketTypeDropdownOpen(!ticketTypeDropdownOpen)}
              className="px-4 py-2 rounded-xl bg-[#121024] hover:bg-[#1C1838] border border-purple-500/25 hover:border-purple-400 text-xs font-semibold text-white flex items-center gap-2.5 cursor-pointer shadow-md transition-all"
            >
              <span>
                {selectedTicketType === 'free'
                  ? 'Free Student Passes'
                  : selectedTicketType === 'paid'
                  ? 'Paid Events'
                  : 'All Tickets'}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-purple-300 transition-transform duration-200 ${ticketTypeDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {ticketTypeDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-[#0E0C22]/98 backdrop-blur-2xl border border-purple-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-1.5 z-50 space-y-1"
                >
                  {[
                    { id: 'all', label: 'All Tickets' },
                    { id: 'free', label: 'Free Student Passes' },
                    { id: 'paid', label: 'Paid Events' }
                  ].map((t) => {
                    const isSelected = selectedTicketType === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedTicketType(t.id);
                          setTicketTypeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-md'
                            : 'text-[#C7C3D6] hover:bg-purple-600/20 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-purple-400/60'}`} />
                          <span>{t.label}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Active Subcategory / Filter Breadcrumb Chip */}
        {(selectedCategory !== 'all' || activeSubcategory || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 mb-6 p-3 rounded-2xl bg-[#121024]/80 border border-purple-500/20">
            <span className="text-xs text-slate-400 font-mono">Filtered by:</span>
            {selectedCategory !== 'all' && (
              <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-xs font-semibold text-purple-300 capitalize">
                Category: {selectedCategory}
              </span>
            )}
            {activeSubcategory && (
              <span className="px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-xs font-semibold text-pink-300">
                Subcategory: {activeSubcategory.label}
              </span>
            )}
            {searchQuery && (
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-xs font-semibold text-indigo-300">
                "{searchQuery}"
              </span>
            )}
            <button
              onClick={handleResetFilters}
              className="ml-auto text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filter</span>
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-400">Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          /* ========================================================
             EMPTY STATE (Pixel-accurate reproduction of Screenshot 1)
             ======================================================== */
          <div className="space-y-10">
            <div className="rounded-[28px] bg-[#0E0C1F]/80 border border-purple-500/20 p-12 sm:p-20 text-center shadow-xl backdrop-blur-md">
              {/* Ticket Outline Icon */}
              <div className="w-16 h-16 rounded-2xl bg-[#1C1838] border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto mb-5 shadow-inner">
                <Ticket className="w-8 h-8" />
              </div>

              {/* Heading */}
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white mb-2">
                No Events Found
              </h3>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm text-[#9E98AE] max-w-md mx-auto mb-6">
                {activeSubcategory
                  ? `No events currently scheduled under "${activeSubcategory.label}". Try checking other categories or resetting filters.`
                  : 'Try relaxing your search terms or clearing category filters.'}
              </p>

              {/* Reset Filters Purple Pill Button */}
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)] transition-all cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>

            {/* Popular Other Events Recommendation when 0 matches */}
            {events.length > 0 && (
              <div>
                <h4 className="text-sm font-mono uppercase tracking-wider text-purple-400 font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Other Live Campus Events You Might Like</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.slice(0, 3).map((event) => {
                    const capacity = event.capacity || 100;
                    const registered = event.registeredCount || 0;
                    const remaining = Math.max(0, capacity - registered);
                    return (
                      <div
                        key={event._id}
                        className="rounded-2xl bg-[#0E0C1F]/90 border border-purple-500/20 overflow-hidden shadow-xl hover:border-purple-500/40 hover:-translate-y-1 transition-all group flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[16/9] overflow-hidden bg-[#17142E]">
                            <img
                              src={event.bannerUrl || event.coverImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}
                              alt={event.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#17142E]/90 border border-purple-500/30 text-[11px] font-mono font-bold text-[#D8B4FE] uppercase">
                              {event.category}
                            </div>
                            <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 text-[#34D399] text-[11px] font-bold">
                              {event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'FREE PASS'}
                            </div>
                          </div>
                          <div className="p-5">
                            <h3 className="font-display font-bold text-base text-white mb-1 line-clamp-1">
                              {event.title}
                            </h3>
                            <p className="text-xs text-[#9E98AE] line-clamp-2 mb-3">
                              {event.description}
                            </p>
                          </div>
                        </div>
                        <div className="p-5 pt-0">
                          <Link
                            to={isAuthenticated ? `/student/events` : `/login`}
                            className="w-full py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-center block bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#EC4899] text-white shadow-md"
                          >
                            Book Ticket →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Events Grid (Live real cards in the dark glowing theme) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const capacity = event.capacity || 100;
              const registered = event.registeredCount || 0;
              const remaining = Math.max(0, capacity - registered);
              const isFull = remaining === 0;

              return (
                <div
                  key={event._id}
                  className="rounded-2xl bg-[#0E0C1F]/90 border border-purple-500/20 overflow-hidden shadow-xl hover:border-purple-500/40 hover:-translate-y-1 transition-all group flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image */}
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#17142E]">
                      <img
                        src={event.bannerUrl || event.coverImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C1F] via-transparent to-transparent" />

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#17142E]/90 backdrop-blur-md border border-purple-500/30 text-[11px] font-mono font-bold text-[#D8B4FE] uppercase">
                        {event.category}
                      </div>

                      {/* Ticket Price / Free Pill */}
                      <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 text-[#34D399] text-[11px] font-bold">
                        {event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'FREE PASS'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <div className="flex items-center gap-3 text-xs text-purple-300 font-mono mb-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(event.eventDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {event.startTime || '10:00 AM'}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-lg text-white mb-2 line-clamp-1 group-hover:text-purple-300 transition-colors">
                        {event.title}
                      </h3>

                      <p className="text-xs text-[#9E98AE] line-clamp-2 leading-relaxed mb-4">
                        {event.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono mb-4 truncate">
                        <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Seats & Book Action */}
                  <div className="p-5 pt-0 border-t border-purple-500/10">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-3 mb-3">
                      <span>Available: <strong className="text-white">{remaining}</strong> seats</span>
                      <span className={isFull ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {isFull ? 'Sold Out' : 'Open'}
                      </span>
                    </div>

                    <Link
                      to={isAuthenticated ? `/student/events` : `/login`}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-center block transition-all shadow-md ${
                        isFull
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#EC4899] hover:from-[#7C3AED] hover:to-[#DB2777] text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                      }`}
                    >
                      {isFull ? 'Registration Closed' : 'Book Ticket →'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================
          4. THREE STAT METRICS BAR
         ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-20">
        <div className="rounded-2xl bg-[#0E0C1F]/60 border border-purple-500/20 p-8 sm:p-10 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-purple-500/20">
            <div className="pt-4 md:pt-0">
              <div className="font-display font-black text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] to-[#C084FC] tracking-tight">
                10,000+
              </div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
                TICKETS BOOKED
              </div>
            </div>

            <div className="pt-4 md:pt-0">
              <div className="font-display font-black text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] to-[#C084FC] tracking-tight">
                500+
              </div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
                VERIFIED EVENTS
              </div>
            </div>

            <div className="pt-4 md:pt-0">
              <div className="font-display font-black text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-[#A78BFA] to-[#C084FC] tracking-tight">
                99.9%
              </div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
                DIGITAL PASSES
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. CONTACTS & FOOTER SECTION
         ======================================================== */}
      <footer id="footer-contact" className="border-t border-purple-500/20 bg-[#07060F] pt-16 pb-12 px-4 sm:px-6 relative z-20">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Dedicated Contact & Support Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Event Organizers Card */}
            <div id="contact-organizers" className="p-6 rounded-2xl bg-[#0E0C22] border border-purple-500/25 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-white text-base mb-2">Event Organizers</h4>
              <p className="text-xs text-[#9E98AE] mb-4">Connect directly with student councils & technical committees.</p>
              <div className="space-y-2 text-xs font-mono text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Cultural Council: culture@campusconnect.edu</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Turing Society: hackathons@campusconnect.edu</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Sports Board: sports@campusconnect.edu</span>
                </div>
              </div>
            </div>

            {/* 2. Support Team Card */}
            <div id="contact-support" className="p-6 rounded-2xl bg-[#0E0C22] border border-purple-500/25 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-pink-600/20 text-pink-400 flex items-center justify-center mb-4">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h4 className="font-display font-bold text-white text-base mb-2">Support Team</h4>
              <p className="text-xs text-[#9E98AE] mb-4">Instant assistance for ticket bookings and event passes.</p>
              <div className="space-y-2 text-xs font-mono text-slate-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-pink-400" />
                  <span>Helpline: +91 98765 43210 (24x7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-pink-400" />
                  <span>Support: support@campusconnect.edu</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-pink-400" />
                  <span>Kalam Innovation Centre, Room 104</span>
                </div>
              </div>
            </div>

            {/* 3. My Tickets Quick Access Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1A1338] to-[#120E28] border border-purple-500/30 shadow-lg flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center mb-4 shadow-md">
                  <Ticket className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-white text-base mb-2">My Booked Tickets</h4>
                <p className="text-xs text-[#9E98AE] mb-4">Access your confirmed event passes, QR codes, and booking history anytime.</p>
              </div>
              <button
                onClick={() => handleTicketsClick('/student/my-tickets')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer shadow-md"
              >
                <span>View My Bookings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-purple-500/10">
            {/* Column 1: Brand & Bio & Badges */}
            <div className="md:col-span-5 space-y-5">
              <div className="flex items-center gap-2.5">
                <img
                  src="/campus-icon-transparent.png"
                  alt="CampusConnect Logo"
                  className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(6,182,212,0.45)]"
                />
                <span className="font-display font-extrabold text-2xl text-white tracking-tight uppercase">
                  CAMPUS<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A855F7] via-[#38BDF8] to-[#06B6D4]">CONNECT</span>
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#9E98AE] leading-relaxed max-w-sm">
                Discover extraordinary concerts, vibrant festivals, sports showdowns, and hackathons. Book your next unforgettable memory in seconds.
              </p>

              {/* Two Trust Badges */}
              <div className="flex items-center gap-3 pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121024] border border-purple-500/30 text-xs font-medium text-slate-300 shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                  <span>Verified Organizers</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121024] border border-purple-500/30 text-xs font-medium text-slate-300 shadow-sm">
                  <Star className="w-4 h-4 text-[#FBBF24] fill-[#FBBF24]" />
                  <span>4.9 Star Rating</span>
                </div>
              </div>
            </div>

            {/* Column 2: Explore Categories */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider mb-4">
                Explore Categories
              </h4>
              <ul className="space-y-2.5 text-xs text-[#9E98AE]">
                <li>
                  <button
                    onClick={() => { setSelectedCategory('all'); setActiveSubcategory(null); window.scrollTo({ top: 450, behavior: 'smooth' }); }}
                    className="hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>✨</span>
                    <span>All Events</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => { setSelectedCategory('hackathon'); setActiveSubcategory(null); window.scrollTo({ top: 450, behavior: 'smooth' }); }}
                    className="hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>💻</span>
                    <span>Hackathons & Sprints</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => { setSelectedCategory('events'); setActiveSubcategory(null); window.scrollTo({ top: 450, behavior: 'smooth' }); }}
                    className="hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>🎭</span>
                    <span>Campus Cultural Events</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => { setSelectedCategory('sports'); setActiveSubcategory(null); window.scrollTo({ top: 450, behavior: 'smooth' }); }}
                    className="hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>🏆</span>
                    <span>Sports Tournaments</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTicketsClick('/student/my-tickets')}
                    className="hover:text-white transition-colors flex items-center gap-2 cursor-pointer text-purple-300"
                  >
                    <span>🎟</span>
                    <span>My Booked Tickets</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Stay In The Loop (Newsletter) */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider mb-2">
                Stay In The Loop
              </h4>
              <p className="text-xs text-[#9E98AE] leading-relaxed mb-4">
                Subscribe to get exclusive early-bird tickets and weekend event recommendations.
              </p>

              <form onSubmit={handleNewsletterSubmit} className="relative">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-4 pr-12 py-3 rounded-xl bg-[#121024] border border-purple-500/30 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 transition-colors"
                />
                <button
                  type="submit"
                  className="w-9 h-9 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 hover:opacity-90 transition-opacity cursor-pointer shadow-md"
                  title="Subscribe"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {newsletterSubscribed && (
                <p className="text-xs text-emerald-400 font-mono pt-1">
                  ✓ Thank you! You are subscribed to event alerts.
                </p>
              )}
            </div>
          </div>

          {/* Bottom Copyright & Credit Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#716B82] font-mono">
            <div>
              © 2026 CampusConnect Platform. All rights reserved.
            </div>
            <div>
              Crafted with <span className="text-[#F43F5E]">❤️</span> for event lovers
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
