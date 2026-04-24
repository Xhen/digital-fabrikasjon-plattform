import { createClient } from '@supabase/supabase-js'

/**
 * Supabase-klient med service role key.
 * Brukes kun server-side for admin-operasjoner (opprette brukere osv.)
 * Krever SUPABASE_SERVICE_ROLE_KEY i .env.local
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL eller NEXT_SUPABASE_SERVICE_ROLE_KEY mangler i .env.local')
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
