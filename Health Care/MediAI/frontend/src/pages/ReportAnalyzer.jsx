import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Upload, 
  Trash2, 
  Sparkles, 
  RotateCcw,
  CheckCircle,
  AlertCircle,
  FileDigit
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';
import Loading from '../components/Loading';

const ReportAnalyzer = ({ user, triggerToast }) => {
  const [file, setFile] = useState(null);
  const [model, setModel] = useState('google/gemini-2.5-flash');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (uploadedFile) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(uploadedFile.type)) {
      triggerToast("File type not supported. Please upload a PDF or an Image (JPEG/PNG/WEBP).", "error");
      return;
    }
    // Limit to 10MB
    if (uploadedFile.size > 10 * 1024 * 1024) {
      triggerToast("File is too large. Max size allowed is 10MB.", "error");
      return;
    }
    setFile(uploadedFile);
  };

  const handleRemove = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      triggerToast("Please choose or drag a file to analyze.", "error");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.analyzeReport(file, model);
      setResult(response.analysis);
      triggerToast("Lab report analyzed successfully!");
    } catch (err) {
      console.error(err);
      triggerToast(err.message || "Failed to analyze document. Make sure PDF text exists or upload a clean image.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Safe client-side markdown formatter with special table support
  const formatReportText = (txt) => {
    if (!txt) return '';
    let parsed = txt;
    
    // Bolding
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-white">$1</strong>');
    
    // Headers ##
    parsed = parsed.replace(/^##\s+(.*?)$/gm, '<h4 class="font-outfit font-extrabold text-base text-slate-800 dark:text-white mt-6 mb-3 pb-1 border-b border-slate-100 dark:border-slate-800">$1</h4>');
    
    // Headers ###
    parsed = parsed.replace(/^###\s+(.*?)$/gm, '<h5 class="font-outfit font-bold text-sm text-slate-800 dark:text-white mt-4 mb-2">$1</h5>');
    
    // List bullet points
    parsed = parsed.replace(/^[-*]\s+(.*?)$/gm, '<li class="ml-5 list-disc text-xs text-slate-650 dark:text-slate-300 leading-relaxed my-1.5 font-medium">$1</li>');

    // Table elements styling
    // Handle table header row and separators
    parsed = parsed.replace(/(\|.*?\|)\n(\|[-:| ]+?\|)\n/g, '<div class="overflow-x-auto my-4 border border-slate-200 dark:border-slate-800 rounded-xl"><table class="w-full text-xs text-left border-collapse">$1');
    // Map individual rows: cells split by pipes
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const cells = line.split('|').filter(c => c !== '').map(c => c.trim());
        const isHeader = line.includes('Biomarker') || line.includes('Test') || line.includes('Value');
        const tag = isHeader ? 'th' : 'td';
        const classes = isHeader 
          ? 'py-3 px-4 bg-slate-100 dark:bg-slate-800 font-bold border-b border-slate-250 dark:border-slate-700 text-slate-700 dark:text-white' 
          : 'py-2.5 px-4 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-350';
        
        let rowContent = cells.map(c => `<${tag} class="${classes}">${c}</${tag}>`).join('');
        return `<tr>${rowContent}</tr>`;
      }
      return line;
    }).join('\n');

    // Close open tables
    if (parsed.includes('<tr>')) {
      parsed += '</table></div>';
    }

    // Paragraph spaces (skip if in table element)
    parsed = parsed.split('\n').map(line => {
      if (line.trim().startsWith('<h') || line.trim().startsWith('<li') || line.trim().startsWith('<tr') || line.trim().startsWith('<td') || line.trim().startsWith('<th') || line.trim().startsWith('<div') || line.trim().startsWith('</div') || line.trim().startsWith('<table') || line.trim().startsWith('</table') || line.trim() === '') return line;
      return `<p class="text-xs text-slate-600 dark:text-slate-350 leading-relaxed my-2 font-medium">${line}</p>`;
    }).join('\n');

    return parsed;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {loading && <Loading message="AI Report explainer is reviewing document details. Please wait..." />}

      <AnimatePresence mode="wait">
        
        {/* DRAG AND DROP FILE PICKER */}
        {!result ? (
          <motion.div
            key="picker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card p-6 md:p-8 rounded-3xl shadow-xl border-white/20 dark:border-slate-800/80 space-y-6"
          >
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sky-500">
                  <FileText className="h-5 w-5 animate-pulse" />
                  <span className="font-outfit font-extrabold text-lg text-slate-800 dark:text-white">Medical Report Explainer</span>
                </div>
                <p className="text-xs text-slate-400 font-semibold">Upload blood tests or diagnostic panels to translate clinical findings.</p>
              </div>

              {/* Model Choice */}
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10px] font-bold outline-none cursor-pointer"
              >
                <option value="google/gemini-2.5-flash">Gemini 2.5 Flash (Multimodal)</option>
              </select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Drag n Drop dropzone */}
              <div 
                className={`border-2 border-dashed rounded-3xl p-8 md:p-12 text-center relative transition-all duration-200 ${
                  dragActive 
                    ? 'border-sky-500 bg-sky-500/5' 
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 hover:border-slate-350 dark:hover:border-slate-700'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleChange}
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                />

                {!file ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-sky-500/10 rounded-full w-fit mx-auto text-sky-500">
                      <Upload className="h-7 w-7 animate-bounce" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-350">
                        Drag and drop your report here, or{' '}
                        <span 
                          onClick={() => fileInputRef.current?.click()}
                          className="text-sky-500 hover:underline cursor-pointer"
                        >
                          browse files
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-semibold">Supports digital PDFs or clean Images (JPEG, PNG, WEBP) up to 10MB.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-w-sm mx-auto p-4 glass-card bg-white dark:bg-[#111625] rounded-2xl border-white/20 dark:border-slate-850 flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-3 text-left min-w-0">
                      <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-500 flex-shrink-0">
                        {file.type === 'application/pdf' ? <FileText className="h-5 w-5" /> : <FileDigit className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemove}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:border-rose-500/20 hover:bg-rose-500/5 transition-all"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={!file}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.01]"
              >
                Analyze Document <Sparkles className="h-4.5 w-4.5" />
              </button>

            </form>

            <Disclaimer variant="card" />
          </motion.div>
        ) : (
          /* RESULT DISPLAY PANEL */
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
                  Clinical Report Translated
                </h4>
                <p className="text-[10px] text-slate-400">Analyzed {file?.name}</p>
              </div>

              {/* Refresh / Reset Button */}
              <button
                onClick={handleReset}
                className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold text-xs flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                <span>New Upload</span>
              </button>
            </div>

            {/* Diet Plan Markdown output */}
            <div className="bg-slate-50/50 dark:bg-[#0E1322] border border-slate-100 dark:border-slate-850 p-6 rounded-2xl prose dark:prose-invert max-w-none">
              <div 
                className="space-y-4"
                dangerouslySetInnerHTML={{ __html: formatReportText(result) }} 
              />
            </div>

            <Disclaimer variant="card" />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default ReportAnalyzer;
