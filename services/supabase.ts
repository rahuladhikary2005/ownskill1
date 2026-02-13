
import { createClient } from '@supabase/supabase-js';

// Supabase configuration using provided project credentials
const supabaseUrl = 'https://udaugamicbsoevfvxylw.supabase.co';
const supabaseAnonKey = 'sb_publishable_t_PdKlXj8MeRernFVrC7XA_CBCsJnpp';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * SQL SCHEMA FOR SUPABASE (Execute this in the Supabase SQL Editor)
 * 
 * -- 1. Create Profiles Table
 * CREATE TABLE public.profiles (
 *   id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
 *   name TEXT NOT NULL,
 *   email TEXT NOT NULL,
 *   role TEXT CHECK (role IN ('student', 'teacher')) NOT NULL DEFAULT 'student',
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
 * );
 * 
 * -- 2. Create Subjects Table
 * CREATE TABLE public.subjects (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   name TEXT NOT NULL UNIQUE
 * );
 * 
 * -- 3. Create Exams Table
 * CREATE TABLE public.exams (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   subject_id UUID REFERENCES public.subjects(id),
 *   title TEXT NOT NULL,
 *   start_time TIMESTAMP WITH TIME ZONE NOT NULL,
 *   duration INTEGER NOT NULL, -- in minutes
 *   questions JSONB NOT NULL,
 *   created_by UUID REFERENCES public.profiles(id),
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
 * );
 * 
 * -- 4. Create Results Table
 * CREATE TABLE public.results (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   user_id UUID REFERENCES public.profiles(id),
 *   exam_id UUID REFERENCES public.exams(id),
 *   score NUMERIC NOT NULL,
 *   total_questions INTEGER NOT NULL,
 *   correct_answers INTEGER NOT NULL,
 *   accuracy NUMERIC NOT NULL,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
 * );
 * 
 * -- Enable RLS
 * ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
 * 
 * -- Policies
 * CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
 * CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);
 * CREATE POLICY "Exams viewable by all authenticated users." ON public.exams FOR SELECT USING (auth.role() = 'authenticated');
 */
