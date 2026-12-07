// Links shown in the navbar and the footer's Quick Menu.
export interface NavLink {
  label: string
  href: string
}

export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Fatawa', href: '/fatwa' },
  { label: 'Projects', href: '/projects' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About App', href: '/application' },
  { label: 'Membership', href: '/membership' },
]

export const APP_LOGIN_URL = 'https://app.ahlehadeeshyd.com/'
