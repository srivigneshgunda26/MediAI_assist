import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, 
  Search, 
  Trash2, 
  Eye, 
  X, 
  Activity, 
  Utensils, 
  FileText, 
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const HistoryLog = ({ user, triggerToast }) => {
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const logs = await api.getHistory();
      if (Array.isArray(logs)) {
        setHistoryItems(logs);
      }
    } catch (err) {
      console.error(err);
      triggerToast("Failed to fetch medical history details.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this analysis record from your history? This action is irreversible.")) return;

    try {
      await api.deleteHistory(id);
      triggerToast("History record deleted successfully!");
      setHistoryItems(prev => prev.filter(item => item.id !== id));
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
    } catch (err) {
      console.error(err);
      triggerToast("Failed to delete record.", "error");
    }
  };

  const getIcon = (type) => {
    const icons = {
      symptom: <Activity className="h-5 w-5 text-sky-500" />,
      diet: <Utensils className="h-5 w-5 text-emerald-500" />,
      report: <FileText className="h-5 w-5 text-blue-500" />,
      chat: <MessageSquare className="h-5 w-5 text-royal-500" />
    };
    return icons[type] || <History className="h-5 w-5 text-slate-400" />;
  };

  // Filter and Search mapping
  const filteredItems = historyItems.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.type && item.type.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Reusable markdown formatter
  const formatDetailText = (txt) => {
    if (!txt) return '';
    
    // Check if result data is stored as a JSON string of chat history!
    if (txt.startsWith('[') && txt.endsWith(']')) {
      try {
        const chatLog = JSON.parse(txt);
        if (Array.isArray(chatLog)) {
          return chatLog.map(msg => `
            <div class="p-3 rounded-xl border border-slate-100 dark:border-slate-800/40 my-2 ${msg.role === 'user' ? 'bg-sky-500/5 text-sky-850 dark:text-sky-300 ml-4' : 'bg-white dark:bg-[#111625] mr-4'}">
              <span class="text-[9px] uppercase font-bold text-slate-400 block">${msg.role}</span>
              <p class="text-xs font-semibold leading-relaxed mt-1">${msg.content}</p>
            </div>
          `).join('');
        }
      } catch(e) {}
    }

    let parsed = txt;
    // Bolding
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-white">$1</strong>');
    // Headers ##
    parsed = parsed.replace(/^##\s+(.*?)$/gm, '<h4 class="font-outfit font-extrabold text-base text-slate-800 dark:text-white mt-6 mb-3 pb-1 border-b border-slate-100 dark:border-slate-800">$1</h4>');
    // Headers ###
    parsed = parsed.replace(/^###\s+(.*?)$/gm, '<h5 class="font-outfit font-bold text-sm text-slate-800 dark:text-white mt-4 mb-2">$1</h5>');
    // Lists
    parsed = parsed.replace(/^[-*]\s+(.*?)$/gm, '<li class="ml-5 list-disc text-xs text-slate-600 dark:text-slate-350 leading-relaxed my-1.5 font-medium">$1</li>');

    // Table mapping
    parsed = parsed.replace(/(\|.*?\|)\n(\|[-:| ]+?\|)\n/g, '<div class="overflow-x-auto my-4 border border-slate-200 dark:border-slate-800 rounded-xl"><table class="w-full text-xs text-left border-collapse">$1');
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const cells = line.split('|').filter(c => c !== '').map(c => c.trim());
        const isHeader = line.includes('Biomarker') || line.includes('Test') || line.includes('Value');
        const tag = isHeader ? 'th' : 'td';
        const classes = isHeader 
          ? 'py-3 px-4 bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-250 dark:border-slate-700 text-slate-700 dark:text-white' 
          : 'py-2.5 px-4 border-b border-slate-105 dark:border-slate-800 text-slate-600 dark:text-slate-350';
        
        let rowContent = cells.map(c => `<${tag} class="${classes}">${c}</${tag}>`).join('');
        return `<tr>${rowContent}</tr>`;
      }
      return line;
    }).join('\n');
    if (parsed.includes('<tr>')) parsed += '</table></div>';

    // Paragraph spaces
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('<h') || line.trim().startsWith('<li') || line.trim().startsWith('<tr') || line.trim().startsWith('<td') || line.trim().startsWith('<th') || line.trim().startsWith('<div') || line.trim().startsWith('</div') || line.trim().startsWith('<table') || line.trim().startsWith('</table') || line.trim() === '') return line;
      return `<p class="text-xs text-slate-655 dark:text-slate-350 leading-relaxed my-2 font-medium">${line}</p>`;
    }).join('\n');

    return parsed;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading message="Retrieving history archive..." />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LIST SECTION */}
        <div className="lg:col-span-7 glass-card p-6 rounded-3xl border-white/20 dark:border-slate-800/80 shadow-xl space-y-5">
          
          {/* Header & Controls */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white">Medical History Archive</h3>
              <p className="text-xs text-slate-400 font-semibold">Verify past analyses, chats, and customized meals.</p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search history by name or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-3 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs font-semibold"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2 pt-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              {[
                { label: "All Logs", value: "all" },
                { label: "Symptoms", value: "symptom" },
                { label: "Diet Plans", value: "diet" },
                { label: "Reports", value: "report" },
                { label: "Chats", value: "chat" }
              ].map(tag => (
                <button
                  key={tag.value}
                  onClick={() => setFilterType(tag.value)}
                  className={`py-1.5 px-3 rounded-lg font-bold text-[10px] uppercase border transition-all ${
                    filterType === tag.value 
                      ? 'bg-sky-500 border-sky-500 text-white shadow-sm shadow-sky-500/20' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* List display */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                    selectedItem?.id === item.id 
                      ? 'bg-sky-500/5 border-sky-500/30' 
                      : 'bg-slate-50/50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-850 hover:border-slate-200 dark:hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                      {getIcon(item.type)}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[9px] uppercase font-extrabold tracking-wider bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full">
                        {item.type}
                      </span>
                      <h4 className="font-outfit font-bold text-xs text-slate-800 dark:text-white mt-1 truncate max-w-[200px] sm:max-w-xs md:max-w-sm">
                        {item.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                    <button
                      onClick={(e) => handleDeleteItem(e, item.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/5 hover:border-rose-500/10 border border-transparent transition-all"
                      title="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                No matching history items found in archive.
              </div>
            )}
          </div>
        </div>

        {/* DETAILS SECTION MODAL PANEL */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {selectedItem ? (
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-card p-6 rounded-3xl border-white/20 dark:border-slate-800/80 shadow-xl space-y-5"
              >
                {/* Panel Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    {getIcon(selectedItem.type)}
                    <span className="font-outfit font-extrabold text-sm text-slate-800 dark:text-white">Analysis Details</span>
                  </div>
                  
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Title & Date details */}
                  <div className="space-y-1">
                    <h3 className="font-outfit font-bold text-sm text-slate-850 dark:text-white">{selectedItem.title}</h3>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold uppercase">
                      Analyzed on: {new Date(selectedItem.created_at).toLocaleString()}
                    </p>
                  </div>

                  {/* Input parameters visual grid */}
                  {selectedItem.input && typeof selectedItem.input === 'object' && Object.keys(selectedItem.input).length > 0 && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-1.5">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Input parameters supplied</span>
                      <div className="grid grid-cols-2 gap-2.5">
                        {Object.entries(selectedItem.input).map(([key, val]) => (
                          <div key={key} className="min-w-0">
                            <span className="text-[9px] text-slate-400 capitalize font-medium">{key.replace('_', ' ')}</span>
                            <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">
                              {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Generated Analysis details parsed */}
                  <div className="bg-slate-50/30 dark:bg-[#0E1322]/80 border border-slate-100 dark:border-slate-850/60 p-4 rounded-2xl h-[300px] overflow-y-auto">
                    <div 
                      className="space-y-4"
                      dangerouslySetInnerHTML={{ __html: formatDetailText(selectedItem.result) }} 
                    />
                  </div>

                  <Disclaimer variant="card" />
                </div>
              </motion.div>
            ) : (
              <div className="hidden lg:flex flex-col items-center justify-center py-24 px-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-center text-slate-450 dark:text-slate-500">
                <History className="h-10 w-10 text-slate-350 dark:text-slate-700 mb-4 animate-pulse" />
                <h4 className="font-outfit font-bold text-sm">Select a Diagnosis</h4>
                <p className="text-[10px] text-slate-400 leading-normal max-w-xs mt-1.5">
                  Click any history card in your archive list to reveal the complete clinical translation panel.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default HistoryLog;
