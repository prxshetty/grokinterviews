import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Creates a Supabase client for server-side operations (API routes, RSCs).
// Anonymous content reads only; no sessions or cookies.
export async function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export function isNotFoundError(error: { code?: string } | null | undefined): boolean {
  return error?.code === 'PGRST116'
}
