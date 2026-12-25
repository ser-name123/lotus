import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './supabase'

export interface AdminProfileRecord {
  user_id: string
  email: string
  role: 'admin' | 'editor'
  full_name: string
  designation: string
  phone: string
  location: string
  avatar_url: string
  created_at: string
}

export interface AdminAuthResult {
  user: User
  admin: AdminProfileRecord
}

const ADMIN_SELECT =
  'user_id, email, role, full_name, designation, phone, location, avatar_url, created_at'

export async function getCurrentAdminSession(): Promise<AdminAuthResult | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession()

  if (sessionError || !session?.user) return null

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select(ADMIN_SELECT)
    .eq('user_id', session.user.id)
    .maybeSingle()

  if (adminError || !adminRow) {
    return null
  }

  return {
    user: session.user,
    admin: adminRow as AdminProfileRecord,
  }
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<AdminAuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    )
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid email or password.')
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select(ADMIN_SELECT)
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (adminError) {
    await supabase.auth.signOut()
    throw new Error(
      adminError.message.includes('relation') ||
        adminError.message.includes('does not exist')
        ? 'Database table public.admin_users not found yet. Please run supabase/schema.sql in Supabase SQL Editor first.'
        : `Admin check failed: ${adminError.message}`,
    )
  }

  if (!adminRow) {
    await supabase.auth.signOut()
    throw new Error(
      'Access denied: your account is not registered in public.admin_users.',
    )
  }

  return {
    user: data.user,
    admin: adminRow as AdminProfileRecord,
  }
}

export async function updateAdminProfile(
  userId: string,
  currentEmail: string,
  updates: {
    email: string
    full_name: string
    designation: string
    phone: string
    location: string
    avatar_url: string
  },
): Promise<{ admin: AdminProfileRecord; emailChanged: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }
  const nextEmail = updates.email.trim().toLowerCase()
  const emailChanged = nextEmail !== currentEmail.trim().toLowerCase()

  if (emailChanged) {
    const { error: authErr } = await supabase.auth.updateUser({
      email: nextEmail,
    })
    if (authErr) {
      throw new Error(authErr.message)
    }
  }

  const { data, error } = await supabase
    .from('admin_users')
    .update({ ...updates, email: nextEmail })
    .eq('user_id', userId)
    .select(ADMIN_SELECT)
    .single()
  if (error || !data) {
    throw new Error(error?.message || 'Unable to update admin profile.')
  }
  return { admin: data as AdminProfileRecord, emailChanged }
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return
  await supabase.auth.signOut()
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/admin/login`,
  })
  if (error) throw new Error(error.message)
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }
  if (newPassword.length < 8) {
    throw new Error('Password must be at least 8 characters long.')
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw new Error(error.message)
}

export async function listAdminUsers(): Promise<AdminProfileRecord[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('admin_users')
    .select(ADMIN_SELECT)
    .order('created_at', { ascending: true })
  if (error || !data) return []
  return data as AdminProfileRecord[]
}
