import { useState } from 'react'
import { Link, useLocation } from 'wouter'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { APP_LOGIN_URL, navLinks } from '@/data/navigation'
import { SITE } from '@/data/seo'

function isActive(current: string, href: string) {
  return href === '/' ? current === '/' : current.startsWith(href)
}

const Navbar = () => {
  const [location] = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <nav aria-label='Main navigation' className='bg-white/90 backdrop-blur-sm sticky top-0 z-50 border-b'>
      <div className='site-container'>
        <div className='flex min-h-16 items-center justify-between gap-2 py-2 sm:gap-4'>
          {/* Logo/Brand */}
          <Link
            href='/'
            className='flex min-w-0 items-center gap-2 hover:opacity-90 transition-opacity'
          >
            <img
              src={SITE.logo}
              alt=''
              className='h-8 w-auto shrink-0 sm:h-10'
            />
            <span className='text-sm sm:text-base md:text-lg font-bold text-primary leading-tight'>
              {/* Shorter text on mobile */}
              <span className='block sm:hidden'>Jamiat Ahle Hadees</span>
              <span className='hidden sm:block'>{SITE.shortName}</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className='hidden shrink-0 lg:flex items-center gap-1'>
            {navLinks.map((link) => (
              <Button
                key={link.href}
                variant='ghost'
                size='sm'
                className={cn(
                  'rounded-full',
                  isActive(location, link.href) && 'text-primary bg-green-50'
                )}
                asChild
              >
                <Link href={link.href} aria-current={isActive(location, link.href) ? 'page' : undefined}>
                  {link.label}
                </Link>
              </Button>
            ))}
            <Button size='sm' className='rounded-full shadow-sm ml-2' asChild>
              <a href={APP_LOGIN_URL} target='_blank' rel='noopener noreferrer'>
                Login
              </a>
            </Button>
          </div>

          {/* Mobile menu */}
          <div className='flex shrink-0 items-center gap-1 lg:hidden sm:gap-2'>
            <Button size='sm' className='min-h-10 rounded-full shadow-sm' asChild>
              <a href={APP_LOGIN_URL} target='_blank' rel='noopener noreferrer'>
                Login
              </a>
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant='ghost' size='icon' aria-label='Open menu'>
                  <Menu className='h-6 w-6' />
                </Button>
              </SheetTrigger>
              <SheetContent side='right' className='w-72 max-w-[calc(100%_-_1rem)] overflow-y-auto' aria-describedby={undefined}>
                <SheetTitle className='text-primary mb-6'>Menu</SheetTitle>
                <div className='flex flex-col gap-1'>
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive(location, link.href) ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'min-h-11 px-3 py-2.5 rounded-md hover:bg-green-50',
                        isActive(location, link.href) &&
                          'text-primary font-semibold bg-green-50'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
