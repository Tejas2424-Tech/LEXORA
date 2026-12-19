"use client"

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ShieldCheck, TrendingUp, TrendingDown, Target, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Source {
  source: string;
  page: number;
  content_preview: string;
}



export default function IntelligencePage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [sources, setSources] = useState<Source[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [response]);

  const runAnalysis = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setResponse('');
    setSources([]);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/chat/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `Perform a deep legal strategic analysis of this situation: ${query}` }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      
      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';
          
          for (const part of parts) {
            if (part.startsWith('data: ')) {
              const data = JSON.parse(part.replace('data: ', ''));
              if (data.type === 'sources') setSources(data.sources);
              if (data.type === 'content') setResponse(prev => prev + data.content);
            }
          }
        }
      }
    } catch {
      setResponse("Error: Unable to connect to LEXORA intelligence engine.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto w-full mx-auto px-6 sm:px-12 py-10 space-y-12 scrollbar-hide absolute inset-0 pt-20 md:pt-14 z-0">
      
      {/* Header section */}
      <div className="flex items-center gap-5 border-b border-gray-100 pb-8">
        <div className="w-16 h-16 rounded-[2rem] bg-indigo-900 flex items-center justify-center shadow-xl shadow-indigo-100">
          <Zap className="text-white w-8 h-8 fill-white/20" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-4xl font-sans font-bold text-gray-900 tracking-tight drop-shadow-sm">Intelligence Engine</h1>
          <p className="text-gray-500 mt-2 font-sans tracking-wide font-medium">Predictive legal analysis and strategic game planning</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Input panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-[0_8px_40px_rgba(0,0,0,0.03)]">
            <h3 className="text-xl font-sans font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-500" /> Case Statement
            </h3>
            <form onSubmit={runAnalysis} className="space-y-6">
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Declare your case situation or upload contract context here to begin strategic scanning..."
                className="w-full h-48 bg-gray-50/50 rounded-2xl p-5 text-gray-800 placeholder-gray-400 border border-transparent focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 resize-none font-medium text-sm leading-relaxed"
              />
              <button 
                type="submit"
                disabled={loading || !query.trim()}
                className="w-full py-4 bg-indigo-900 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-950 hover:scale-[1.02] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Zap className="w-5 h-5 fill-white/20" /> Init Deep Scan</>}
              </button>
            </form>
          </div>

          <div className="p-8 bg-indigo-50/50 rounded-[2.5rem] border border-indigo-100/50">
            <ul className="space-y-4">
              {[
                { icon: ShieldCheck, text: "Automated liability checks", color: "text-indigo-600" },
                { icon: TrendingUp, text: "Success propensity metrics", color: "text-emerald-600" },
                { icon: TrendingDown, text: "Risk mitigation routing", color: "text-rose-600" }
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-bold text-gray-700">
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Output panel */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-[0_8px_40px_rgba(0,0,0,0.03)] h-full min-h-[500px] flex flex-col overflow-hidden">
             
             {/* Dynamic Analysis View */}
             <div className="flex-1 p-8 overflow-y-scroll scrollbar-hide">
                <AnimatePresence mode="wait">
                  {loading && !response ? (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        className="h-full flex flex-col items-center justify-center text-center py-20"
                    >
                        <div className="relative mb-8">
                            <div className="w-20 h-20 rounded-full border-4 border-indigo-50 border-t-indigo-500 animate-spin" />
                            <Zap className="absolute inset-0 m-auto text-indigo-500 w-8 h-8 animate-pulse" />
                        </div>
                        <h4 className="text-xl font-sans font-bold text-gray-900 mb-2 italic">Scanning knowledge base...</h4>
                        <p className="text-gray-400 text-sm font-medium">Assemblying evidence and formulating legal gameplan</p>
                    </motion.div>
                  ) : response ? (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        className="prose prose-indigo prose-sm md:prose-base max-w-none text-gray-800"
                    >
                       <ReactMarkdown>{response}</ReactMarkdown>
                       <div ref={scrollRef} />
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20 grayscale">
                        <Zap className="w-16 h-16 text-gray-400 mb-6" strokeWidth={1} />
                        <h4 className="text-lg font-sans font-bold">Awaiting Strategic Mission</h4>
                        <p className="text-xs">Provide a situation on the left to activate scanning</p>
                    </div>
                  )}
                </AnimatePresence>
             </div>

             {/* Footer sources */}
             {sources.length > 0 && (
                <div className="p-6 bg-gray-50/50 border-t border-gray-100">
                    <h5 className="text-[10px] font-sans font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Supporting Intelligence Data</h5>
                    <div className="flex flex-wrap gap-2">
                        {sources.map((s, idx) => (
                            <span key={idx} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-bold text-gray-600 shadow-sm">
                                {s.source} • P.{s.page}
                            </span>
                        ))}
                    </div>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
