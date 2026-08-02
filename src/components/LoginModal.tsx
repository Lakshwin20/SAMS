import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, User, Eye, EyeOff, ShieldCheck, KeyRound, AlertCircle, Sparkles } from 'lucide-react';
import { SchoolSettings } from '../types';

interface LoginModalProps {
  settings: SchoolSettings;
  onLoginSuccess: (
    username: string,
    email?: string,
    role?: 'Administrator' | 'Faculty Teacher' | 'Department Head' | 'Auditor',
    authProvider?: 'google' | 'password'
  ) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ settings, onLoginSuccess }) => {
  const [username, setUsername] = useState('teacher');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    if (username.toLowerCase().includes('student')) {
      setError('Access Restricted: Student logins are disabled. Only teachers and faculty can access SAMS.');
      return;
    }

    setError('');
    const isAdmin = username.toLowerCase() === 'admin';
    onLoginSuccess(
      username,
      isAdmin ? 'admin@csacademy.edu' : `${username}@csacademy.edu`,
      isAdmin ? 'Administrator' : 'Faculty Teacher',
      'password'
    );
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1220] p-4 sm:p-6 overflow-y-auto">
      {/* Background Ambient Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-[#111827] border border-gray-800 shadow-2xl rounded-[24px] p-8 relative z-10 overflow-hidden backdrop-blur-xl"
      >
        {/* Top Header & Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-4 shadow-lg shadow-emerald-500/10">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Smart Attendance Management
          </h1>
          <p className="text-xs text-emerald-400 font-semibold tracking-wider uppercase mt-1">
            {settings.schoolName}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Secure Faculty & Teacher Portal Login
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-3.5 rounded-[12px] bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
              Faculty Username / ID
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin or teacher"
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[14px] pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#0B1220] border border-gray-800 rounded-[14px] pl-10 pr-10 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-800 bg-[#0B1220] text-emerald-500 focus:ring-emerald-500 accent-emerald-500"
              />
              <span>Remember Me</span>
            </label>

            <button
              type="button"
              onClick={() => setIsForgotPasswordOpen(true)}
              className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
            >
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-bold rounded-[14px] shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-sm mt-2"
          >
            <span>Access SAMS Workspace</span>
            <KeyRound className="w-4 h-4" />
          </motion.button>
        </form>

        {/* Demo Credentials Hint */}
        <div className="mt-6 p-3 rounded-[12px] bg-[#0B1220]/80 border border-gray-800 text-center">
          <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Demo Faculty Login: </span>
            <strong className="text-emerald-400 font-mono">teacher</strong> / <strong className="text-emerald-400 font-mono">password123</strong>
          </p>
        </div>

        <p className="text-[11px] text-gray-500 text-center mt-6">
          SAMS v3.2 Pro • Powered by OpenCV & Web AI
        </p>
      </motion.div>

      {/* Forgot Password Drawer / Modal */}
      <AnimatePresence>
        {isForgotPasswordOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#111827] border border-gray-800 rounded-[20px] p-6 shadow-2xl relative"
            >
              <h3 className="text-lg font-bold text-white mb-2">Reset Password</h3>
              <p className="text-xs text-gray-400 mb-4">
                Enter your registered faculty email address. We will send a secure password reset link.
              </p>

              {resetSent ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-[12px] text-center text-xs text-emerald-400 mb-4">
                  Password reset link sent to <strong>{resetEmail}</strong>. Please check your inbox!
                </div>
              ) : (
                <form onSubmit={handleResetSubmit} className="space-y-3">
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="faculty@csacademy.edu"
                    className="w-full bg-[#0B1220] border border-gray-800 rounded-[12px] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1220] font-semibold text-xs rounded-[12px]"
                  >
                    Send Reset Link
                  </button>
                </form>
              )}

              <button
                onClick={() => {
                  setIsForgotPasswordOpen(false);
                  setResetSent(false);
                }}
                className="w-full mt-2 py-2 text-xs text-gray-400 hover:text-white"
              >
                Back to Login
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
