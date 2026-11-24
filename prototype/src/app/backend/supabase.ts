import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
}) : null
export function database() {
  if (!supabase) throw new Error('Supabase is not configured. Add the project URL and publishable key to .env.local, then restart Vite.')
  return supabase
}
