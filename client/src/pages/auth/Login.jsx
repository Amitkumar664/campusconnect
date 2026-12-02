import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Flame,
  Code2,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAdminOrFaculty, setIsAdminOrFaculty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target if passed in query param
  const queryParams = new URLSearchParams(location.search);
  const redirectTarget = queryParams.get('redirect');

  // Anti-autofill protection: clear stale passwords on mount & detect demo1234
  useEffect(() => {
    setPassword('');
    const timer = setTimeout(() => {
      setPassword((prev) => (prev === 'demo1234' ? '' : prev));
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (password === 'demo1234') {
      setPassword('');
    }
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedIdentifier = email.trim();
    if (!trimmedIdentifier || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    const result = await login(trimmedIdentifier, password, {
      isAdmin: isAdminOrFaculty
    });
    setLoading(false);

    if (result.success) {
      if (isAdminOrFaculty && result.user.role !== 'admin') {
        setError('This account does not have Admin or Faculty privileges. Please uncheck the box to log in as a Student.');
        return;
      }
      if (result.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        if (redirectTarget) {
          navigate(redirectTarget);
        } else {
          navigate('/student/dashboard');
        }
      }
    } else {
      setError(result.message || 'Invalid credentials. Password incorrect.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070512] text-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans">
      {/* Ambient background glows matching the concert/cyber theme */}
      <div className="absolute top-1/4 -left-20 w-[550px] h-[550px] bg-[#06B6D4]/[0.08] rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-[600px] h-[600px] bg-[#8B5CF6]/[0.12] rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#6366F1]/[0.05] rounded-full blur-[200px] pointer-events-none" />

      {/* Floating subtle cyber sparkles */}
      <div className="absolute top-12 left-12 text-cyan-400/20 text-xl pointer-events-none select-none">✦</div>
      <div className="absolute top-24 right-20 text-purple-400/25 text-2xl pointer-events-none select-none">✦</div>
      <div className="absolute bottom-16 left-1/4 text-pink-400/20 text-base pointer-events-none select-none">✦</div>
      <div className="absolute bottom-20 right-1/3 text-cyan-300/20 text-lg pointer-events-none select-none">✦</div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-5xl relative z-10"
      >
        {/* Top Back Link */}
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-purple-300 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
            <span>Back to CampusConnect</span>
          </Link>
          <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest hidden sm:inline">
            CampusConnect Authentication
          </span>
        </div>

        {/* ========================================================
            TWO-PANEL CARD CONTAINER
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

          {/* ========================================================
              LEFT PANEL: Concert Crowd + RGB Coding Keyboard & Laptop
             ======================================================== */}
          <div className="relative rounded-[28px] overflow-hidden border border-purple-500/25 bg-[#0D0B1E] shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col justify-between group min-h-[420px] lg:min-h-[560px]">
            {/* Background Graphic */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage: `url('/login-illustration.png')`
              }}
            />

            {/* Gradient Overlays for Depth and Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A071A] via-transparent to-[#0A071A]/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A071A]/40 via-transparent to-[#0A071A]/60" />

            {/* Top Badges */}
            <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161233]/80 backdrop-blur-md border border-cyan-400/40 text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 shadow-md">
                <Flame className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
                <span>Live Concerts & Tech Fests</span>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-300 bg-[#0E0C24]/70 px-2.5 py-1 rounded-full border border-purple-500/30 backdrop-blur-md">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hackathons</span>
              </div>
            </div>

            {/* Bottom Caption Overlay */}
            <div className="relative z-10 p-6 sm:p-8 pt-0">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#0B091D]/80 backdrop-blur-xl border border-purple-500/20 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>CAMPUS EXPERIENCES</span>
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white leading-snug">
                  From Code Sprints to Stadium Beats
                </h3>
                <p className="text-xs text-[#A19BB5] mt-1 line-clamp-2">
                  One verified digital pass for every college concert, coding sprint, and championship showdown.
                </p>
                <div className="mt-3 pt-3 border-t border-purple-500/15 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>✨ 10,000+ Booked Passes</span>
                  <span className="text-emerald-400 font-bold">● Live Portal</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================
              RIGHT PANEL: Cyber Login Form with Torus Ring Logo
             ======================================================== */}
          <div className="relative rounded-[28px] overflow-hidden border border-purple-500/30 bg-[#0E0C22]/95 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-6 sm:p-10 flex flex-col justify-between">

            {/* Tech Corner Decorative Brackets */}
            <div className="absolute top-4 right-4 text-purple-400/25 pointer-events-none select-none text-xs font-mono">
              ┌───┐
            </div>
            <div className="absolute bottom-4 left-4 text-purple-400/25 pointer-events-none select-none text-xs font-mono">
              └───┘
            </div>

            {/* Subtle background ambient particle */}
            <div className="absolute -top-10 -right-10 w-44 h-44 bg-cyan-500/[0.08] rounded-full blur-3xl pointer-events-none" />

            <div>
              {/* Logo: User's Official CampusConnect Torus Logo */}
              <div className="text-center mb-6 relative">
                <div className="relative inline-block group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 via-cyan-400 to-pink-600 rounded-full blur-xl opacity-35 group-hover:opacity-60 transition duration-500" />
                  <img
                    src="/campus-logo-transparent.png"
                    alt="CampusConnect"
                    className="relative w-40 sm:w-48 mx-auto object-contain drop-shadow-[0_0_25px_rgba(6,182,212,0.45)]"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="truncate">{error}</span>
                </div>
              )}

              {/* Login Form: Only asks Email, Password, Checkbox, and Login button */}
              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4 text-xs">

                {/* Field 1: Email Address */}
                <div>
                  <div className="relative flex items-center rounded-2xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-4 text-purple-400/80 pointer-events-none">
                      <User className="w-4 h-4 text-cyan-400" />
                    </div>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full pl-3 pr-4 py-3 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Field 2: Password */}
                <div>
                  <div className="relative flex items-center rounded-2xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-4 text-purple-400/80 pointer-events-none">
                      <Lock className="w-4 h-4 text-purple-400" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      name="campusconnect_password_field"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full pl-3 pr-10 py-3 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="pr-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={showPassword ? 'Hide' : 'Show'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Action: Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_35px_rgba(124,58,237,0.5)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>{loading ? 'Authenticating...' : 'Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Checkbox for Admin / Faculty */}
                <div className="flex items-center gap-2 pt-1 px-1">
                  <input
                    type="checkbox"
                    id="adminFacultyCheck"
                    checked={isAdminOrFaculty}
                    onChange={(e) => {
                      setIsAdminOrFaculty(e.target.checked);
                      setError('');
                    }}
                    className="w-4 h-4 rounded border-purple-500/40 bg-[#161330] text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#06B6D4]"
                  />
                  <label
                    htmlFor="adminFacultyCheck"
                    className="text-xs sm:text-sm text-slate-300 hover:text-white select-none cursor-pointer"
                  >
                    Login as Admin/Faculty
                  </label>
                </div>
              </form>

              {/* Sub-text: Sign up link */}
              <div className="text-center mt-6 pt-4 border-t border-purple-500/15">
                <p className="text-xs text-slate-400">
                  Don't have an account?{' '}
                  <Link
                    to="/register"
                    className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#38BDF8] hover:underline"
                  >
                    Sign Up
                  </Link>
                </p>
              </div>
            </div>

            {/* Bottom Security Note */}
            <div className="pt-4 text-center">
              <span className="text-[10px] font-mono text-slate-500">
                🔒 CampusConnect End-to-End Encrypted Session
              </span>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
