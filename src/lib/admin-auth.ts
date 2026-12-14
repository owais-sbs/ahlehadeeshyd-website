import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getSession, isSupabaseConfigured, onSessionChange, rpc, type Session } from '@/lib/supabase'

/** The signed-in admin session, or null. Re-renders on sign in / sign out. */
export function useSession(): Session | null {
  const [session, setSession] = useState(getSession)
  useEffect(() => onSessionChange(setSession), [])
  return session
}

/** Asks the database whether the signed-in email is in the admins list. */
export function useIsAdmin(session: Session | null) {
  return useQuery({
    queryKey: ['is-admin', session?.email ?? null],
    queryFn: () => rpc<boolean>('is_admin'),
    enabled: isSupabaseConfigured && !!session,
  })
}

/** "26,00,000" or "2600000" → 2600000; empty → null */
export function parseAmount(text: string): number | null {
  const digits = text.replace(/[^\d]/g, '')
  return digits === '' ? null : Number(digits)
}

/** 2600000 → "26,00,000" (Indian grouping, no ₹) */
export function amountText(value: number | null | undefined) {
  return value === null || value === undefined ? '' : value.toLocaleString('en-IN')
}

export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
