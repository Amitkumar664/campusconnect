import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Camera,
  Trash2,
  Check,
  AlertCircle,
  Lock,
  ShieldCheck,
  Mail,
  Phone,
  Building,
  IdCard,
  Sparkles,
  ArrowRight,
  Ticket,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    department: user?.department || '',
    avatarUrl: user?.avatarUrl || ''
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setProfileMsg({ type: 'error', text: 'Please select a valid image file (PNG, JPG, WEBP).' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setProfileMsg({ type: 'error', text: 'Profile image must be smaller than 2 MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Img = reader.result;
      setProfileData((prev) => ({ ...prev, avatarUrl: base64Img }));

      try {
        setProfileLoading(true);
        setProfileMsg({ type: '', text: '' });
        const payload = isAdmin
          ? { ...profileData, avatarUrl: base64Img }
          : { avatarUrl: base64Img };
        const res = await authAPI.updateProfile(payload);
        if (res.data.success) {
          updateUserProfile(res.data.user);
          setProfileMsg({ type: 'success', text: 'Profile picture updated successfully!' });
        }
      } catch (error) {
        setProfileMsg({
          type: 'error',
          text: error.response?.data?.message || 'Failed to upload profile picture.'
        });
      } finally {
        setProfileLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async () => {
    try {
      setProfileLoading(true);
      setProfileMsg({ type: '', text: '' });
      const payload = isAdmin
        ? { ...profileData, avatarUrl: '' }
        : { avatarUrl: '' };
      const res = await authAPI.updateProfile(payload);
      if (res.data.success) {
        setProfileData((prev) => ({ ...prev, avatarUrl: '' }));
        updateUserProfile(res.data.user);
        setProfileMsg({ type: 'success', text: 'Profile picture removed.' });
      }
    } catch (error) {
      setProfileMsg({
        type: 'error',
        text: error.response?.data?.message || 'Failed to remove profile picture.'
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;

    setProfileLoading(true);
    setProfileMsg({ type: '', text: '' });

    try {
      const res = await authAPI.updateProfile(profileData);
      if (res.data.success) {
        updateUserProfile(res.data.user);
        setProfileMsg({ type: 'success', text: 'Profile details updated successfully!' });
      }
    } catch (error) {
      setProfileMsg({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile.'
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const detailItems = [
    {
      label: 'Full Name',
      value: user?.fullName || 'Not specified',
      icon: User,
      accent: 'text-cyan-400'
    },
    {
      label: isAdmin ? 'Employee ID' : 'Roll Number / Student ID',
      value: user?.studentOrEmployeeId || 'N/A',
      icon: IdCard,
      accent: 'text-purple-400',
      mono: true
    },
    {
      label: 'Registered Email',
      value: user?.email || 'N/A',
      icon: Mail,
      accent: 'text-cyan-400'
    },
    {
      label: 'Contact Number',
      value: user?.phone || 'Not provided',
      icon: Phone,
      accent: 'text-purple-400',
      mono: true
    },
    {
      label: 'Branch / Department',
      value: user?.department || 'N/A',
      icon: Building,
      accent: 'text-cyan-400',
      fullWidth: true
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <User className="w-6 h-6 text-cyan-400" />
            <span>Account Settings & Profile</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {isAdmin
              ? 'Manage your administrative profile, photo, and institutional credentials.'
              : 'View your verified campus identity and customize your profile photo.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#161233]/90 border border-purple-500/30 text-xs self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300 font-medium">Verified Campus Account</span>
        </div>
      </div>

      {/* Feedback Banner */}
      {profileMsg.text && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 shadow-lg ${
            profileMsg.type === 'error'
              ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
              : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
          }`}
        >
          {profileMsg.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Check className="w-4 h-4 shrink-0" />
          )}
          <span>{profileMsg.text}</span>
        </motion.div>
      )}

      {/* Hero Identity Card */}
      <div className="relative overflow-hidden rounded-[28px] border border-purple-500/30 bg-[#0E0C22]/95 shadow-[0_25px_70px_rgba(0,0,0,0.85)] group">
        {/* Background Atmospheric Banner */}
        <div
          className="h-32 sm:h-36 w-full bg-cover bg-center relative"
          style={{ backgroundImage: `url('/login-illustration.png')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#070512]/95 via-[#0B091D]/75 to-purple-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C22] via-transparent to-transparent" />

          {/* Subtle Top Pill */}
          <div className="relative z-10 px-6 pt-5 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161233]/85 border border-cyan-400/35 text-[11px] font-mono text-cyan-300 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-pink-400" />
              <span>CAMPUSCONNECT DIGITAL ID</span>
            </div>
            {isAdmin && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-gradient-to-r from-purple-500/25 to-cyan-500/25 border border-cyan-400/40 text-cyan-300 font-mono">
                ADMIN
              </span>
            )}
          </div>
        </div>

        {/* Profile Identity Row */}
        <div className="px-6 sm:px-8 pb-7 -mt-12 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            {/* Large Avatar with Glow & Camera Overlay */}
            <div className="relative shrink-0 self-start">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-1 bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#06B6D4] shadow-[0_0_30px_rgba(6,182,212,0.45)]">
                {profileData.avatarUrl ? (
                  <img
                    src={profileData.avatarUrl}
                    alt={user?.fullName}
                    className="w-full h-full rounded-[14px] object-cover bg-[#0E0C22]"
                  />
                ) : (
                  <div className="w-full h-full rounded-[14px] bg-[#14102E] text-white flex items-center justify-center">
                    <svg
                      viewBox="0 0 36 36"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-16 h-16"
                    >
                      <circle cx="18" cy="13" r="6" fill="white" fillOpacity="0.92" />
                      <path
                        d="M7 31C7 24.9249 11.9249 20 18 20C24.0751 20 29 24.9249 29 31"
                        fill="white"
                        fillOpacity="0.88"
                      />
                    </svg>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={profileLoading}
                className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white border-2 border-[#0E0C22] flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105 disabled:opacity-50"
                title="Change Profile Photo"
              >
                <Camera className="w-4 h-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            {/* Name & Badges */}
            <div className="space-y-1.5 pb-1">
              <h2 className="text-2xl font-display font-extrabold text-white tracking-tight">
                {user?.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-[#161233] border border-purple-500/30 text-cyan-300 font-mono font-semibold">
                  ID: {user?.studentOrEmployeeId}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#161233] border border-purple-500/25 text-slate-300 font-medium">
                  {user?.department}
                </span>
              </div>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          {/* Photo Controls */}
          <div className="flex flex-col sm:items-end gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={profileLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                <span>{profileData.avatarUrl ? 'Change Profile Photo' : 'Upload Profile Photo'}</span>
              </button>

              {profileData.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={profileLoading}
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 hover:text-rose-300 cursor-pointer transition-colors disabled:opacity-50"
                  title="Remove Profile Photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <span className="text-[11px] text-slate-500">
              Supports PNG, JPG, or WEBP up to 2 MB
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Profile Information (Editable ONLY for Admin, Read-Only for Student) */}
        <div className="lg:col-span-2 p-6 sm:p-7 rounded-[26px] bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/25 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-500/20">
            <div>
              <h3 className="text-base font-display font-bold text-white tracking-tight">
                {isAdmin ? 'Update Profile Information' : 'Campus Identity Details'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAdmin
                  ? 'Modify your personal administrative details below.'
                  : 'Verified university registration details linked to your CampusConnect ID.'}
              </p>
            </div>

            {!isAdmin ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold text-amber-300">
                <Lock className="w-3 h-3" />
                <span>Admin-Managed Fields</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Edit Access</span>
              </span>
            )}
          </div>

          {isAdmin ? (
            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5">
                    Full Name
                  </label>
                  <div className="relative flex items-center rounded-xl bg-[#161233] border border-purple-500/25 focus-within:border-cyan-400 transition-colors">
                    <User className="w-4 h-4 text-cyan-400 ml-3.5 shrink-0" />
                    <input
                      type="text"
                      required
                      value={profileData.fullName}
                      onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                      className="w-full px-3 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1.5">
                    Contact Phone
                  </label>
                  <div className="relative flex items-center rounded-xl bg-[#161233] border border-purple-500/25 focus-within:border-cyan-400 transition-colors">
                    <Phone className="w-4 h-4 text-purple-400 ml-3.5 shrink-0" />
                    <input
                      type="text"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      placeholder="10-digit Mobile No"
                      className="w-full px-3 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-semibold mb-1.5">
                  Department / Branch
                </label>
                <div className="relative flex items-center rounded-xl bg-[#161233] border border-purple-500/25 focus-within:border-cyan-400 transition-colors">
                  <Building className="w-4 h-4 text-cyan-400 ml-3.5 shrink-0" />
                  <input
                    type="text"
                    required
                    value={profileData.department}
                    onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                    className="w-full px-3 py-2.5 bg-transparent text-white placeholder-slate-500 focus:outline-none text-xs sm:text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-3.5 rounded-xl bg-[#161233]/60 border border-purple-500/15">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" /> Registered Email
                  </p>
                  <p className="text-xs font-semibold text-white mt-1 truncate">{user?.email}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#161233]/60 border border-purple-500/15">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <IdCard className="w-3.5 h-3.5 text-purple-400" /> Employee ID
                  </p>
                  <p className="text-xs font-semibold text-white font-mono mt-1">
                    {user?.studentOrEmployeeId}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] disabled:opacity-50 text-white font-bold text-xs shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all cursor-pointer"
                >
                  {profileLoading ? 'Saving changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {detailItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`p-4 rounded-2xl bg-[#161233]/75 border border-purple-500/20 flex items-start justify-between gap-3 ${
                        item.fullWidth ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#0E0C22] border border-purple-500/25 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className={`w-4 h-4 ${item.accent}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">{item.label}</p>
                          <p
                            className={`text-xs sm:text-sm font-semibold text-white mt-0.5 truncate ${
                              item.mono ? 'font-mono' : ''
                            }`}
                          >
                            {item.value}
                          </p>
                        </div>
                      </div>
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-1" title="Locked (Admin Only)" />
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-start gap-2.5 text-xs text-slate-300">
                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Students can only update their <span className="text-white font-semibold">profile photo</span>.
                  To update your Full Name, Branch, Roll No, or Contact Number, please contact a Campus Administrator.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Account Permissions & Quick Links */}
        <div className="p-6 rounded-[26px] bg-[#0E0C22]/90 backdrop-blur-xl border border-purple-500/25 shadow-xl space-y-5">
          <div className="pb-3 border-b border-purple-500/20">
            <h3 className="text-base font-display font-bold text-white tracking-tight">
              Account Access & Security
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Active privileges for your campus session.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#161233]/80 border border-purple-500/20 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Profile Photo Update</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Allowed
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#161233]/80 border border-purple-500/20 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Profile Details Edit</span>
              {isAdmin ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Admin Allowed
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Admin Only
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#161233]/80 border border-purple-500/20 flex items-center justify-between">
              <span className="text-slate-300 font-medium">Account Status</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                Active & Verified
              </span>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => navigate('/admin/users')}
                className="w-full px-4 py-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] border border-purple-500/30 text-xs font-semibold text-white flex items-center justify-between transition-all cursor-pointer group"
              >
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-cyan-400" />
                  Manage Student Directory
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/student/my-tickets')}
                className="w-full px-4 py-2.5 rounded-xl bg-[#161233] hover:bg-[#1E1945] border border-purple-500/30 text-xs font-semibold text-white flex items-center justify-between transition-all cursor-pointer group"
              >
                <span className="flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-cyan-400" />
                  View My Digital Tickets
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
