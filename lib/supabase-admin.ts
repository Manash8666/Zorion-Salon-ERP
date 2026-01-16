// Server-side Supabase client with admin privileges
import { createClient } from '@supabase/supabase-js'

// Admin client - bypasses RLS, use ONLY in server/api routes
export const supabaseAdmin = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // Secret key - server-side only
)

// Public client - respects RLS, safe for client-side
export const supabasePublic = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Publishable key - client-side safe
)
