
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const DoubtSolver = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsTyping(true);
    setResponse('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const result = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: {
          systemInstruction: "You are an expert GATE (Graduate Aptitude Test in Engineering) Tutor. Provide clear, concise, and mathematically accurate explanations for engineering concepts (CS, ME, EE, CE, etc.). Use step-by-step reasoning for numerical problems.",
        },
      });

      for await (const chunk of result) {
        setResponse((prev) => prev + (chunk.text || ''));
      }
    } catch (error) {
      console.error("AI Tutor Error:", error);
      setResponse("Sorry, I'm having trouble connecting to the knowledge base right now. Please try again later.");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-100 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
        </div>
        <h3 className="text-lg font-bold text-slate-900">GATE AI Doubt Solver</h3>
      </div>
      
      <form onSubmit={handleAskAI} className="space-y-4">
        <div className="relative">
          <textarea
            className="w-full px-4 py-3 rounded-xl border border-indigo-200 focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px] text-sm resize-none"
            placeholder="Ask anything (e.g., Explain Dijkstra's Algorithm or solve a Laplace transform)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={isTyping || !query}
            className="absolute bottom-3 right-3 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
          </button>
        </div>
      </form>

      {response && (
        <div className="mt-6 p-4 bg-white rounded-xl border border-indigo-100 text-slate-700 text-sm leading-relaxed whitespace-pre-wrap animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2 mb-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
            <span>AI Response</span>
            {isTyping && <span className="flex gap-1"><span className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce"></span><span className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce delay-75"></span><span className="w-1 h-1 bg-indigo-600 rounded-full animate-bounce delay-150"></span></span>}
          </div>
          {response}
        </div>
      )}
    </div>
  );
};

export default DoubtSolver;
