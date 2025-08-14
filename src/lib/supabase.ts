import { createClient } from '@supabase/supabase-js'

// Validate client-side environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl) {
  throw new Error('Missing env variable: NEXT_PUBLIC_SUPABASE_URL')
}
if (!supabaseAnonKey) {
  throw new Error('Missing env variable: NEXT_PUBLIC_SUPABASE_ANON_KEY')
}

// Create Supabase client for client-side operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Create Supabase client for server-side operations with service role
// This should only be used in API routes or server-side code
export const createSupabaseAdmin = () => {
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseServiceKey) {
    throw new Error('Missing env variable: SUPABASE_SERVICE_ROLE_KEY')
  }
  
  return createClient(supabaseUrl, supabaseServiceKey)
}

// Types
export type User = {
  id: string
  email: string
  role: 'admin' | 'sales'
  name: string
  created_at: string
  updated_at: string
}

export type Contact = {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  position: string | null
  address: string | null
  notes: string | null
  status: 'new' | 'contacted' | 'interested' | 'not_interested' | 'callback'
  assigned_to: string | null
  google_sheet_row_id: number | null
  created_at: string
  updated_at: string
}

export type ContactInteraction = {
  id: string
  user_id: string
  contact_id: string
  action: string
  notes: string | null
  created_at: string
}
