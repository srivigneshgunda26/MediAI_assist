import React from 'react';
import { ShieldAlert } from 'lucide-react';

const Disclaimer = ({ variant = 'card' }) => {
  const disclaimerText = "This application provides informational support only and is not a substitute for professional medical advice.";

  if (variant === 'banner') {
    return (
      <div className="w-full bg-amber-500/10 border-b border-amber-500/20 py-2.5 px-4 flex items-center justify-center text-center text-xs font-semibold text-amber-700 dark:text-amber-300">
        <ShieldAlert className="h-4 w-4 mr-2 flex-shrink-0 text-amber-500 animate-pulse" />
        <span>{disclaimerText}</span>
      </div>
    );
  }

  return (
    <div className="glass-card bg-amber-500/5 dark:bg-amber-500/5 border-amber-500/20 dark:border-amber-500/10 p-4 rounded-xl flex items-start gap-3 my-4">
      <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
      <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
        <strong className="text-amber-700 dark:text-amber-400 block mb-0.5">Important Medical Notice</strong>
        {disclaimerText} Always consult with a licensed physician or healthcare professional before making clinical decisions.
      </div>
    </div>
  );
};

export default Disclaimer;
