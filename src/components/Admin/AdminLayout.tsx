import type { ReactNode } from 'react'
import { Link, Redirect, useLocation } from 'wouter'
import { Building2, Loader2, LogOut, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useSeo } from '@/lib/seo'
import { isSupabaseConfigured, signOut } from '@/lib/supabase'
import { useIsAdmin, useSession } from '@/lib/admin-auth'
import { SITE } from '@/data/seo'

const NAV = [
  { label: 'Projects', href: '/admin/projects', ready: true },
  { label: 'Fatawa', href: '', ready: false },
  { label: 'Members', href: '', ready: false },
  { label: 'Gallery', href: '', ready: false },
]

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className='min-h-screen bg-[#F4F7F5] flex items-center justify-center p-6'>
      <div className='max-w-md w-full bg-white border rounded-xl p-8 text-center space-y-4'>{children}</div>
    </div>
  )
}

/** Wraps every admin page: checks sign-in and admin rights, draws the sidebar. */
export default function AdminLayout({ title, children }: { title: string; children: ReactNode }) {
  const [location] = useLocation()
  const session = useSession()
  const isAdmin = useIsAdmin(session)
  useSeo({ title: `${title} | Admin`, noIndex: true })

  if (!isSupabaseConfigured) {
    return (
      <Centered>
        <ShieldAlert className='h-10 w-10 mx-auto text-amber-600' />
        <h1 className='text-xl font-bold'>Database not connected</h1>
        <p className='text-sm text-muted-foreground'>
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then
          rebuild the site. Steps are in <code>docs/PROJECTS-ADMIN-SETUP.md</code>.
        </p>
      </Centered>
    )
  }

  if (!session) return <Redirect to='/admin/login' />

  if (isAdmin.isLoading) {
    return (
      <Centered>
        <Loader2 className='h-8 w-8 animate-spin text-primary mx-auto' />
      </Centered>
    )
  }

  if (isAdmin.isError || !isAdmin.data) {
    return (
      <Centered>
        <ShieldAlert className='h-10 w-10 mx-auto text-red-600' />
        <h1 className='text-xl font-bold'>No admin access</h1>
        <p className='text-sm text-muted-foreground'>
          {isAdmin.isError
            ? 'Could not check your access. Please try again.'
            : `${session.email} is signed in but is not on the admin list. Ask the website team to add you.`}
        </p>
        <Button variant='outline' className='rounded-full' onClick={() => signOut()}>
          Sign out
        </Button>
      </Centered>
    )
  }

  return (
    <div className='flex flex-wrap min-h-screen bg-[#F4F7F5]'>
      <nav
        aria-label='Admin'
        className='flex-[1_1_220px] lg:max-w-[260px] bg-[#004d40] text-[#E6F2EF] p-4 lg:p-6 flex flex-col gap-1.5'
      >
        <Link href='/admin/projects' className='flex items-center gap-2.5 px-2 pb-6'>
          <img src={SITE.logo} alt='' className='h-9 w-9 rounded-lg bg-white p-1 object-contain' />
          <span className='font-semibold text-sm leading-tight text-white'>
            Jamiat Ahle Hadees
            <br />
            <span className='font-normal opacity-80'>Admin</span>
          </span>
        </Link>
        <div className='flex flex-row flex-wrap lg:flex-col gap-1.5'>
          {NAV.map((item) =>
            item.ready ? (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'px-3 py-2.5 rounded-lg text-sm',
                  location.startsWith(item.href)
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-[#CFE3DE] hover:bg-white/10'
                )}
              >
                <Building2 className='inline h-4 w-4 mr-2 -mt-0.5' />
                {item.label}
              </Link>
            ) : (
              <span
                key={item.label}
                className='px-3 py-2.5 rounded-lg text-sm text-[#CFE3DE]/70 cursor-not-allowed'
                title='Coming soon'
              >
                {item.label} <span className='text-[10px] uppercase tracking-wide'>Soon</span>
              </span>
            )
          )}
        </div>
        <div className='flex-grow' />
        <div className='border-t border-white/20 pt-4 px-2 text-xs text-[#CFE3DE] hidden lg:block'>
          Signed in as
          <br />
          <span className='text-white font-semibold text-sm break-all'>{session.email}</span>
        </div>
        <div className='flex flex-wrap gap-2 mt-2'>
          <Button
            variant='outline'
            size='sm'
            className='bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white rounded-lg'
            onClick={() => signOut()}
          >
            <LogOut className='h-4 w-4 mr-2' /> Sign out
          </Button>
          <Button
            variant='link'
            size='sm'
            className='text-[#CFE3DE] hover:text-white'
            asChild
          >
            <a href='/projects' target='_blank' rel='noopener noreferrer'>View website</a>
          </Button>
        </div>
      </nav>

      <main className='flex-[999_1_560px] min-w-0 p-5 md:p-10'>{children}</main>
    </div>
  )
}
