/**
 * Server-side admin Supabase client.
 *
 * Uses the service role key — bypasses Row Level Security.
 * Does NOT use cookies (no sessions), so safe to call from API routes.
 * Never import this on the client side.
 */
import { createClient } from '@supabase/supabase-js'

/**
 * Untyped admin client for server-side API routes.
 *
 * Uses the service role key (bypasses RLS). No Database generic is needed
 * here — these routes deal with controlled server inputs and the types of
 * the operations are validated at the application layer, not via generics.
 *
 * Never import this on the client side.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createAdminClient(): ReturnType<typeof createClient<any>> {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
