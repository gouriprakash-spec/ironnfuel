
import React, { useState } from 'react';
import { analyzeProgress, chatWithCoach } from '../services/geminiService';
import { Exercise, ProteinLog, UserSettings, WeightLog } from '../types';
import { Sparkles, MessageSquare, RefreshCw, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AICoachProps {
  exercises: Exercise[];
  proteinLogs: ProteinLog[];
  weightLogs: WeightLog[];
  settings: UserSettings;
}

const AICoach: React.FC<AICoachProps> = ({ exercises, proteinLogs, weightLogs, settings }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatResponse, setChatResponse] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setAnalysis(null);
    const result = await analyzeProgress(exercises, proteinLogs, settings, weightLogs);
    setAnalysis(result);
    setLoading(false);
  };

  const handleChat = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!chatMessage.trim()) return;
      
      const response = await chatWithCoach(chatMessage, { exercises, proteinLogs, settings, weightLogs });
      setChatResponse(response);
      setChatMessage('');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 animate-fade-in pb-20">
      
      <div className="text-center space-y-4 pt-4">
        <div className="inline-block p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white">AI Performance Coach</h2>
        <p className="text-gray-400 max-w-lg mx-auto text-sm md:text-base px-4">
          Powered by Gemini 2.5 Flash. Get instant feedback on your training volume, quality, and nutritional adherence.
        </p>
      </div>

      {/* Analysis Section */}
      <div className="bg-card rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
        <div className="p-4 md:p-6 border-b border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="text-xl font-semibold text-white">Weekly Analysis</h3>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className={`w-full sm:w-auto px-4 py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all active:scale-95 ${
              loading 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-primary hover:bg-emerald-600 text-white'
            }`}
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Analyzing...' : 'Generate Report'}
          </button>
        </div>
        
        <div className="p-4 md:p-8 min-h-[200px] md:min-h-[300px] bg-gray-900/50">
          {!analysis && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4 py-8 md:py-12">
              <Sparkles className="w-12 h-12 opacity-20" />
              <p>Click "Generate Report" to see how you're doing.</p>
            </div>
          )}
          
          {loading && (
             <div className="space-y-4 animate-pulse">
               <div className="h-4 bg-gray-700 rounded w-3/4"></div>
               <div className="h-4 bg-gray-700 rounded w-1/2"></div>
               <div className="h-4 bg-gray-700 rounded w-full"></div>
               <div className="h-4 bg-gray-700 rounded w-5/6"></div>
             </div>
          )}

          {analysis && (
            <div className="prose prose-invert max-w-none text-sm md:text-base">
              <ReactMarkdown>{analysis}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>

      {/* Chat Section */}
       <div className="bg-card rounded-2xl border border-gray-700 shadow-2xl p-4 md:p-6">
           <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
               <MessageSquare className="w-5 h-5 text-blue-400" />
               Quick Ask
           </h3>
           <div className="bg-gray-900 rounded-lg p-4 mb-4 min-h-[80px] text-gray-300 text-sm md:text-base">
               {chatResponse ? chatResponse : "Ask me anything about your current stats..."}
           </div>
           <form onSubmit={handleChat} className="flex gap-2">
               <input 
                 type="text" 
                 value={chatMessage}
                 onChange={(e) => setChatMessage(e.target.value)}
                 placeholder="e.g., Should I increase my protein intake?"
                 className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
               />
               <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg active:bg-blue-800">
                   <Send className="w-5 h-5" />
               </button>
           </form>
       </div>
    </div>
  );
};

export default AICoach;
