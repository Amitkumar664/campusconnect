import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Building,
  IdCard,
  Phone,
  ArrowRight,
  ArrowLeft,
  Flame,
  Code2,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  ChevronDown,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    department: '',
    studentOrEmployeeId: '',
    phone: ''
  });
  const [isAdminOrFaculty, setIsAdminOrFaculty] = useState(false);
  const [adminAllotedId, setAdminAllotedId] = useState('');
  const [otherDepartment, setOtherDepartment] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const branchDropdownRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (branchDropdownRef.current && !branchDropdownRef.current.contains(e.target)) {
        setBranchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Strict character/digit filters
  const handleNameChange = (e) => {
    // Only alphabets and spaces allowed
    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
    setFormData((prev) => ({ ...prev, fullName: val }));
  };

  const handleIdChange = (e) => {
    if (isAdminOrFaculty) {
      setFormData((prev) => ({ ...prev, studentOrEmployeeId: e.target.value.toUpperCase() }));
    } else {
      // Exactly numeric digits, up to 10 for students
      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, studentOrEmployeeId: val }));
    }
  };

  const handlePhoneChange = (e) => {
    // Exactly numeric digits, up to 10
    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: val }));
  };

  const handlePinChange = (e) => {
    // Exactly 4 numeric digits for PIN
    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
    setFormData((prev) => ({ ...prev, password: val }));
  };

  const handleAdminIdChange = (e) => {
    // Exactly 6 numeric digits for Admin Allotted ID
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setAdminAllotedId(val);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 1. Full Name: Only alphabets, not empty
    const trimmedName = formData.fullName.trim();
    if (!trimmedName) {
      setError('Please enter your Full Name (e.g. Amit Kumar).');
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(trimmedName)) {
      setError('Full Name must contain only alphabets (e.g. Amit Kumar).');
      return;
    }

    // 2. ID Validation
    if (isAdminOrFaculty) {
      if (!adminAllotedId || adminAllotedId.length !== 6 || !/^\d{6}$/.test(adminAllotedId)) {
        setError('Please enter a valid 6-digit Admin Allotted ID (e.g. 202601) to sign up as Admin/Faculty.');
        return;
      }
      if (!formData.studentOrEmployeeId.trim()) {
        setError('Please enter your Employee ID (e.g. EMP-2026-01).');
        return;
      }
    } else {
      if (!formData.studentOrEmployeeId || formData.studentOrEmployeeId.length !== 10) {
        setError('Roll No must be exactly 10 numeric digits (e.g. 2315000255).');
        return;
      }
    }

    // 3. Branch / Department: Must be chosen by user
    if (!formData.department) {
      setError('Please select your Branch / Department.');
      return;
    }

    // 4. Email: Must be valid and end with @gmail.com
    const trimmedEmail = formData.email.trim().toLowerCase();
    if (!trimmedEmail || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(trimmedEmail)) {
      setError('Email must be a valid Gmail address ending with @gmail.com (e.g. name@gmail.com).');
      return;
    }

    // 5. Phone: Mandatory and exactly 10 digits
    if (!formData.phone || formData.phone.length !== 10) {
      setError('Mobile Number is required and must be exactly 10 digits (e.g. 7505906002).');
      return;
    }

    // 6. Password: Must be exactly 4-digit numeric PIN
    if (!formData.password || formData.password.length !== 4 || !/^\d{4}$/.test(formData.password)) {
      setError('Password must be a 4-digit numeric PIN (e.g. 1234).');
      return;
    }

    const finalDepartment = (isAdminOrFaculty && formData.department === 'Others')
      ? (otherDepartment.trim() || 'Others')
      : formData.department;

    setLoading(true);
    const result = await register({
      fullName: trimmedName,
      email: trimmedEmail,
      password: formData.password,
      department: finalDepartment,
      studentOrEmployeeId: formData.studentOrEmployeeId,
      phone: formData.phone,
      role: isAdminOrFaculty ? 'admin' : 'student',
      adminAllotedId: isAdminOrFaculty ? adminAllotedId : '',
      isAdminOrFaculty
    });
    setLoading(false);

    if (result.success) {
      if (isAdminOrFaculty) {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } else {
      setError(result.message || 'Registration failed. Please check your details.');
    }
  };

  const departments = [
    'Computer Science & Engineering',
    'Information Technology',
    'Artificial Intelligence & Data Science',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical & Electronics',
    'Biotechnology',
    'Management Studies / MBA',
    ...(isAdminOrFaculty ? ['Others'] : [])
  ];

  return (
    <div className="min-h-screen bg-[#070512] text-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden font-sans">
      {/* Ambient background glows matching the concert/cyber theme */}
      <div className="absolute top-1/4 -right-20 w-[550px] h-[550px] bg-[#06B6D4]/[0.08] rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-[600px] h-[600px] bg-[#8B5CF6]/[0.12] rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#6366F1]/[0.05] rounded-full blur-[200px] pointer-events-none" />

      {/* Floating subtle cyber sparkles */}
      <div className="absolute top-12 left-16 text-cyan-400/20 text-xl pointer-events-none select-none">✦</div>
      <div className="absolute top-24 right-16 text-purple-400/25 text-2xl pointer-events-none select-none">✦</div>
      <div className="absolute bottom-16 left-1/3 text-pink-400/20 text-base pointer-events-none select-none">✦</div>
      <div className="absolute bottom-20 right-1/4 text-cyan-300/20 text-lg pointer-events-none select-none">✦</div>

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
            {isAdminOrFaculty ? 'Admin & Faculty Portal' : 'Student Registration Portal'}
          </span>
        </div>

        {/* ========================================================
            TWO-PANEL CARD CONTAINER: FORM ON LEFT, IMAGE ON RIGHT
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          
          {/* ========================================================
              LEFT PANEL: Sign Up Form & Details
             ======================================================== */}
          <div className="relative rounded-[28px] border border-purple-500/30 bg-[#0E0C22]/95 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.85)] p-6 sm:p-8 flex flex-col justify-between z-20">
            
            {/* Tech Corner Decorative Brackets & Ambient Glow (clipped cleanly inside rounded corners) */}
            <div className="absolute inset-0 rounded-[28px] overflow-hidden pointer-events-none">
              <div className="absolute top-4 left-4 text-purple-400/25 select-none text-xs font-mono">
                ┌───┐
              </div>
              <div className="absolute bottom-4 right-4 text-purple-400/25 select-none text-xs font-mono">
                └───┘
              </div>

              {/* Subtle background ambient particle */}
              <div className="absolute -top-10 -left-10 w-44 h-44 bg-cyan-500/[0.08] rounded-full blur-3xl" />
            </div>

            <div>
              {/* Logo: User's Official CampusConnect Torus Logo */}
              <div className="text-center mb-5 relative">
                <div className="relative inline-block group">
                  <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 via-cyan-400 to-pink-600 rounded-full blur-xl opacity-35 group-hover:opacity-60 transition duration-500" />
                  <img
                    src="/campus-logo-transparent.png"
                    alt="CampusConnect"
                    className="relative w-40 sm:w-48 mx-auto object-contain drop-shadow-[0_0_20px_rgba(6,182,212,0.45)]"
                  />
                </div>
                <h2 className="text-sm font-bold text-white mt-1">
                  {isAdminOrFaculty ? 'Register as Admin / Faculty' : 'Create Your Student Account'}
                </h2>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="truncate">{error}</span>
                </div>
              )}

              {/* Registration Form with autocomplete disabled */}
              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3 text-xs">
                
                {/* Field 1: Full Name (Letters only) */}
                <div>
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <User className="w-4 h-4 text-cyan-400" />
                    </div>
                    <input
                      type="text"
                      name="fullName"
                      required
                      autoComplete="off"
                      value={formData.fullName}
                      onChange={handleNameChange}
                      placeholder="Full Name (e.g. Amit Kumar)"
                      className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Field 2 & 3: Roll No / Employee ID & Branch */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* ID Field */}
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <IdCard className="w-4 h-4 text-purple-400" />
                    </div>
                    <input
                      type="text"
                      name="studentOrEmployeeId"
                      required
                      autoComplete="off"
                      inputMode={isAdminOrFaculty ? 'text' : 'numeric'}
                      maxLength={isAdminOrFaculty ? 20 : 10}
                      value={formData.studentOrEmployeeId}
                      onChange={handleIdChange}
                      placeholder={
                        isAdminOrFaculty
                          ? 'Employee ID (EMP-001)'
                          : '10-digit Roll No (2315000255)'
                      }
                      className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>

                  {/* Branch / Department Custom Cyber Dropdown */}
                  <div className="relative" ref={branchDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setBranchDropdownOpen(!branchDropdownOpen)}
                      className={`w-full flex items-center justify-between pl-3.5 pr-3 py-2.5 rounded-xl bg-[#161330]/90 hover:bg-[#1C183D] border transition-all cursor-pointer text-xs sm:text-sm font-medium ${
                        branchDropdownOpen
                          ? 'border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                          : 'border-purple-500/25 hover:border-purple-400/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className={`truncate ${formData.department ? 'text-white' : 'text-slate-500'}`}>
                          {formData.department || 'Select Branch / Department'}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-purple-300 shrink-0 transition-transform duration-200 ${
                          branchDropdownOpen ? 'rotate-180 text-cyan-400' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {branchDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.96 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 right-0 top-full mt-2 bg-[#0E0C22]/98 backdrop-blur-2xl border border-purple-500/35 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] p-1.5 z-50 max-h-60 overflow-y-auto space-y-1"
                        >
                          {departments.map((dept) => {
                            const isSelected = formData.department === dept;
                            return (
                              <button
                                key={dept}
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({ ...prev, department: dept }));
                                  setBranchDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-md font-semibold'
                                    : 'text-[#C7C3D6] hover:bg-purple-600/20 hover:text-white'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                      isSelected ? 'bg-white' : 'bg-purple-400/60'
                                    }`}
                                  />
                                  <span className="truncate">{dept}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* If Admin selected "Others", optionally let them specify their department */}
                {isAdminOrFaculty && formData.department === 'Others' && (
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <Building className="w-4 h-4 text-purple-400" />
                    </div>
                    <input
                      type="text"
                      value={otherDepartment}
                      onChange={(e) => setOtherDepartment(e.target.value)}
                      placeholder="Specify Branch / Department (e.g. Administration, Dean Office)"
                      className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>
                )}

                {/* Field 4: 6-Digit Admin Allotted ID (ONLY when signing up as Admin/Faculty) */}
                {isAdminOrFaculty && (
                  <div>
                    <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-cyan-400/50 focus-within:border-cyan-300 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all">
                      <div className="pl-3.5 text-cyan-400 pointer-events-none">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="off"
                        value={adminAllotedId}
                        onChange={handleAdminIdChange}
                        placeholder="6-Digit Admin Allotted ID (e.g. 202601)"
                        className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-400 focus:outline-none text-xs sm:text-sm font-medium font-mono"
                      />
                    </div>
                    <p className="text-[10px] text-cyan-400 font-mono mt-1 pl-2">
                      * Mandatory 6-digit authorized Admin Allotted ID required
                    </p>
                  </div>
                )}

                {/* Field 5: Gmail Address (Must end with @gmail.com) */}
                <div>
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <Mail className="w-4 h-4 text-cyan-400" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      required
                      autoComplete="off"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Gmail Address (ending with @gmail.com)"
                      className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Field 6 & 7: Phone (Mandatory 10 digits) & 4-digit PIN */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Phone */}
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <Phone className="w-4 h-4 text-purple-400" />
                    </div>
                    <input
                      type="tel"
                      name="phone"
                      required
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="off"
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      placeholder="10-digit Mobile No (7505906002)"
                      className="w-full pl-3 pr-4 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>

                  {/* 4-digit Numeric PIN */}
                  <div className="relative flex items-center rounded-xl bg-[#161330]/90 border border-purple-500/25 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] transition-all">
                    <div className="pl-3.5 text-purple-400/80 pointer-events-none">
                      <Lock className="w-4 h-4 text-cyan-400" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      inputMode="numeric"
                      maxLength={4}
                      autoComplete="new-password"
                      value={formData.password}
                      onChange={handlePinChange}
                      placeholder="4-digit PIN (••••)"
                      className="w-full pl-3 pr-9 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="pr-3 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title={showPassword ? 'Hide PIN' : 'Show PIN'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Checkbox: Sign up as Admin / Faculty */}
                <div className="flex items-center gap-2 pt-1 px-1">
                  <input
                    type="checkbox"
                    id="adminSignUpCheck"
                    checked={isAdminOrFaculty}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsAdminOrFaculty(checked);
                      setError('');
                      if (!checked && formData.department === 'Others') {
                        setFormData((prev) => ({ ...prev, department: '' }));
                        setOtherDepartment('');
                      }
                    }}
                    className="w-4 h-4 rounded border-purple-500/40 bg-[#161330] text-cyan-500 focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#06B6D4]"
                  />
                  <label
                    htmlFor="adminSignUpCheck"
                    className="text-xs sm:text-sm text-slate-300 hover:text-white select-none cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Sign up as Admin/Faculty</span>
                    {isAdminOrFaculty && (
                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-bold">
                        (Admin Mode)
                      </span>
                    )}
                  </label>
                </div>

                {/* Submit Action: Sign Up Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_35px_rgba(124,58,237,0.5)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>
                    {loading
                      ? 'Creating Account...'
                      : isAdminOrFaculty
                      ? 'Sign Up as Admin'
                      : 'Sign Up'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Sub-text: Login Link */}
              <div className="text-center mt-5 pt-3 border-t border-purple-500/15">
                <p className="text-xs text-slate-400">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#38BDF8] hover:underline"
                  >
                    Login
                  </Link>
                </p>
              </div>
            </div>

            {/* Bottom Security Note */}
            <div className="pt-3 text-center">
              <span className="text-[10px] font-mono text-slate-500">
                🔒 CampusConnect Identity Verification & Access Control
              </span>
            </div>

          </div>

          {/* ========================================================
              RIGHT PANEL: Concert Crowd + RGB Coding Keyboard & Laptop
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
            <div className="absolute inset-0 bg-gradient-to-l from-[#0A071A]/40 via-transparent to-[#0A071A]/60" />

            {/* Top Badges */}
            <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161233]/80 backdrop-blur-md border border-cyan-400/40 text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 shadow-md">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Verified Passes</span>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-300 bg-[#0E0C24]/70 px-2.5 py-1 rounded-full border border-purple-500/30 backdrop-blur-md">
                <Flame className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
                <span>Festivals & Hackathons</span>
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
                  Your Digital Ticket to Campus Life
                </h3>
                <p className="text-xs text-[#A19BB5] mt-1 line-clamp-2">
                  Instant registration for college concerts, technical hackathons, cultural festivals, and athletic tournaments.
                </p>
                <div className="mt-3 pt-3 border-t border-purple-500/15 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>✨ Seamless OTP Check-In</span>
                  <span className="text-cyan-400 font-bold">● Free Passes</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default Register;
