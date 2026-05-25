import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, duration = 4000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-rose-500" />,
    info: <Info className="h-5 w-5 text-sky-500" />
  };

  const colors = {
    success: 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200/50 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-200',
    error: 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200/50 dark:border-rose-900/30 text-rose-800 dark:text-rose-200',
    info: 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-200/50 dark:border-sky-900/30 text-sky-800 dark:text-sky-200'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 15, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className={`fixed top-5 right-5 z-50 flex items-center p-4 rounded-xl border backdrop-blur-md shadow-lg max-w-sm ${colors[type]}`}
    >
      <div className="flex-shrink-0 mr-3">{icons[type]}</div>
      <div className="flex-grow font-medium text-sm pr-4">{message}</div>
      <button
        onClick={onClose}
        className="flex-shrink-0 ml-auto bg-transparent border-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
};

export default Toast;
