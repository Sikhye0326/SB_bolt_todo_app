import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Category = {
  id: number;
  user_id: string;
  name: string;
};

export type Todo = {
  id: string;
  created_at: string | null;
  title: string;
  is_done: boolean;
  user_id: string;
  category_id: number | null;
};
