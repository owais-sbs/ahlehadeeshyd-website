// All page titles and descriptions live here, so they can be edited in one place.
// Keep titles under ~60 characters and descriptions under ~160 characters.

export const SITE = {
  name: 'Jamiat Ahle Hadees Hyderabad & Secunderabad',
  shortName: 'Jamiat Ahle Hadees Hyd & Sec',
  // TODO: confirm the live domain of the website
  url: 'https://ahlehadeeshyd.com',
  logo: '/logo.png',
  locale: 'en_IN',
}

export interface SeoEntry {
  title: string
  description: string
  image?: string
  noIndex?: boolean
}

export const DEFAULT_SEO: SeoEntry = {
  title: SITE.name,
  description:
    "Jamiat Ahle Hadees Hyderabad & Secunderabad, a branch of Markazi Jamiat Ahle Hadees Hind, promoting the teachings of the Qur'an and Sunnah.",
}

// Keyed by route path. Pages with dynamic content (e.g. a single fatwa)
// set their own title with the useSeo() hook.
export const PAGE_SEO: Record<string, SeoEntry> = {
  '/': {
    title: `${SITE.name} | Qur'an & Sunnah`,
    description: DEFAULT_SEO.description,
  },
  '/application': {
    title: `Prayer Track App | ${SITE.shortName}`,
    description:
      'Find nearby masjids, prayer times, daily verses and the Qur’an in the Jamiat Ahle Hadees Hyderabad mobile app.',
  },
  '/gallery': {
    title: `Gallery | ${SITE.shortName}`,
    description:
      'Photos from the programs and community work of Jamiat Ahle Hadees Hyderabad & Secunderabad.',
  },
  '/projects': {
    title: `Current Projects | ${SITE.shortName}`,
    description:
      'Masjid land purchases, new construction and extension projects of Jamiat Ahle Hadees Hyderabad. See progress and support the work.',
  },
  '/fatwa': {
    title: `Fatawa: Search Islamic Rulings | ${SITE.shortName}`,
    description:
      "Search the fatawa issued by Jamiat Ahle Hadees Hyderabad & Secunderabad on Salah, Zakat, Nikah, business and more, in the light of the Qur'an and Sunnah.",
  },
  '/membership': {
    title: `Become a Member | ${SITE.shortName}`,
    description:
      'Apply for membership of Jamiat Ahle Hadees Hyderabad & Secunderabad online, choose a monthly or yearly plan and get your membership ID card.',
  },
  '/privacy-policy': {
    title: `Privacy Policy | ${SITE.shortName}`,
    description:
      'How Jamiat Ahle Hadees Hyderabad collects, uses and protects your information.',
  },
  '/terms-of-service': {
    title: `Terms of Service | ${SITE.shortName}`,
    description:
      'Terms of use for the Jamiat Ahle Hadees Hyderabad website and app.',
  },
}
