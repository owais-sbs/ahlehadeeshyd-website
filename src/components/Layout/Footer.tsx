import { MapPin, Mail } from 'lucide-react'
import { Link } from 'wouter'
import { navLinks } from '@/data/navigation'
import { socialLinks } from '@/data/social'
import { SITE } from '@/data/seo'

const CONTACT_EMAIL = 'jamiateahlehadeeshyd@gmail.com'

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms Of Service', href: '/terms-of-service' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className='bg-gradient-to-b from-[#004d40] to-[#00695c] text-gray-100 py-12'>
      <div className='container mx-auto px-4'>
        <div className='grid md:grid-cols-3 gap-8 mb-8'>
          {/* Get In Touch */}
          <div>
            <div className='flex items-center gap-3 mb-4'>
              <img
                src={SITE.logo}
                alt='Jamiat Ahle Hadees logo'
                className='h-12 w-auto bg-white rounded-md p-1'
              />
              <h3 className='font-semibold text-white'>Get In Touch</h3>
            </div>
            <div className='space-y-3'>
              <div className='flex items-start gap-3'>
                <MapPin className='h-5 w-5 text-green-500 mt-1 flex-shrink-0' />
                <span>
                  Masjid-E-Mohammadia Langer House, Langer House, Hyderabad
                </span>
              </div>
              <div className='flex items-center gap-3'>
                <Mail className='h-5 w-5 text-green-500 flex-shrink-0' />
                <a href={`mailto:${CONTACT_EMAIL}`} className='hover:text-white break-all'>
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          </div>

          {/* Quick Menu */}
          <div>
            <h3 className='font-semibold text-white mb-4'>Quick Menu</h3>
            <ul className='space-y-2'>
              {[...navLinks, ...legalLinks].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className='hover:text-white flex items-center gap-2'
                  >
                    <span className='text-green-500'>›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Follow us: shown once at least one link is filled in src/data/social.ts */}
          {socialLinks.length > 0 && (
            <div>
              <h3 className='font-semibold text-white mb-4'>Follow Us</h3>
              <div className='flex flex-wrap gap-3'>
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={social.name}
                    title={social.name}
                    className='h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors'
                  >
                    <social.icon className='h-5 w-5' />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Copyright */}
        <div className='text-center pt-8 border-t border-white/20'>
          <p className='text-sm'>
            © {year} {SITE.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
