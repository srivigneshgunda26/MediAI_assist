import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartPulse, Mail, Lock, User, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import Loading from '../components/Loading';

const AuthPage = ({ onLoginSuccess, triggerToast }) => {
  const navigate = useNavigate();
  
  // 'login', 'register', or 'forgot'
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form parameters
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  
  const validateEmail = (val) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(val);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError("Please enter your name.");
    if (!validateEmail(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters long.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    try {
      await api.register({ email, password, name });
      triggerToast("Registration successful! Please log in.");
      setMode('login');
      // Reset form
      setPassword('');
      setConfirmPassword('');
    } catch (e) {
      setError(e.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateEmail(email)) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");

    setLoading(true);
    try {
      const response = await api.login({ email, password });
      onLoginSuccess(response);
      navigate('/dashboard');
    } catch (e) {
      setError(e.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!validateEmail(email)) return setError("Please enter a valid email address.");

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      triggerToast("If that email exists in our system, we have sent a reset password link.", "info");
      setMode('login');
    }, 1500);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-slate-50 text-slate-800 dark:bg-[#0B0F19] dark:text-slate-200 p-4 transition-colors duration-300">
      {loading && <Loading />}
      
      {/* Background visual glows */}
      <div className="absolute inset-0 bg-gradient-to-tr from-sky-400/5 via-blue-500/0 to-royal-500/5 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 h-72 w-72 bg-sky-500/10 rounded-full blur-3xl opacity-40 animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 bg-royal-500/10 rounded-full blur-3xl opacity-40 animate-pulse-slow pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Brand Link */}
        <div className="flex items-center justify-center gap-2 mb-8 cursor-pointer select-none" onClick={() => navigate('/')}>
          <div className="bg-sky-500/10 p-2 rounded-xl text-sky-500">
            <HeartPulse className="h-6 w-6 animate-pulse" />
          </div>
          <span className="font-outfit font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-blue-500 to-royal-600">
            MediAI
          </span>
        </div>

        {/* Outer Form Card */}
        <div className="glass-card p-8 rounded-3xl border-white/20 dark:border-slate-800/80 shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            
            {/* REGISTER MODE */}
            {mode === 'register' && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h3 className="font-outfit font-extrabold text-2xl text-slate-800 dark:text-white">Create Account</h3>
                  <p className="text-xs text-slate-400 font-semibold">Join MediAI today for clinical assistant support.</p>
                </div>

                {error && (
                  <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl font-bold">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Create Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                  >
                    Register Account <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <p className="text-center text-xs text-slate-400 font-semibold pt-4">
                  Already have an account?{' '}
                  <span 
                    onClick={() => { setMode('login'); setError(null); }} 
                    className="text-sky-500 hover:underline cursor-pointer"
                  >
                    Log In
                  </span>
                </p>
              </motion.div>
            )}

            {/* LOGIN MODE */}
            {mode === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <h3 className="font-outfit font-extrabold text-2xl text-slate-800 dark:text-white">Welcome Back</h3>
                  <p className="text-xs text-slate-400 font-semibold">Enter your secure credentials to continue.</p>
                </div>

                {error && (
                  <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl font-bold animate-shake">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Password</label>
                      <span 
                        onClick={() => { setMode('forgot'); setError(null); }} 
                        className="text-[10px] font-bold text-sky-500 hover:underline cursor-pointer"
                      >
                        Forgot?
                      </span>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                  >
                    Enter Workspace <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <p className="text-center text-xs text-slate-400 font-semibold pt-4">
                  New to MediAI?{' '}
                  <span 
                    onClick={() => { setMode('register'); setError(null); }} 
                    className="text-sky-500 hover:underline cursor-pointer"
                  >
                    Register Free
                  </span>
                </p>
              </motion.div>
            )}

            {/* FORGOT PASSWORD MODE */}
            {mode === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-2 text-sky-500 cursor-pointer" onClick={() => setMode('login')}>
                  <ArrowLeft className="h-4 w-4" />
                  <span className="text-[10px] font-bold tracking-wider block uppercase">Back to Login</span>
                </div>
                
                <div className="space-y-1">
                  <h3 className="font-outfit font-extrabold text-2xl text-slate-800 dark:text-white">Recover Password</h3>
                  <p className="text-xs text-slate-400 font-semibold">Enter your account email to receive a recovery token.</p>
                </div>

                {error && (
                  <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl font-bold">
                    {error}
                  </div>
                )}

                <form onSubmit={handleForgotSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
                  >
                    Send Recovery Code <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
