// src/supabaseClient.js
// Browser Supabase client. Uses the ANON (public) key — safe to ship to the
// browser because Row Level Security is on and only public SELECT is allowed
// on the questions table. NEVER put the service_role key here.
//
// Add these to your frontend .env (Vite requires the VITE_ prefix), then
// restart `npm run dev`:
//
//   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
//   VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
//
// Both values are in the Supabase dashboard: Project Settings -> API
// (Project URL, and the "anon" / "publishable" key).

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY — check your .env file.'
  )
}

export const supabase = createClient(url, anonKey)