import { useState, type FormEvent } from 'react'
import { Redirect } from 'wouter'
import { Loader2, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSeo } from '@/lib/seo'
import { isSupabaseConfigured, signIn } from '@/lib/supabase'
import { useSession } from '@/lib/admin-auth'
import { SITE } from '@/data/seo'

export default function AdminLoginPage() {
  useSeo({ title: 'Admin sign in', noIndex: true })
  const session = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Redirect to='/admin/projects' />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className='min-h-screen bg-[#F4F7F5] flex items-center justify-center p-6'>
      <form
        onSubmit={submit}
        className='w-full max-w-sm bg-white border rounded-2xl p-8 space-y-5 shadow-sm'
      >
        <div className='text-center space-y-2'>
          <img src={SITE.logo} alt='' className='h-14 w-auto mx-auto' />
          <h1 className='text-2xl font-bold'>Admin sign in</h1>
          <p className='text-sm text-muted-foreground'>Jamiat Ahle Hadees Hyderabad &amp; Secunderabad</p>
        </div>

        {!isSupabaseConfigured && (
          <p className='text-sm bg-amber-50 border border-amber-200 rounded-lg p-3'>
            The database is not connected yet, so sign-in won't work. See
            docs/PROJECTS-ADMIN-SETUP.md.
          </p>
        )}

        <div className='space-y-1.5'>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            type='email'
            autoComplete='username'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className='h-11'
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='password'>Password</Label>
          <Input
            id='password'
            type='password'
            autoComplete='current-password'
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className='h-11'
          />
        </div>

        {error && (
          <p role='alert' className='text-sm text-red-600'>
            {error}
          </p>
        )}

        <Button type='submit' className='w-full rounded-full h-11' disabled={busy}>
          {busy ? <Loader2 className='h-4 w-4 animate-spin mr-2' /> : <LogIn className='h-4 w-4 mr-2' />}
          Sign in
        </Button>
      </form>
    </div>
  )
}
