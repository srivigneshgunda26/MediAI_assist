import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  User, 
  Calendar, 
  Users, 
  Clipboard, 
  Sparkles, 
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const SymptomAnalyzer = ({ user, triggerToast }) => {
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState(user?.age || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [medHistory, setMedHistory] = useState(user?.medical_history || '');
  const [model, setModel] = useState('google/gemini-2.5-flash');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      triggerToast("Please describe your symptoms.", "error");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.analyzeSymptoms({
        symptoms,
        age: age ? parseInt(age) : null,
        gender: gender || null,
        medical_history: medHistory || null,
        model
      });
      setResult(response.analysis);
      triggerToast("Symptom report generated successfully!");
    } catch (err) {
      console.error(err);
      triggerToast(err.message || "Failed to analyze symptoms. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSymptoms('');
    setResult(null);
  };

  // Safe client-side markdown formatter
  const formatAnalysisText = (txt) => {
    if (!txt) return '';
    let parsed = txt;
    // Bolding
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-white">$1</strong>');
    
    // Headers ##
    parsed = parsed.replace(/^##\s+(.*?)$/gm, '<h4 class="font-outfit font-extrabold text-base text-slate-800 dark:text-white mt-6 mb-3 pb-1 border-b border-slate-100 dark:border-slate-800">$1</h4>');
    
    // Headers ###
    parsed = parsed.replace(/^###\s+(.*?)$/gm, '<h5 class="font-outfit font-bold text-sm text-slate-800 dark:text-white mt-4 mb-2">$1</h5>');
    
    // List bullet points
    parsed = parsed.replace(/^[-*]\s+(.*?)$/gm, '<li class="ml-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed my-1.5">$1</li>');
    
    // Paragraph spaces
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('<h') || line.trim().startsWith('<li') || line.trim() === '') return line;
      return `<p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed my-2 font-medium">${line}</p>`;
    }).join('\n');

    return parsed;
  };

  // Guess severity level from text to show visual indicators
  const getSeverityLevel = () => {
    if (!result) return null;
    const lower = result.toLowerCase();
    if (lower.includes("severity assessment: high") || lower.includes("severity: high") || lower.includes("**high**") || lower.includes("high severity")) {
      return { label: "HIGH SEVERITY", color: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400" };
    }
    if (lower.includes("severity assessment: medium") || lower.includes("severity: medium") || lower.includes("**medium**") || lower.includes("medium severity")) {
      return { label: "MEDIUM SEVERITY", color: "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400" };
    }
    return { label: "LOW SEVERITY", color: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" };
  };

  const severity = getSeverityLevel();

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading />}

      <AnimatePresence mode="wait">
        
        {/* INPUT WIZARD FORM */}
        {!result ? (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card p-6 md:p-8 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6"
          >
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sky-500">
                  <Activity className="h-5 w-5 animate-pulse" />
                  <span className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white">AI Symptom Analysis</span>
                </div>
                <p className="text-xs text-slate-400 font-semibold">Enter details below to generate structural clinical suggestions.</p>
              </div>
              
              {/* Model Choice */}
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10px] font-bold outline-none cursor-pointer"
              >
                <option value="google/gemini-2.5-flash">Gemini 2.5 Flash (Fast)</option>
                <option value="meta-llama/llama-3.3-70b-instruct">Llama 3.3 70B (Intense)</option>
                <option value="mistralai/mistral-large">Mistral Large (Reasoning)</option>
              </select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Primary Symptom Textarea */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Describe Symptoms</label>
                <textarea
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="E.g., fever, mild headache, fatigue for past 2 days after working out."
                  rows={4}
                  className="w-full py-3.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>

              {/* Patient Profile Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Age */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Patient Age (Optional)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Patient Gender (Optional)</label>
                  <div className="relative">
                    <Users className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold cursor-pointer outline-none appearance-none"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Personal Medical History Fallbacks */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Chronic Illness / Medical History (Optional)</label>
                <div className="relative">
                  <Clipboard className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={medHistory}
                    onChange={(e) => setMedHistory(e.target.value)}
                    placeholder="E.g., asthma, hypertension, penicillin allergy."
                    className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
              >
                Analyze Symptoms <Sparkles className="h-4.5 w-4.5" />
              </button>

            </form>

            <Disclaimer variant="card" />
          </motion.div>
        ) : (
          /* ANALYSIS RESULT DISPLAY PANEL */
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-card p-6 md:p-8 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6"
          >
            {/* Header controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <h4 className="font-outfit font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-sky-500" />
                  Analysis Report Generated
                </h4>
                <p className="text-[10px] text-slate-400">Created via {model.split('/').pop()}</p>
              </div>

              {/* Refresh / Reset Button */}
              <button
                onClick={handleReset}
                className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold text-xs flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                <span>New Analysis</span>
              </button>
            </div>

            {/* Severity Flag Bar */}
            {severity && (
              <div className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-xs ${severity.color}`}>
                <AlertTriangle className="h-5 w-5 flex-shrink-0 animate-bounce" />
                <span>Computed severity factor: {severity.label}</span>
              </div>
            )}

            {/* Structured Medical analysis output */}
            <div className="bg-slate-50/50 dark:bg-[#0E1322] border border-slate-100 dark:border-slate-850 p-6 rounded-2xl prose dark:prose-invert max-w-none">
              <div 
                className="space-y-4"
                dangerouslySetInnerHTML={{ __html: formatAnalysisText(result) }} 
              />
            </div>

            {/* Permanent Warning Bottom Disclaimer */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-xs text-amber-700 dark:text-amber-400 font-semibold leading-relaxed">
              <strong>Clinical Action Notice:</strong> This clinical analysis does not construct an official diagnostic record. If symptoms represent a high danger or indicators persist, contact a licensed emergency center or your doctor immediately.
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default SymptomAnalyzer;
