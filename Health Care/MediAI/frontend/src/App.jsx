import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, Link, NavLink, useLocation } from 'react-router-dom';
import { HeartPulse, Sun, Moon, LogOut, Menu, X } from 'lucide-react';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import SymptomAnalyzer from './pages/SymptomAnalyzer';
import HealthChat from './pages/HealthChat';
import DietPlanner from './pages/DietPlanner';
import ReportAnalyzer from './pages/ReportAnalyzer';
import HealthTracker from './pages/HealthTracker';
import HistoryLog from './pages/HistoryLog';
import ProfilePage from './pages/ProfilePage';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Disclaimer from './components/Disclaimer';
import { api } from './services/api';

// Protected Route Guard Component
const ProtectedLayout = ({ user, handleLogout, darkMode, setDarkMode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const token = localStorage.getItem('token');

  // Auto-close mobile menu on route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#0B0F19] transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <Sidebar 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        user={user} 
        handleLogout={handleLogout} 
      />

      {/* Sidebar - Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-xs flex flex-col bg-white dark:bg-[#111625] h-full shadow-2xl z-50 border-r border-slate-200 dark:border-slate-800 animate-slide-in">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-slate-800">
              <div className="bg-sky-500/10 dark:bg-sky-500/20 p-2 rounded-xl text-sky-500">
                <HeartPulse className="h-6 w-6 animate-pulse" />
              </div>
              <span className="font-outfit font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-blue-500 to-royal-600">
                MediAI
              </span>
            </div>

            <nav className="flex-grow py-6 px-4 space-y-1.5 overflow-y-auto">
              {[
                { name: 'Dashboard', path: '/dashboard' },
                { name: 'Symptom Analyzer', path: '/symptom-analyzer' },
                { name: 'AI Health Chat', path: '/chat' },
                { name: 'Diet Planner', path: '/diet-planner' },
                { name: 'Report Analyzer', path: '/report-analyzer' },
                { name: 'Health Tracker', path: '/health-tracker' },
                { name: 'Medical History', path: '/history' },
                { name: 'Profile Page', path: '/profile' }
              ].map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-sky-500/10 to-blue-500/10 text-sky-600 dark:text-sky-400 border-l-4 border-sky-500 shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-800'
                    }
                  `}
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="text-[10px] text-slate-400 text-center leading-normal">
                This app is for informational support only.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="flex-grow py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 font-semibold text-xs flex justify-center gap-1 items-center"
                >
                  {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-royal-500" />}
                  Toggle
                </button>
                <button
                  onClick={handleLogout}
                  className="py-2 px-4 rounded-xl border border-rose-200 dark:border-rose-950/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-semibold text-xs flex items-center gap-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  Exit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex-grow flex flex-col h-full overflow-hidden">
        {/* Top Navbar */}
        <Navbar 
          onMobileMenuToggle={() => setMobileMenuOpen(true)} 
          user={user}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          handleLogout={handleLogout}
        />
        
        {/* Dynamic Inner views */}
        <main className="flex-grow overflow-y-auto px-6 py-6 md:px-8 bg-slate-50 dark:bg-[#0B0F19] transition-colors duration-300">
          <Disclaimer variant="banner" />
          <div className="max-w-6xl mx-auto py-4">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};

function App() {
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark' || 
    (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);

  // Sync dark class to DOM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Load and hydrate profile if token exists
  useEffect(() => {
    const hydrateUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profile = await api.getProfile();
          setUser(profile);
        } catch (e) {
          console.error("Hydration failed (token expired/invalid):", e);
          handleLogout();
        }
      }
    };
    hydrateUser();
  }, []);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleLoginSuccess = (loginData) => {
    localStorage.setItem('token', loginData.token);
    setUser(loginData.user);
    triggerToast("Welcome back! Login successful.");
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    triggerToast("Logged out successfully.", "info");
  };

  return (
    <BrowserRouter>
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage user={user} handleLogout={handleLogout} />} />
        <Route 
          path="/login" 
          element={
            user 
              ? <Navigate to="/dashboard" replace /> 
              : <AuthPage onLoginSuccess={handleLoginSuccess} triggerToast={triggerToast} />
          } 
        />

        {/* Protected Dashboard Routes */}
        <Route 
          element={
            <ProtectedLayout 
              user={user} 
              handleLogout={handleLogout} 
              darkMode={darkMode} 
              setDarkMode={setDarkMode} 
            />
          }
        >
          <Route path="/dashboard" element={<Dashboard user={user} triggerToast={triggerToast} />} />
          <Route path="/symptom-analyzer" element={<SymptomAnalyzer user={user} triggerToast={triggerToast} />} />
          <Route path="/chat" element={<HealthChat user={user} triggerToast={triggerToast} />} />
          <Route path="/diet-planner" element={<DietPlanner user={user} triggerToast={triggerToast} />} />
          <Route path="/report-analyzer" element={<ReportAnalyzer user={user} triggerToast={triggerToast} />} />
          <Route path="/health-tracker" element={<HealthTracker user={user} triggerToast={triggerToast} />} />
          <Route path="/history" element={<HistoryLog user={user} triggerToast={triggerToast} />} />
          <Route path="/profile" element={<ProfilePage user={user} setUser={setUser} triggerToast={triggerToast} />} />
        </Route>

        {/* Catch-all Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
