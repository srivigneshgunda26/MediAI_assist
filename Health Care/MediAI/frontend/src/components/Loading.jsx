import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

const Loading = ({ message }) => {
  const defaultMessages = [
    "Analyzing physiological factors...",
    "Consulting clinical standards...",
    "Securing your analytical health report...",
    "Correlating clinical symptoms safely...",
    "Synthesizing wellness recommendations..."
  ];

  const [activeMessage, setActiveMessage] = useState(message || defaultMessages[0]);

  useEffect(() => {
    if (message) return;
    
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % defaultMessages.length;
      setActiveMessage(defaultMessages[index]);
    }, 2800);
    
    return () => clearInterval(interval);
  }, [message]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-card p-8 rounded-2xl flex flex-col items-center max-w-sm text-center shadow-2xl border-white/20 dark:border-slate-800/80"
      >
        <div className="relative mb-5 flex items-center justify-center h-16 w-16 rounded-full bg-sky-500/10 dark:bg-sky-500/20 text-sky-500">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-sky-500/5 dark:bg-sky-500/10"
          />
          <Activity className="h-8 w-8 animate-pulse" />
        </div>
        
        <h3 className="font-outfit font-bold text-lg text-slate-800 dark:text-white mb-2">
          MediAI is processing
        </h3>
        
        <motion.p
          key={activeMessage}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className="text-sm font-medium text-slate-500 dark:text-slate-400 min-h-[40px]"
        >
          {activeMessage}
        </motion.p>
        
        <div className="w-48 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="relative h-full bg-gradient-to-r from-sky-400 to-blue-600 w-1/2 rounded-full"
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Loading;
