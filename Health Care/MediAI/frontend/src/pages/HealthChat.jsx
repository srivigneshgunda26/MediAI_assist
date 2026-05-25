import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Activity,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';
import Disclaimer from '../components/Disclaimer';

const HealthChat = ({ user, triggerToast }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am MediAI, your health and wellness chatbot assistant. Feel free to ask me general wellness queries, workout strategies, or explain physiology. How can I help you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [model, setModel] = useState('google/gemini-2.5-flash');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    
    // Append user message instantly
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      // Map messages history to structure expected by endpoint
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await api.healthChat(userMsg, formattedHistory, chatId);
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.response }]);
      if (response.chat_id) {
        setChatId(response.chat_id);
      }
    } catch (err) {
      console.error(err);
      triggerToast(err.message || "Failed to communicate with chat engine. Try again.", "error");
      // Remove last user message on error so they can resend
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I am MediAI, your health and wellness chatbot assistant. Feel free to ask me general wellness queries, workout strategies, or explain physiology. How can I help you today?"
      }
    ]);
    setChatId(null);
    triggerToast("Chat session cleared.", "info");
  };

  const parseMessageText = (txt) => {
    if (!txt) return '';
    let parsed = txt;
    // Basic Markdown transformations inside bubbles
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-white">$1</strong>');
    parsed = parsed.replace(/^[-*]\s+(.*?)$/gm, '<li class="ml-4 list-disc text-xs my-0.5">$1</li>');
    parsed = parsed.replace(/\n/g, '<br />');
    return parsed;
  };

  return (
    <div className="h-[calc(100vh-12rem)] max-w-4xl mx-auto flex flex-col glass-card rounded-3xl border-white/20 dark:border-slate-800/80 shadow-2xl overflow-hidden font-sans">
      
      {/* Chat header */}
      <div className="py-4 px-6 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-500/10 rounded-xl text-sky-500">
            <Bot className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h4 className="font-outfit font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              Interactive Assistant
              <Sparkles className="h-3.5 w-3.5 text-royal-500" />
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold">Ready for wellness queries</span>
          </div>
        </div>

        {/* Controller row */}
        <div className="flex items-center gap-3">
          {/* Model selection dropdown */}
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-[10px] font-bold outline-none cursor-pointer"
          >
            <option value="google/gemini-2.5-flash">Gemini 2.5 Flash</option>
            <option value="meta-llama/llama-3.3-70b-instruct">Llama 3.3 70B</option>
            <option value="mistralai/mistral-large">Mistral Large</option>
          </select>

          {/* Clear btn */}
          <button
            onClick={handleClearChat}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:border-rose-500/20 hover:bg-rose-500/5 transition-all"
            title="Clear conversation"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Floating safety notice */}
      <div className="bg-amber-500/5 border-b border-amber-500/10 py-2 px-6 flex items-center gap-2 text-[10px] font-bold text-amber-700 dark:text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
        <span>This chatbot does not diagnose. It provides informational support only and is not a medical advisor.</span>
      </div>

      {/* Messages area */}
      <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-slate-50/30 dark:bg-slate-900/10">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div 
              key={idx}
              className={`flex items-start gap-3.5 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar */}
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-outfit text-white shadow-md flex-shrink-0 ${
                isUser 
                  ? 'bg-gradient-to-tr from-sky-400 to-blue-500' 
                  : 'bg-gradient-to-tr from-sky-500 to-royal-600'
              }`}>
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Chat Bubble container */}
              <div className={`p-4 rounded-2xl border leading-relaxed text-xs shadow-sm font-medium ${
                isUser
                  ? 'bg-sky-500/10 border-sky-500/20 text-sky-850 dark:text-sky-200 rounded-tr-none'
                  : 'bg-white dark:bg-[#111625] border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 rounded-tl-none'
              }`}>
                <div 
                  className="space-y-1"
                  dangerouslySetInnerHTML={{ __html: parseMessageText(msg.content) }} 
                />
              </div>
            </div>
          );
        })}

        {/* Loading state bubble */}
        {loading && (
          <div className="flex items-start gap-3.5 max-w-[85%] mr-auto">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-sky-500 to-royal-600 flex items-center justify-center font-outfit text-white shadow-md">
              <Bot className="h-4 w-4" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-none bg-white dark:bg-[#111625] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input container */}
      <form 
        onSubmit={handleSend}
        className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 flex items-center gap-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a health or workout question..."
          className="flex-grow py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs transition-all font-semibold"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold text-xs shadow-md shadow-sky-500/10 hover:shadow-sky-500/25 disabled:opacity-50 transition-all flex items-center justify-center flex-shrink-0 hover:scale-[1.01]"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>

    </div>
  );
};

export default HealthChat;
