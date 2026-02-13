
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../App';
import { Exam, Question } from '../../types';

const LiveExam = () => {
  const { examId } = useParams<{ examId: string }>();
  const { user } = useAuth();
  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExam = async () => {
      const { data } = await supabase.from('exams').select('*').eq('id', examId).single();
      if (data) {
        setExam(data);
        setTimeLeft(data.duration * 60);
      }
      setLoading(false);
    };
    fetchExam();
  }, [examId]);

  useEffect(() => {
    if (timeLeft <= 0 && !loading && exam && !submitted) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading, exam, submitted]);

  const handleSubmit = async () => {
    if (!exam || submitted) return;
    setSubmitted(true);

    let correctCount = 0;
    exam.questions.forEach((q: Question) => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const totalQuestions = exam.questions.length;
    const score = (correctCount / totalQuestions) * 100;
    const accuracy = score; // Simplified

    await supabase.from('results').insert([{
      user_id: user?.id,
      exam_id: exam.id,
      score,
      total_questions: totalQuestions,
      correct_answers: correctCount,
      accuracy
    }]);

    alert(`Exam Submitted! Score: ${score.toFixed(2)}%`);
    navigate('/dashboard');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="p-8">Loading exam...</div>;
  if (!exam) return <div className="p-8">Exam not found.</div>;

  const currentQuestion = exam.questions[currentQuestionIndex];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      {/* Exam Header */}
      <div className="bg-white border-b border-slate-200 py-4 sticky top-16 z-40">
        <div className="max-w-5xl mx-auto px-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{exam.title}</h2>
            <p className="text-sm text-slate-500">Question {currentQuestionIndex + 1} of {exam.questions.length}</p>
          </div>
          <div className={`px-6 py-2 rounded-xl border font-mono text-xl font-bold ${timeLeft < 300 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
            {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Question Area */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm min-h-[400px]">
            <p className="text-lg font-medium text-slate-900 mb-8">{currentQuestion.text}</p>
            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: idx }))}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    answers[currentQuestion.id] === idx 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold' 
                    : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="inline-block w-8 h-8 rounded-full bg-white border border-slate-200 text-center leading-7 mr-3 text-sm font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <button
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className="px-6 py-3 bg-white border border-slate-300 rounded-xl font-semibold disabled:opacity-50"
            >
              Previous
            </button>
            {currentQuestionIndex === exam.questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
              >
                Finish & Submit
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
              >
                Next Question
              </button>
            )}
          </div>
        </div>

        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-[150px]">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Question Map</h3>
            <div className="grid grid-cols-4 gap-2">
              {exam.questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`h-10 rounded-lg text-sm font-bold transition-all ${
                    idx === currentQuestionIndex 
                    ? 'bg-indigo-600 text-white' 
                    : answers[q.id] !== undefined
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="w-3 h-3 bg-emerald-100 rounded-full"></div> Answered
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="w-3 h-3 bg-indigo-600 rounded-full"></div> Current
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <div className="w-3 h-3 bg-slate-100 rounded-full"></div> Unvisited
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveExam;
