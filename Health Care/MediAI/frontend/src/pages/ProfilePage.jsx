import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Calendar, 
  Users, 
  TrendingUp, 
  Scale, 
  Clipboard,
  Save,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const ProfilePage = ({ user, setUser, triggerToast }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form Fields
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [height, setHeight] = useState(user?.height || '');
  const [weight, setWeight] = useState(user?.weight || '');
  const [medHistory, setMedHistory] = useState(user?.medical_history || '');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name,
        age: age ? parseInt(age) : null,
        gender: gender || null,
        height: height ? parseFloat(height) : null,
        weight: weight ? parseFloat(weight) : null,
        medical_history: medHistory || null
      };

      const response = await api.updateProfile(payload);
      setUser(response.user);
      triggerToast("Profile metrics updated successfully!");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to update profile settings.");
      triggerToast("Failed to update profile details.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading message="Syncing profile configurations safely..." />}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* EDIT DETAILS PANEL */}
        <div className="md:col-span-8 glass-card p-6 md:p-8 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-sky-500" />
              Configure User Profile
            </h3>
            <p className="text-xs text-slate-400 font-semibold">Keep physical factors updated to ensure AI diagnostics remain precise.</p>
          </div>

          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-5">
            
            {/* Standard Profile Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Email (Read Only for security) */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Email Address (Locked)</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed text-xs transition-all font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Health parameters grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              
              {/* Age */}
              <div className="space-y-1.5 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Age</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Years"
                    className="w-full py-2.5 pl-9 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-1.5 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Gender</label>
                <div className="relative">
                  <Users className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full py-2.5 pl-9 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold cursor-pointer outline-none appearance-none"
                  >
                    <option value="">Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Height */}
              <div className="space-y-1.5 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Height (cm)</label>
                <div className="relative">
                  <TrendingUp className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="cm"
                    className="w-full py-2.5 pl-9 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Weight */}
              <div className="space-y-1.5 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Weight (kg)</label>
                <div className="relative">
                  <Scale className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="kg"
                    className="w-full py-2.5 pl-9 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                  />
                </div>
              </div>

            </div>

            {/* Medical History */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Medical History / Allergies / Notes</label>
              <div className="relative">
                <Clipboard className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <textarea
                  value={medHistory}
                  onChange={(e) => setMedHistory(e.target.value)}
                  placeholder="E.g., high blood pressure, penicillin allergy, chronic asthma, no surgeries."
                  rows={4}
                  className="w-full py-3.5 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
            >
              Update Profile Metrics <Save className="h-4.5 w-4.5" />
            </button>

          </form>
        </div>

        {/* SECURITY INFO COLUMN */}
        <div className="md:col-span-4 glass-card p-6 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-outfit font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-sky-500 animate-pulse" />
              Information Security
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold">Your metrics are isolated and secured.</p>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium space-y-3">
            <p>
              Your physical and medical details are used to customize AI analyses for symptoms and diet generators.
            </p>
            <p>
              All records are stored locally inside a secured SQLite environment. MediAI does not distribute clinical sheets.
            </p>
          </div>
        </div>

      </div>

      <Disclaimer variant="card" />
    </div>
  );
};

export default ProfilePage;
