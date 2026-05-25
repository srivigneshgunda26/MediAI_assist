import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Droplet, 
  Bed, 
  Activity, 
  Scale, 
  ArrowUpRight, 
  Sparkles, 
  FileText, 
  MessageSquare,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = ({ user, triggerToast }) => {
  const navigate = useNavigate();
  const [todayTrack, setTodayTrack] = useState({
    water_intake: 0,
    sleep_hours: 0.0,
    exercise_minutes: 0,
    weight: 0.0,
    goals: { water: 2500, sleep: 8.0, exercise: 30 }
  });
  const [chartData, setChartData] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        
        // Fetch today's logging metrics
        const todayLog = await api.getHealthTracks(1, todayStr);
        if (todayLog && !Array.isArray(todayLog)) {
          setTodayTrack(todayLog);
        } else if (Array.isArray(todayLog) && todayLog.length > 0) {
          // Sometimes range GET returns list even if single date requested
          const matchedToday = todayLog.find(t => t.date === todayStr);
          if (matchedToday) setTodayTrack(matchedToday);
        }

        // Fetch last 7 entries for charting
        const trendLogs = await api.getHealthTracks(7);
        if (Array.isArray(trendLogs)) {
          setChartData(trendLogs);
        }

        // Fetch AI histories (recent analyses)
        const recentAI = await api.getHistory();
        if (Array.isArray(recentAI)) {
          setHistoryList(recentAI.slice(0, 3)); // Display 3 recent
        }

      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Compute BMI
  const getBmiDetails = () => {
    if (!user || !user.weight || !user.height) return null;
    const heightInMeters = user.height / 100;
    const bmi = (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
    
    let status = 'Normal';
    let color = 'text-emerald-500';
    if (bmi < 18.5) { status = 'Underweight'; color = 'text-sky-500'; }
    else if (bmi >= 25 && bmi < 30) { status = 'Overweight'; color = 'text-amber-500'; }
    else if (bmi >= 30) { status = 'Obese'; color = 'text-rose-500'; }
    
    return { bmi, status, color };
  };

  const bmiInfo = getBmiDetails();

  // Chart setups
  // If database is empty, fill chartData with beautiful demo trends
  const activeChartData = chartData.length > 0 ? chartData : [
    { date: "May 19", water_intake: 1800, sleep_hours: 6.5, exercise_minutes: 20 },
    { date: "May 20", water_intake: 2200, sleep_hours: 7.0, exercise_minutes: 40 },
    { date: "May 21", water_intake: 2500, sleep_hours: 8.0, exercise_minutes: 30 },
    { date: "May 22", water_intake: 2000, sleep_hours: 7.5, exercise_minutes: 15 },
    { date: "May 23", water_intake: 2800, sleep_hours: 8.5, exercise_minutes: 50 },
    { date: "May 24", water_intake: 2600, sleep_hours: 8.0, exercise_minutes: 45 },
    { date: "May 25", water_intake: todayTrack.water_intake || 2100, sleep_hours: todayTrack.sleep_hours || 7.2, exercise_minutes: todayTrack.exercise_minutes || 35 }
  ];

  const chartLabels = activeChartData.map(d => d.date);

  const waterChart = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Water (ml)',
        data: activeChartData.map(d => d.water_intake),
        backgroundColor: 'rgba(14, 165, 233, 0.45)',
        borderColor: '#0EA5E9',
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const sleepChart = {
    labels: chartLabels,
    datasets: [
      {
        fill: true,
        label: 'Sleep (hours)',
        data: activeChartData.map(d => d.sleep_hours),
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderColor: '#8B5CF6',
        pointBackgroundColor: '#8B5CF6',
        tension: 0.35,
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { grid: { color: 'rgba(148, 163, 184, 0.1)' } },
      x: { grid: { display: false } },
    }
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Welcome Banner */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-white/20 dark:border-slate-800">
        <div className="absolute top-0 right-0 h-40 w-40 bg-sky-500/10 rounded-full blur-3xl opacity-50" />
        
        <div className="space-y-3 relative text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold w-fit">
            <Sparkles className="h-3.5 w-3.5" />
            AI Clinical Portal
          </div>
          <h2 className="font-outfit font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-white leading-tight">
            Hello, {user?.name || 'User'}!
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md font-semibold leading-relaxed">
            Ready to review your diagnostics or log active tracker metrics? 
            Check below for today's summary.
          </p>
        </div>

        {/* BMI Meter */}
        {bmiInfo ? (
          <div className="flex-shrink-0 text-center glass-card bg-slate-50/50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800/50 py-3.5 px-6 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Computed BMI</p>
            <span className="font-outfit font-extrabold text-3xl text-slate-800 dark:text-white block mt-0.5">{bmiInfo.bmi}</span>
            <span className={`text-xs font-bold ${bmiInfo.color} block mt-0.5`}>{bmiInfo.status}</span>
          </div>
        ) : (
          <div className="flex-shrink-0 text-center py-3.5 px-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer" onClick={() => navigate('/profile')}>
            <p className="text-[10px] font-bold text-slate-400 block uppercase">No BMI Data</p>
            <p className="text-xs font-bold text-sky-500 mt-1 hover:underline">Complete profile setup</p>
          </div>
        )}
      </section>

      {/* Main Today metrics grids */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { 
            label: "Water Intake", 
            val: `${todayTrack.water_intake} ml`, 
            goal: `/ ${todayTrack.goals?.water || 2500} ml`, 
            icon: <Droplet className="h-6 w-6 text-sky-500" />,
            percent: Math.min(100, Math.round((todayTrack.water_intake / (todayTrack.goals?.water || 2500)) * 100))
          },
          { 
            label: "Sleep Hours", 
            val: `${todayTrack.sleep_hours} hrs`, 
            goal: `/ ${todayTrack.goals?.sleep || 8.0} hrs`, 
            icon: <Bed className="h-6 w-6 text-royal-500" />,
            percent: Math.min(100, Math.round((todayTrack.sleep_hours / (todayTrack.goals?.sleep || 8.0)) * 100))
          },
          { 
            label: "Active Exercise", 
            val: `${todayTrack.exercise_minutes} mins`, 
            goal: `/ ${todayTrack.goals?.exercise || 30} mins`, 
            icon: <Activity className="h-6 w-6 text-emerald-500" />,
            percent: Math.min(100, Math.round((todayTrack.exercise_minutes / (todayTrack.goals?.exercise || 30)) * 100))
          },
          { 
            label: "Logged Weight", 
            val: todayTrack.weight > 0 ? `${todayTrack.weight} kg` : "N/A", 
            goal: user?.weight > 0 ? `Target: ${user.weight} kg` : "Not logged", 
            icon: <Scale className="h-6 w-6 text-blue-500" />,
            percent: todayTrack.weight > 0 ? 100 : 0
          }
        ].map((item, idx) => (
          <div key={idx} className="glass-card p-5 rounded-2xl flex flex-col justify-between h-40 border-white/20 dark:border-slate-800/80 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">{item.label}</span>
              <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800">{item.icon}</div>
            </div>
            
            <div className="my-2">
              <span className="font-outfit font-extrabold text-xl md:text-2xl text-slate-800 dark:text-white block">{item.val}</span>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">{item.goal}</span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky-400 to-blue-500 rounded-full" style={{ width: `${item.percent}%` }} />
            </div>
          </div>
        ))}
      </section>

      {/* Dynamic Graphing Columns */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Water Intakes bar */}
        <div className="glass-card p-6 rounded-2xl shadow-xl border-white/20 dark:border-slate-800/80">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div className="space-y-0.5">
              <h4 className="font-outfit font-bold text-base text-slate-800 dark:text-white">Hydration Levels</h4>
              <p className="text-[10px] text-slate-400">Weekly logs overview</p>
            </div>
            <TrendingUp className="h-5 w-5 text-sky-500" />
          </div>
          <div className="h-64 relative">
            <Bar data={waterChart} options={chartOptions} />
          </div>
        </div>

        {/* Sleep Intakes line */}
        <div className="glass-card p-6 rounded-2xl shadow-xl border-white/20 dark:border-slate-800/80">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div className="space-y-0.5">
              <h4 className="font-outfit font-bold text-base text-slate-800 dark:text-white">Rest Cycles</h4>
              <p className="text-[10px] text-slate-400">Hours of sleep trend</p>
            </div>
            <TrendingUp className="h-5 w-5 text-royal-500" />
          </div>
          <div className="h-64 relative">
            <Line data={sleepChart} options={chartOptions} />
          </div>
        </div>
      </section>

      {/* Split widgets: Quick Actions + Recent History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Quick Launchers */}
        <div className="lg:col-span-5 glass-card p-6 rounded-2xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-4">
          <h4 className="font-outfit font-bold text-base text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Interactive AI Clinician Suites
          </h4>
          
          <div className="grid grid-cols-1 gap-2.5">
            {[
              { title: "Symptom Analyzer", path: "/symptom-analyzer", color: "from-sky-500/10 to-blue-500/10 text-sky-600 dark:text-sky-400 hover:border-sky-500/20" },
              { title: "Report Analyzer", path: "/report-analyzer", color: "from-blue-500/10 to-royal-500/10 text-blue-600 dark:text-blue-400 hover:border-blue-500/20" },
              { title: "Diet Planner", path: "/diet-planner", color: "from-emerald-500/10 to-sky-500/10 text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/20" }
            ].map((btn, idx) => (
              <button
                key={idx}
                onClick={() => navigate(btn.path)}
                className={`w-full py-3.5 px-4 rounded-xl bg-gradient-to-r ${btn.color} border border-transparent font-semibold text-xs flex items-center justify-between group transition-all`}
              >
                <span>Launch {btn.title}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent AI logs history */}
        <div className="lg:col-span-7 glass-card p-6 rounded-2xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h4 className="font-outfit font-bold text-base text-slate-800 dark:text-white">Recent Analyses Logs</h4>
            <button onClick={() => navigate('/history')} className="text-xs text-sky-500 hover:underline flex items-center gap-1 font-bold">
              View History <ArrowUpRight className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="space-y-3">
            {historyList.length > 0 ? (
              historyList.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => navigate('/history')}
                  className="p-3.5 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/30 hover:border-sky-500/10 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer flex items-center justify-between transition-all"
                >
                  <div className="space-y-0.5">
                    <span className="text-[9px] uppercase font-extrabold tracking-wider bg-sky-500/10 text-sky-500 px-2 py-0.5 rounded-full">
                      {item.type}
                    </span>
                    <h5 className="font-outfit font-bold text-xs text-slate-800 dark:text-white mt-1.5 truncate max-w-sm md:max-w-md">
                      {item.title}
                    </h5>
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs font-medium border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                No diagnoses logged yet. Complete a Symptom Analysis or upload lab sheets to register history!
              </div>
            )}
          </div>
        </div>

      </section>

    </div>
  );
};

export default Dashboard;
