
export type UserRole = 'student' | 'teacher';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Subject {
  id: string;
  name: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface DPP {
  id: string;
  subject_id: string;
  title: string;
  questions: Question[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  created_by: string;
  created_at: string;
}

export interface Exam {
  id: string;
  subject_id: string;
  title: string;
  start_time: string;
  duration: number; // in minutes
  questions: Question[];
  created_by: string;
}

export interface Result {
  id: string;
  user_id: string;
  exam_id: string;
  score: number;
  accuracy: number;
  created_at: string;
}

export interface Note {
  id: string;
  subject_id: string;
  title: string;
  file_url: string;
  uploaded_by: string;
  created_at: string;
}
