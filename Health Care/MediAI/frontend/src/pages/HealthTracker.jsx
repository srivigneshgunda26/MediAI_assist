import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Droplet, 
  Bed, 
  Activity, 
  Scale, 
  Plus, 
  Minus,
  CheckCircle,
  Save,
  Target
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const HealthTracker = ({ user, triggerToast }) => {
  const [loading, setLoading] = useState(true);
  
  // Today stats
  const [water, setWater] = useState(0);
  const [sleep, setSleep] = useState(0.0);
  const [exercise, setExercise] = useState(0);
  const [weight, setWeight] = useState(0.0);

  // Goal config limits
  const [waterGoal, setWaterGoal] = useState(2500);
  const [sleepGoal, setSleepGoal] = useState(8.0);
  const [exerciseGoal, setExerciseGoal] = useState(30);

  useEffect(() => {
    fetchTodayStats();
  }, []);

  const fetchTodayStats = async () => {
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayLog = await api.getHealthTracks(1, todayStr);
      
      // Handle array or single object response
      let data = null;
      if (todayLog && !Array.isArray(todayLog)) {
        data = todayLog;
      } else if (Array.isArray(todayLog) && todayLog.length > 0) {
        data = todayLog.find(t => t.date === todayStr);
      }

      if (data) {
        setWater(data.water_intake || 0);
        setSleep(data.sleep_hours || 0.0);
        setExercise(data.exercise_minutes || 0);
        setWeight(data.weight || 0.0);
        
        if (data.goals) {
          setWaterGoal(data.goals.water || 2500);
          setSleepGoal(data.goals.sleep || 8.0);
          setExerciseGoal(data.goals.exercise || 30);
        }
      }
    } catch (err) {
      console.error("Failed to load today tracker metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMetrics = async () => {
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const payload = {
        date: todayStr,
        water_intake: parseInt(water),
        sleep_hours: parseFloat(sleep),
        exercise_minutes: parseInt(exercise),
        weight: weight > 0 ? parseFloat(weight) : null,
        goals: {
          water: parseInt(waterGoal),
          sleep: parseFloat(sleepGoal),
          exercise: parseInt(exerciseGoal)
        }
      };
      
      await api.logHealth(payload);
      triggerToast("Daily health metrics saved successfully!");
      fetchTodayStats();
    } catch (err) {
      console.error(err);
      triggerToast(err.message || "Failed to log health parameters. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const incrementWater = (amt) => {
    setWater(prev => Math.max(0, prev + amt));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading message="Loading your daily tracker logs..." />}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* LOG METRICS PANEL */}
        <div className="md:col-span-8 glass-card p-6 md:p-8 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-sky-500" />
              Log Daily Achievements
            </h3>
            <p className="text-xs text-slate-400 font-semibold">Enter your daily values and click Save to record progress.</p>
          </div>

          <div className="space-y-6">
            
            {/* Water Tracker widget */}
            <div className="p-4 rounded-2xl bg-sky-500/5 border border-sky-500/10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-500">
                  <Droplet className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-outfit font-bold text-sm text-slate-800 dark:text-white">Hydration Count</h4>
                  <p className="text-[10px] text-slate-400">Target: {waterGoal} ml</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => incrementWater(-250)}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:border-rose-500/20 transition-all"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-outfit font-extrabold text-base text-slate-800 dark:text-white min-w-[70px] text-center">
                  {water} ml
                </span>
                <button
                  type="button"
                  onClick={() => incrementWater(250)}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-sky-500 hover:border-sky-500/20 transition-all"
                >
                  <Plus className="h-4 w-4" />
                </button>
                
                <div className="flex gap-1.5 ml-2">
                  <button
                    type="button"
                    onClick={() => incrementWater(250)}
                    className="py-1 px-2.5 rounded-lg bg-sky-500 text-white font-bold text-[10px] shadow-sm shadow-sky-500/25 hover:bg-sky-600 transition-all"
                  >
                    +250ml
                  </button>
                  <button
                    type="button"
                    onClick={() => incrementWater(500)}
                    className="py-1 px-2.5 rounded-lg bg-blue-500 text-white font-bold text-[10px] shadow-sm shadow-blue-500/25 hover:bg-blue-600 transition-all"
                  >
                    +500ml
                  </button>
                </div>
              </div>
            </div>

            {/* General logs fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Sleep Hours */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-royal-500/5 border border-royal-500/10">
                <div className="flex items-center gap-2 mb-2 text-royal-500">
                  <Bed className="h-4.5 w-4.5" />
                  <label className="text-[10px] font-bold tracking-wider block uppercase">Sleep Hours</label>
                </div>
                <input
                  type="number"
                  step="0.5"
                  value={sleep}
                  onChange={(e) => setSleep(e.target.value)}
                  placeholder="e.g. 7.5"
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-250 dark:border-slate-855 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>

              {/* Workout Minutes */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                <div className="flex items-center gap-2 mb-2 text-emerald-500">
                  <Activity className="h-4.5 w-4.5" />
                  <label className="text-[10px] font-bold tracking-wider block uppercase">Active Workout</label>
                </div>
                <input
                  type="number"
                  value={exercise}
                  onChange={(e) => setExercise(e.target.value)}
                  placeholder="minutes"
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-250 dark:border-slate-855 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>

              {/* Logged Weight */}
              <div className="space-y-1.5 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
                <div className="flex items-center gap-2 mb-2 text-blue-500">
                  <Scale className="h-4.5 w-4.5" />
                  <label className="text-[10px] font-bold tracking-wider block uppercase">Body Weight (kg)</label>
                </div>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 70.5"
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-250 dark:border-slate-855 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>

            </div>

            {/* Submit Button */}
            <button
              onClick={handleSaveMetrics}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
            >
              Save Health Metrics <Save className="h-4.5 w-4.5" />
            </button>

          </div>
        </div>

        {/* GOALS METRIC CONTROL COLUMN */}
        <div className="md:col-span-4 glass-card p-6 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-outfit font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <Target className="h-4.5 w-4.5 text-royal-500" />
              Log Target Parameters
            </h3>
            <p className="text-[10px] text-slate-400">Configure parameters for daily achievements.</p>
          </div>

          <div className="space-y-4">
            
            {/* Water Goal */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 block uppercase">Daily Hydration Target (ml)</label>
              <input
                type="number"
                value={waterGoal}
                onChange={(e) => setWaterGoal(e.target.value)}
                className="w-full py-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs transition-all font-bold"
              />
            </div>

            {/* Sleep Goal */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 block uppercase">Daily Rest Target (hrs)</label>
              <input
                type="number"
                step="0.5"
                value={sleepGoal}
                onChange={(e) => setSleepGoal(e.target.value)}
                className="w-full py-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs transition-all font-bold"
              />
            </div>

            {/* Exercise Goal */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 block uppercase">Daily Workout Target (mins)</label>
              <input
                type="number"
                value={exerciseGoal}
                onChange={(e) => setExerciseGoal(e.target.value)}
                className="w-full py-2 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs transition-all font-bold"
              />
            </div>

            <p className="text-[10px] text-slate-400 text-center leading-relaxed">
              Modifying targets updates progress widgets instantly upon saving achievements.
            </p>

          </div>
        </div>

      </div>

      <Disclaimer variant="card" />
    </div>
  );
};

export default HealthTracker;
