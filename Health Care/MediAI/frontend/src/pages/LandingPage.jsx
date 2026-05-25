import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  HeartPulse, 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  Utensils, 
  FileText, 
  ChevronDown, 
  ArrowRight,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import Disclaimer from '../components/Disclaimer';

const LandingPage = ({ user, handleLogout }) => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);
  
  const features = [
    {
      title: "AI Symptom Analyzer",
      description: "Explain your symptoms naturally. Receive evidence-based possible causes, severity warnings, and clinician next-step recommendations.",
      icon: <Activity className="h-6 w-6 text-sky-500" />,
      path: "/symptom-analyzer"
    },
    {
      title: "Interactive Health Chatbot",
      description: "Chat in real-time with an AI medical assistant for fitness metrics, home care guidance, and physiological explanations.",
      icon: <MessageSquare className="h-6 w-6 text-royal-500" />,
      path: "/chat"
    },
    {
      title: "AI Diet & Wellness Planner",
      description: "Input your bodily targets, caloric needs, and allergen limits. Receive tailored daily meal structures and full shopping outlines.",
      icon: <Utensils className="h-6 w-6 text-emerald-500" />,
      path: "/diet-planner"
    },
    {
      title: "Medical Report Explainer",
      description: "Upload laboratory diagnostic panels (images or digital PDFs). Receive simple summaries and biomarker definitions instantly.",
      icon: <FileText className="h-6 w-6 text-blue-500" />,
      path: "/report-analyzer"
    }
  ];

  const faqs = [
    {
      question: "Is MediAI a replacement for an actual doctor?",
      answer: "Absolutely not. MediAI does not diagnose, treat, or make clinical prescriptions. It provides informational support based on machine learning models and highlights when you should seek immediate professional clinical attention."
    },
    {
      question: "How secure is my health and file data?",
      answer: "All profile metrics, tracking factors, and uploaded medical documents are protected and fully restricted to your secure, authenticated login. We do not sell or expose medical data."
    },
    {
      question: "How does the medical report analyzer work?",
      answer: "Our engine uses advanced text readers for digital PDFs, and high-fidelity multimodal neural processing for image scans. It identifies clinical values and explains their healthy ranges in clear English."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-[#0B0F19] dark:text-slate-200 transition-colors duration-300 font-sans">
      
      {/* Public Header */}
      <header className="h-20 max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-sky-500/10 dark:bg-sky-500/20 p-2 rounded-xl text-sky-500">
            <HeartPulse className="h-6 w-6 animate-pulse" />
          </div>
          <span className="font-outfit font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-400 via-blue-500 to-royal-600">
            MediAI
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/dashboard" className="hidden sm:inline-block font-semibold text-sm hover:text-sky-500 transition-colors">
                Personal Dashboard
              </Link>
              <button 
                onClick={handleLogout}
                className="py-2.5 px-5 rounded-xl border border-rose-200 dark:border-rose-950/40 text-rose-500 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
              >
                Log Out
              </button>
            </>
          ) : (
            <button 
              onClick={() => navigate('/login')}
              className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-xs font-semibold shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 md:py-24 text-center md:text-left grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-500 text-xs font-bold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Healthcare Assistant
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-outfit font-extrabold text-4xl md:text-5xl lg:text-6xl text-slate-800 dark:text-white leading-tight"
          >
            Your AI-Powered <br className="hidden sm:inline" />
            <span className="gradient-text">Wellness Companion</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base md:text-lg text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed"
          >
            Symptom insights, lab reports explanation, and healthy dietary planning. Secure, instant analysis right on your dashboard.
          </motion.p>
          
          {/* Medical disclaimer in primary hero */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="max-w-md"
          >
            <Disclaimer variant="card" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 pt-2"
          >
            <button
              onClick={() => navigate(user ? '/dashboard' : '/login')}
              className="py-3 px-7 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold shadow-lg shadow-sky-500/20 hover:shadow-sky-500/35 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
            >
              Get Started for Free <ArrowRight className="h-5 w-5" />
            </button>
            <a
              href="#features"
              className="py-3 px-7 rounded-xl border border-slate-300 dark:border-slate-800 font-bold hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-300 transition-all flex items-center justify-center"
            >
              View Features
            </a>
          </motion.div>
        </div>

        {/* Hero Visual Column */}
        <div className="lg:col-span-5 flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative w-full max-w-sm"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-400 to-royal-500 rounded-full blur-3xl opacity-20 dark:opacity-30" />
            
            <div className="relative glass-card border-white/20 dark:border-slate-800 p-8 rounded-3xl shadow-2xl flex flex-col gap-6 text-left">
              <div className="flex items-center gap-4">
                <div className="bg-sky-500/10 p-2.5 rounded-xl text-sky-500">
                  <Activity className="h-6 w-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-outfit font-bold text-slate-800 dark:text-white">Active Biomarkers</h4>
                  <p className="text-[10px] text-slate-400">ECG tracking active</p>
                </div>
              </div>
              
              <div className="h-20 flex items-end gap-1.5 px-2">
                {[40, 50, 75, 45, 60, 95, 40, 55, 80, 50, 45].map((val, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ height: 0 }}
                    animate={{ height: `${val}%` }}
                    transition={{ repeat: Infinity, repeatType: "reverse", duration: 1.5, delay: idx * 0.1 }}
                    className="flex-grow bg-gradient-to-t from-sky-400 to-royal-500 rounded-t-sm"
                  />
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-normal">
                  Private & secure SQLite storage.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-[#0D1220] transition-colors duration-300 border-y border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h3 className="font-outfit font-extrabold text-3xl md:text-4xl text-slate-800 dark:text-white">
              AI Tools Tailored for Wellness
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base leading-relaxed">
              MediAI connects highly trained neural models to help track hydration, structure recipes, translate lab charts, and analyze symptoms safely.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2 }}
                onClick={() => navigate(user ? f.path : '/login')}
                className="glass-card p-6 rounded-2xl cursor-pointer hover:border-sky-500/20 hover:shadow-2xl transition-all select-none bg-slate-50/50 dark:bg-[#111625]/60 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-xl w-fit shadow-md shadow-slate-100 dark:shadow-none">
                    {f.icon}
                  </div>
                  <h4 className="font-outfit font-bold text-lg text-slate-800 dark:text-white">
                    {f.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
                    {f.description}
                  </p>
                </div>
                
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-500 dark:text-sky-400 mt-6 group hover:underline">
                  Launch Tool <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h3 className="font-outfit font-extrabold text-3xl text-slate-800 dark:text-white">
            Client Feedbacks
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            What our dashboard members say about their new wellness companion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Sarah K.", role: "Fitness Enthusiast", quote: "The AI Diet Planner computed my macronutrients instantly. The daily meal breakdowns are simple and easy to follow!" },
            { name: "David M.", role: "Active Dad", quote: "The Symptom Analyzer helps me decide when to consult my family clinician, while the disclaimer reminds me to stay safe. Outstanding app!" },
            { name: "Elena R.", role: "Software Engineer", quote: "The Medical Report Explainer translated my complex lab values into plain English. It removed all my initial anxiety!" }
          ].map((t, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <p className="text-sm italic leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="h-8 w-8 rounded-full bg-sky-500/10 flex items-center justify-center font-outfit text-xs font-bold text-sky-500">
                  {t.name[0]}
                </div>
                <div>
                  <h5 className="font-outfit font-bold text-xs text-slate-800 dark:text-white">{t.name}</h5>
                  <p className="text-[10px] text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 bg-white dark:bg-[#0D1220] transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-6">
          <h3 className="font-outfit font-extrabold text-3xl text-center text-slate-800 dark:text-white mb-12">
            Frequently Asked Questions
          </h3>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="glass-card rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-sm md:text-base text-slate-800 dark:text-white"
                >
                  <span>{faq.question}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-250 ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                
                {activeFaq === idx && (
                  <div className="px-5 pb-5 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 max-w-4xl mx-auto px-6">
        <div className="glass-card p-8 md:p-12 rounded-3xl border border-white/20 dark:border-slate-800 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-sky-500/5 to-royal-500/5 pointer-events-none" />
          
          <div className="relative text-center space-y-4 max-w-xl mx-auto">
            <h3 className="font-outfit font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-white">
              Have wellness questions?
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm leading-relaxed font-medium">
              We are continuously training our healthcare helper engine. Leave a note if you'd like to suggest integrations or need developer support.
            </p>
            
            <form onSubmit={(e) => { e.preventDefault(); alert("Feedback submitted! Thank you."); }} className="flex flex-col sm:flex-row gap-3 pt-4">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                className="flex-grow py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all"
              />
              <button
                type="submit"
                className="py-3 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 transition-all flex items-center justify-center gap-1.5"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10 bg-white dark:bg-[#0B0F19]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-sky-500" />
              <span className="font-outfit font-bold text-lg text-slate-800 dark:text-white">MediAI</span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} MediAI Healthcare Inc. All rights reserved.
            </p>
          </div>
          
          <div className="text-[10px] text-slate-400 dark:text-slate-500 md:text-right leading-relaxed font-medium">
            <strong>Medical Notice Disclaimer:</strong> This application is powered by generative AI neural nets. It provides informational support only and is not a substitute for professional medical advice, clinical diagnoses, or treatments.
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
