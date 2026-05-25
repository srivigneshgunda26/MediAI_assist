import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Utensils, 
  Sparkles, 
  RotateCcw, 
  CheckCircle,
  TrendingUp,
  Flame,
  Apple,
  Scale
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const DietPlanner = ({ user, triggerToast }) => {
  const [height, setHeight] = useState(user?.height || '');
  const [weight, setWeight] = useState(user?.weight || '');
  const [age, setAge] = useState(user?.age || '');
  const [fitnessGoal, setFitnessGoal] = useState('Weight Loss');
  const [foodPreferences, setFoodPreferences] = useState('');
  const [model, setModel] = useState('google/gemini-2.5-flash');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!height || !weight || !age) {
      triggerToast("Please fill in height, weight, and age to evaluate daily energy expenditure.", "error");
      return;
    }
    if (!fitnessGoal) {
      triggerToast("Please choose a fitness goal.", "error");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.generateDiet({
        height: parseFloat(height),
        weight: parseFloat(weight),
        age: parseInt(age),
        fitness_goal: fitnessGoal,
        food_preferences: foodPreferences || null,
        model
      });
      setResult(response.diet_plan);
      triggerToast("Nutritional plan generated successfully!");
    } catch (err) {
      console.error(err);
      triggerToast(err.message || "Failed to generate diet plan. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
  };

  // Safe client-side markdown formatter
  const formatDietText = (txt) => {
    if (!txt) return '';
    let parsed = txt;
    
    // Bolding
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-white">$1</strong>');
    
    // Headers ##
    parsed = parsed.replace(/^##\s+(.*?)$/gm, '<h4 class="font-outfit font-extrabold text-base text-slate-800 dark:text-white mt-6 mb-3 pb-1 border-b border-slate-100 dark:border-slate-800">$1</h4>');
    
    // Headers ###
    parsed = parsed.replace(/^###\s+(.*?)$/gm, '<h5 class="font-outfit font-bold text-sm text-slate-800 dark:text-white mt-4 mb-2">$1</h5>');
    
    // List bullet points
    parsed = parsed.replace(/^[-*]\s+(.*?)$/gm, '<li class="ml-5 list-disc text-xs text-slate-650 dark:text-slate-300 leading-relaxed my-1.5 font-semibold">$1</li>');
    
    // Paragraph spaces
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('<h') || line.trim().startsWith('<li') || line.trim() === '') return line;
      return `<p class="text-xs text-slate-600 dark:text-slate-350 leading-relaxed my-2 font-medium">${line}</p>`;
    }).join('\n');

    return parsed;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading />}

      <AnimatePresence mode="wait">
        
        {/* INPUT SPECIFICATIONS DIALOG */}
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
                  <Utensils className="h-5 w-5 animate-pulse" />
                  <span className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white">AI Diet & Wellness Planner</span>
                </div>
                <p className="text-xs text-slate-400 font-semibold">Enter your body composition metrics and fitness goals below.</p>
              </div>

              {/* Model Choice */}
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10px] font-bold outline-none cursor-pointer"
              >
                <option value="google/gemini-2.5-flash">Gemini 2.5 Flash</option>
                <option value="meta-llama/llama-3.3-70b-instruct">Llama 3.3 70B</option>
                <option value="mistralai/mistral-large">Mistral Large</option>
              </select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Profile Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Height */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Height (cm)</label>
                  <div className="relative">
                    <TrendingUp className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="e.g. 175"
                      className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Weight */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Weight (kg)</label>
                  <div className="relative">
                    <Scale className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="e.g. 72"
                      className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Age (years)</label>
                  <div className="relative">
                    <Flame className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 26"
                      className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Fitness Goal */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Primary Fitness Target</label>
                <div className="relative">
                  <Apple className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <select
                    value={fitnessGoal}
                    onChange={(e) => setFitnessGoal(e.target.value)}
                    className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold cursor-pointer outline-none appearance-none"
                  >
                    <option value="Weight Loss">Weight Loss (Caloric Deficit)</option>
                    <option value="Muscle Gain">Muscle Gain (Caloric Surplus)</option>
                    <option value="Maintenance">Maintenance (TDEE balance)</option>
                    <option value="Healthy Lifestyle">Healthy Lifestyle & Wellness</option>
                    <option value="Endurance">Endurance & Athletic Training</option>
                  </select>
                </div>
              </div>

              {/* Food preferences */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Preferences, Restrictions & Allergies</label>
                <textarea
                  value={foodPreferences}
                  onChange={(e) => setFoodPreferences(e.target.value)}
                  placeholder="E.g., Vegetarian diet, keto style, gluten-free, peanut allergy, high protein."
                  rows={3}
                  className="w-full py-3.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>

              {/* Action Button */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
              >
                Synthesize Diet Plan <Sparkles className="h-4.5 w-4.5" />
              </button>

            </form>

            <Disclaimer variant="card" />
          </motion.div>
        ) : (
          /* NUTRITIONAL RESULT PANEL */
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
                  AI Nutrient Log Synthesized
                </h4>
                <p className="text-[10px] text-slate-400">Created via {model.split('/').pop()}</p>
              </div>

              {/* Refresh / Reset Button */}
              <button
                onClick={handleReset}
                className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold text-xs flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Adjust Parameters</span>
              </button>
            </div>

            {/* Diet Plan Markdown output */}
            <div className="bg-slate-50/50 dark:bg-[#0E1322] border border-slate-100 dark:border-slate-850 p-6 rounded-2xl prose dark:prose-invert max-w-none">
              <div 
                className="space-y-4"
                dangerouslySetInnerHTML={{ __html: formatDietText(result) }} 
              />
            </div>

            <Disclaimer variant="card" />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default DietPlanner;
