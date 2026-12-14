// Small Supabase client built on fetch (no extra package needed).
// Covers what the website uses: admin sign-in, table reads/writes and photo uploads.
//
// Settings come from environment variables (see .env.example):
//   VITE_SUPABASE_URL       e.g. https://abcd1234.supabase.co
//   VITE_SUPABASE_ANON_KEY  the "anon public" key (safe to ship in the website)
// Never put the service_role key in the website.

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? ''

export const isSupabaseConfigured = URL_BASE !== '' && ANON_KEY !== ''

// ─── Session ──────────────────────────────────────────────────────────────

const SESSION_KEY = 'jah-admin-session'

export interface Session {
  accessToken: string
  refreshToken: string
  /** Unix time in seconds */
  expiresAt: number
  email: string
}

type Listener = (session: Session | null) => void
const listeners = new Set<Listener>()

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

let currentSession: Session | null = loadSession()

function saveSession(session: Session | null) {
  currentSession = session
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage blocked: session lasts until the tab closes */
  }
  listeners.forEach((fn) => fn(session))
}

export function getSession() {
  return currentSession
}

export function onSessionChange(fn: Listener) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

// ─── Errors ───────────────────────────────────────────────────────────────

export class SupabaseError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function errorFrom(res: Response) {
  let message = `Request failed (${res.status})`
  try {
    const body = await res.json()
    message = body.msg || body.message || body.error_description || body.error || message
  } catch {
    /* not JSON */
  }
  if (/row-level security|permission denied/i.test(message)) {
    message = 'This account is not allowed to make changes. Ask for admin access.'
  }
  return new SupabaseError(message, res.status)
}

function requireConfig() {
  if (!isSupabaseConfigured) {
    throw new SupabaseError(
      'Database not connected. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      0
    )
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────

interface TokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  user: { email: string }
}

function toSession(data: TokenResponse): Session {
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Math.floor(Date.now() / 1000) + data.expires_in,
    email: data.user.email,
  }
}

async function tokenRequest(grant: 'password' | 'refresh_token', body: object) {
  requireConfig()
  const res = await fetch(`${URL_BASE}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw await errorFrom(res)
  return toSession((await res.json()) as TokenResponse)
}

export async function signIn(email: string, password: string) {
  try {
    const session = await tokenRequest('password', { email, password })
    saveSession(session)
    return session
  } catch (err) {
    if (err instanceof SupabaseError && err.status === 400) {
      throw new SupabaseError('Wrong email or password.', 400)
    }
    throw err
  }
}

export async function signOut() {
  const session = currentSession
  saveSession(null)
  if (session && isSupabaseConfigured) {
    await fetch(`${URL_BASE}/auth/v1/logout`, {
      method: 'POST',
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${session.accessToken}` },
    }).catch(() => undefined)
  }
}

let refreshing: Promise<Session | null> | null = null

/** Returns a session whose token is valid for at least another minute, or null. */
async function freshSession(): Promise<Session | null> {
  const session = currentSession
  if (!session) return null
  if (session.expiresAt - 60 > Date.now() / 1000) return session
  refreshing ??= tokenRequest('refresh_token', { refresh_token: session.refreshToken })
    .then((s) => {
      saveSession(s)
      return s
    })
    .catch(() => {
      saveSession(null)
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

async function authHeaders(): Promise<Record<string, string>> {
  const session = await freshSession()
  return {
    apikey: ANON_KEY,
    Authorization: `Bearer ${session?.accessToken ?? ANON_KEY}`,
  }
}

// ─── Database (PostgREST) ─────────────────────────────────────────────────

/** GET /rest/v1/<path>, e.g. "projects?select=*&order=created_at.desc" */
export async function dbSelect<T>(path: string): Promise<T> {
  requireConfig()
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, { headers: await authHeaders() })
  if (!res.ok) throw await errorFrom(res)
  return (await res.json()) as T
}

async function dbWrite<T>(method: 'POST' | 'PATCH' | 'DELETE', path: string, body?: object): Promise<T> {
  requireConfig()
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    method,
    headers: {
      ...(await authHeaders()),
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw await errorFrom(res)
  const rows = (await res.json()) as T[]
  // With row-level security a blocked write changes 0 rows instead of failing
  if (method !== 'DELETE' && rows.length === 0) {
    throw new SupabaseError('This account is not allowed to make changes. Ask for admin access.', 403)
  }
  return rows[0]
}

export const dbInsert = <T>(table: string, row: object) => dbWrite<T>('POST', table, row)
export const dbUpdate = <T>(table: string, id: string, changes: object) =>
  dbWrite<T>('PATCH', `${table}?id=eq.${encodeURIComponent(id)}`, changes)
export const dbDelete = (table: string, id: string) =>
  dbWrite<unknown>('DELETE', `${table}?id=eq.${encodeURIComponent(id)}`)

/** Calls a SQL function, e.g. rpc<boolean>('is_admin') */
export async function rpc<T>(fn: string, args: object = {}): Promise<T> {
  requireConfig()
  const res = await fetch(`${URL_BASE}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  if (!res.ok) throw await errorFrom(res)
  return (await res.json()) as T
}

// ─── Storage ──────────────────────────────────────────────────────────────

/** Uploads a file to a public bucket and returns its public URL. */
export async function uploadPublicFile(bucket: string, path: string, file: Blob): Promise<string> {
  requireConfig()
  const res = await fetch(`${URL_BASE}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: {
      ...(await authHeaders()),
      'Content-Type': file.type || 'application/octet-stream',
      'Cache-Control': '31536000',
    },
    body: file,
  })
  if (!res.ok) throw await errorFrom(res)
  return `${URL_BASE}/storage/v1/object/public/${bucket}/${path}`
}
