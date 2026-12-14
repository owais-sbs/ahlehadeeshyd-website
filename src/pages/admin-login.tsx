import { LogIn } from 'lucide-react'
import { Link } from 'wouter'
import { Button } from '@/components/ui/button'
import { APP_LOGIN_URL } from '@/data/navigation'
import { SITE } from '@/data/seo'

const adminUrl = new URL('/admin', APP_LOGIN_URL).href

export default function AdminLoginPage() {
  return (
    <main className='flex min-h-dvh items-center justify-center bg-[#F4F7F5] px-4 py-8 sm:px-6'>
      <div className='w-full max-w-sm space-y-5 rounded-2xl border bg-white p-5 text-center shadow-sm sm:p-8'>
        <div className='space-y-2'>
          <img src={SITE.logo} alt='' className='mx-auto h-14 w-auto' />
          <h1 className='text-2xl font-bold'>Admin sign in</h1>
          <p className='text-sm text-muted-foreground'>{SITE.name}</p>
        </div>

        <p className='text-sm text-muted-foreground'>
          Use your Prayer Track account to manage projects and publish progress updates.
        </p>

        <Button asChild size='lg' className='h-auto min-h-11 w-full whitespace-normal rounded-full px-4 py-2'>
          <a href={adminUrl}>
            <LogIn aria-hidden='true' />
            Continue to Prayer Track
          </a>
        </Button>

        <Link href='/' className='inline-block text-sm text-primary hover:underline'>
          Back to website
        </Link>
      </div>
    </main>
  )
}
