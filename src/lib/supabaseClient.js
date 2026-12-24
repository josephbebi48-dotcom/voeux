import { createClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
// Tolère un simple "ref" de projet collé à la place de l'URL complète
const supabaseUrl = rawUrl && !/^https?:\/\//i.test(rawUrl) ? `https://${rawUrl}.supabase.co` : rawUrl
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

// Vrai uniquement si les deux variables sont renseignées dans .env.local
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Client unique pour toute l'application (clé anon uniquement, jamais service_role)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export { supabaseUrl, supabaseAnonKey }

// À utiliser dans les fonctions métier : renvoie le client ou une erreur claire en français
export function getSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase n’est pas configuré. Renseignez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env.local.',
    )
  }
  return supabase
}
