
import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../App';
import { Subject, Exam, Question } from '../../types';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [duration, setDuration] = useState(60);
  const [startTime, setStartTime] = useState('');
  const [questionsJson, setQuestionsJson] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const [subs, exms] = await Promise.all([
        supabase.from('subjects').select('*'),
        supabase.from('exams').select('*').eq('created_by', user?.id)
      ]);
      if (subs.data) setSubjects(subs.data);
      if (exms.data) setExams(exms.data);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const questions = JSON.parse(questionsJson);
      const { error } = await supabase.from('exams').insert([{
        title,
        subject_id: selectedSubject,
        duration,
        start_time: startTime,
        questions,
        created_by: user?.id
      }]);
      
      if (error) throw error;
      
      setIsModalOpen(false);
      // Refresh list
      const { data } = await supabase.from('exams').select('*').eq('created_by', user?.id);
      if (data) setExams(data);
    } catch (err) {
      alert("Invalid JSON format or Database Error");
    }
  };

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
          <p className="text-slate-500">Manage exams, subjects, and student performance.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          + Create New Exam
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map(exam => (
          <div key={exam.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded uppercase">
                  {subjects.find(s => s.id === exam.subject_id)?.name || 'General'}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{exam.title}</h3>
              <p className="text-sm text-slate-500 mt-2">Questions: {exam.questions.length}</p>
              <p className="text-sm text-slate-500">Duration: {exam.duration} mins</p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-50 flex gap-2">
              <button className="flex-1 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg">View Results</button>
              <button className="px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Mockup (Conditional Rendering) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-2xl p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">Create New Exam</h2>
            <form onSubmit={handleCreateExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input type="text" required className="w-full px-4 py-2 border rounded-lg" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject</label>
                  <select required className="w-full px-4 py-2 border rounded-lg" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Duration (mins)</label>
                  <input type="number" required className="w-full px-4 py-2 border rounded-lg" value={duration} onChange={e => setDuration(Number(e.target.value))} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input type="datetime-local" required className="w-full px-4 py-2 border rounded-lg" value={startTime} onChange={e => setStartTime(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Questions JSON</label>
                <textarea 
                  required 
                  className="w-full h-48 px-4 py-2 border rounded-lg font-mono text-xs" 
                  placeholder='[{"id": "1", "text": "What is 2+2?", "options": ["3","4","5"], "correctAnswer": 1}]'
                  value={questionsJson}
                  onChange={e => setQuestionsJson(e.target.value)}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-semibold">Create Exam</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-slate-100 rounded-xl font-semibold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
