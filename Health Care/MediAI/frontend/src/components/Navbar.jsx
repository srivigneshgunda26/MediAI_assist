import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, User, HeartPulse, Sun, Moon, LogOut } from 'lucide-react';

const Navbar = ({ onMobileMenuToggle, user, darkMode, setDarkMode, handleLogout }) => {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);

  // Map paths to clean headings
  const pageTitles = {
    '/dashboard': 'Personal Dashboard',
    '/symptom-analyzer': 'AI Symptom Analyzer',
    '/chat': 'AI Medical Chatbot',
    '/diet-planner': 'AI Diet & Wellness Planner',
    '/report-analyzer': 'Medical Report Analyzer',
    '/health-tracker': 'Daily Health Tracker',
    '/history': 'Medical History Logs',
    '/profile': 'User Profile Settings'
  };

  const getPageTitle = () => {
    return pageTitles[location.pathname] || 'MediAI Space';
  };

  const notifications = [
    { id: 1, text: "Hydration reminder: Drink 250ml of water.", time: "10 mins ago" },
    { id: 2, text: "Check: Log your weight today to keep history accurate.", time: "2 hours ago" },
    { id: 3, text: "AI Analysis: Symptom report generated successfully.", time: "1 day ago" }
  ];

  return (
    <header className="h-20 w-full flex items-center justify-between px-6 bg-white/80 dark:bg-[#111625]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 z-30 sticky top-0">
      
      {/* Mobile Drawer Trigger & Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMobileMenuToggle}
          className="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800/60"
        >
          <Menu className="h-6 w-6" />
        </button>
        
        {/* Heart logo on mobile header */}
        <div className="lg:hidden bg-sky-500/10 dark:bg-sky-500/20 p-2 rounded-lg text-sky-500">
          <HeartPulse className="h-5 w-5 animate-pulse" />
        </div>
        
        <h1 className="font-outfit font-bold text-xl md:text-2xl text-slate-800 dark:text-white leading-tight">
          {getPageTitle()}
        </h1>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Light/Dark Toggle (Visible on tablet/mobile where sidebar is hidden) */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 lg:hidden"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-royal-500" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white transition-all duration-200"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500 animate-ping" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-card p-4 rounded-xl border border-white/20 dark:border-slate-800 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
                <span className="font-outfit font-bold text-sm text-slate-800 dark:text-white">Quick Reminders</span>
                <span className="text-[10px] bg-sky-500/10 text-sky-500 px-2 py-0.5 rounded-full font-bold">New</span>
              </div>
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{n.text}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Shortcut */}
        {user && (
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-400 to-royal-500 flex items-center justify-center font-outfit font-bold text-white shadow-md select-none">
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
        )}

        {/* Mobile Logout trigger */}
        <button
          onClick={handleLogout}
          className="p-2.5 rounded-xl border border-rose-200 dark:border-rose-950/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 lg:hidden"
          title="Logout"
        >
          <LogOut className="h-4.5 w-4.5" />
        </button>
      </div>

    </header>
  );
};

export default Navbar;
