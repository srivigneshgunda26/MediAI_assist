import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Activity, 
  MessageSquare, 
  Utensils, 
  FileText, 
  TrendingUp, 
  History, 
  User, 
  LogOut, 
  Sun, 
  Moon,
  HeartPulse
} from 'lucide-react';
import Disclaimer from './Disclaimer';

const Sidebar = ({ darkMode, setDarkMode, user, handleLogout }) => {
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: 'Symptom Analyzer', path: '/symptom-analyzer', icon: <Activity className="h-5 w-5" /> },
    { name: 'AI Health Chat', path: '/chat', icon: <MessageSquare className="h-5 w-5" /> },
    { name: 'Diet Planner', path: '/diet-planner', icon: <Utensils className="h-5 w-5" /> },
    { name: 'Report Analyzer', path: '/report-analyzer', icon: <FileText className="h-5 w-5" /> },
    { name: 'Health Tracker', path: '/health-tracker', icon: <TrendingUp className="h-5 w-5" /> },
    { name: 'Medical History', path: '/history', icon: <History className="h-5 w-5" /> },
    { name: 'Profile Page', path: '/profile', icon: <User className="h-5 w-5" /> }
  ];

  return (
    <aside className="w-72 flex-shrink-0 hidden lg:flex flex-col h-full bg-white dark:bg-[#111625] border-r border-slate-200 dark:border-slate-800 transition-colors duration-300">
      {/* Brand Header */}
      <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-200 dark:border-slate-800">
        <div className="bg-sky-500/10 dark:bg-sky-500/20 p-2 rounded-xl text-sky-500">
          <HeartPulse className="h-6 w-6 animate-pulse" />
        </div>
        <span className="font-outfit font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-blue-500 to-royal-600">
          MediAI
        </span>
      </div>

      {/* Navigation List */}
      <nav className="flex-grow py-6 px-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
              ${isActive 
                ? 'bg-gradient-to-r from-sky-500/10 to-blue-500/10 text-sky-600 dark:text-sky-400 border-l-4 border-sky-500 shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-800 dark:hover:text-slate-200'
              }
            `}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer / Utilities section */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
        
        {/* Profile Card Preview */}
        {user && (
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-400 to-royal-500 flex items-center justify-center font-outfit font-bold text-white shadow-md">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="flex-grow min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        {/* Sidebar Mini Disclaimer */}
        <div className="text-[10px] text-slate-400 leading-normal text-center bg-slate-50 dark:bg-slate-800/20 py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800/10">
          Informational support only. Not a medical substitute.
        </div>

        {/* Action Row */}
        <div className="flex items-center justify-between gap-2">
          {/* Light/Dark Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex-grow flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-700 dark:hover:text-slate-200 font-semibold text-xs transition-all"
            title="Toggle theme"
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4 text-amber-500" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-royal-500" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Logout Trigger */}
          <button
            onClick={handleLogout}
            className="p-2 py-2 px-3.5 rounded-xl border border-rose-200 dark:border-rose-950/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-semibold text-xs flex items-center gap-2 transition-all"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
