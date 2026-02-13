
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../App';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Exam, Result } from '../../types';
import DoubtSolver from '../ai/DoubtSolver';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      const [examsRes, resultsRes] = await Promise.all([
        supabase.from('exams').select('*').order('start_time', { ascending: true }),
        supabase.from('results').select('*').eq('user_id', user.id).order('created_at', { ascending: true })
      ]);

      if (examsRes.data) setExams(examsRes.data);
      if (resultsRes.data) setResults(resultsRes.data);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const stats = {
    totalExams: results.length,
    avgScore: results.length ? (results.reduce((acc, r) => acc + Number(r.score), 0) / results.length).toFixed(1) : 0,
    accuracy: results.length ? (results.reduce((acc, r) => acc + Number(r.accuracy), 0) / results.length).toFixed(1) : 0,
  };

  const chartData = results.map((r, i) => ({
    name: `Exam ${i + 1}`,
    score: r.score,
    accuracy: r.accuracy
  }));

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium">Syncing your progress...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name} 👋</h1>
          <p className="text-slate-500">Your path to IIT/IISc starts here.</p>
        </div>
        <div className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg shadow-indigo-100 flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          GATE 2025 Countdown: Active
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total Attempts</p>
          <div className="flex items-end gap-2 mt-1">
            <p className="text-4xl font-black text-indigo-600">{stats.totalExams}</p>
            <span className="text-xs text-slate-400 mb-1">Exams</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Average Score</p>
          <div className="flex items-end gap-2 mt-1">
            <p className="text-4xl font-black text-emerald-600">{stats.avgScore}</p>
            <span className="text-xs text-slate-400 mb-1">% Overall</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Accuracy Level</p>
          <div className="flex items-end gap-2 mt-1">
            <p className="text-4xl font-black text-amber-500">{stats.accuracy}%</p>
            <span className="text-xs text-slate-400 mb-1">Precision</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Analytics Chart */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900">Performance Analytics</h3>
              <select className="text-xs border-none bg-slate-50 rounded-lg px-2 py-1 font-medium text-slate-600 outline-none">
                <option>Last 10 Exams</option>
                <option>Monthly View</option>
              </select>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Doubt Solver Integrated Here */}
          <DoubtSolver />
        </div>

        {/* Sidebar Sections */}
        <div className="space-y-8">
          {/* Upcoming Exams */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
              Available Exams
            </h3>
            <div className="space-y-4">
              {exams.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                  </div>
                  <p className="text-sm text-slate-400">No scheduled exams</p>
                </div>
              ) : (
                exams.map(exam => (
                  <div key={exam.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-colors group">
                    <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{exam.title}</h4>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>{exam.duration} mins</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>{new Date(exam.start_time).toLocaleDateString()}</span>
                    </div>
                    <button 
                      onClick={() => navigate(`/exam/${exam.id}`)}
                      className="w-full mt-4 py-2 bg-white border border-indigo-600 text-indigo-600 font-bold rounded-lg text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                    >
                      Attempt Now
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Study Notes Link */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
            <h3 className="text-lg font-bold mb-2">Study Library</h3>
            <p className="text-slate-400 text-sm mb-4">Access latest notes, DPPs and previous year questions curated by teachers.</p>
            <button className="w-full py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg font-bold transition-colors">
              Browse Materials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
