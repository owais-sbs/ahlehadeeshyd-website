import { MapPin, Mail } from 'lucide-react'
import { Link } from 'wouter'
import { navLinks } from '@/data/navigation'
import { socialLinks } from '@/data/social'
import { SITE } from '@/data/seo'

const CONTACT_EMAIL = 'jamiateahlehadeeshyd@gmail.com'

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms-of-service' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className='border-t border-white/10 bg-[#004d40] text-white'>
      <div className='site-container'>
        <div className='grid gap-6 py-7 sm:grid-cols-2 sm:gap-8 sm:py-9 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]'>
          <div className='min-w-0'>
            <Link href='/' className='mb-4 inline-flex max-w-full items-center gap-3 font-semibold leading-snug hover:underline'>
              <img
                src={SITE.logo}
                alt=''
                className='h-10 w-12 shrink-0 rounded-md bg-white object-contain p-1'
              />
              <span className='max-w-64'>{SITE.name}</span>
            </Link>
            <address className='space-y-2 text-sm not-italic leading-relaxed text-emerald-50/90'>
              <div className='flex items-start gap-2.5'>
                <MapPin aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0 text-emerald-300' />
                <span>
                  Masjid-E-Mohammadia Langer House, Langer House, Hyderabad
                </span>
              </div>
              <div className='flex items-start gap-2.5'>
                <Mail aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0 text-emerald-300' />
                <a href={`mailto:${CONTACT_EMAIL}`} className='[overflow-wrap:anywhere] hover:underline'>
                  {CONTACT_EMAIL}
                </a>
              </div>
            </address>
          </div>

          <nav aria-label='Footer navigation'>
            <h2 className='mb-2 text-sm font-semibold'>Explore</h2>
            <ul className='grid max-w-xs grid-cols-2 gap-x-4 text-sm text-emerald-50/90'>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className='inline-flex min-h-9 items-center py-1 hover:underline'
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socialLinks.length > 0 && (
            <div>
              <h2 className='mb-3 text-sm font-semibold'>Follow us</h2>
              <div className='flex flex-wrap gap-2'>
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={social.name}
                    title={social.name}
                    className='flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20'
                  >
                    <social.icon aria-hidden='true' className='h-4 w-4' />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className='flex flex-col gap-1 border-t border-white/20 py-3 text-xs text-emerald-50/90 lg:flex-row lg:items-center lg:justify-between lg:gap-6'>
          <p className='py-1 leading-relaxed'>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <nav aria-label='Legal'>
            <ul className='flex flex-wrap gap-x-4'>
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className='inline-flex min-h-9 items-center whitespace-nowrap py-1 hover:underline'>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
