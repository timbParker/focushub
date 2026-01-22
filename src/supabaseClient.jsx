import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Please create a .env file in the focushub directory with:');
  console.error('REACT_APP_SUPABASE_URL=your_supabase_project_url');
  console.error('REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key');
  console.error('');
  console.error('Get your credentials from: https://app.supabase.com/project/_/settings/api');
}

// Only create client if we have valid credentials
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
