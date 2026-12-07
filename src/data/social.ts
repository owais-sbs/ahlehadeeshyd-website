import type { IconType } from 'react-icons'
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'

export interface SocialLink {
  name: string
  url: string
  icon: IconType
}

// Paste the official links below. An icon is only shown once its url is filled in.
const ALL_SOCIAL_LINKS: SocialLink[] = [
  { name: 'Facebook', url: '', icon: FaFacebookF },
  { name: 'YouTube', url: '', icon: FaYoutube },
  { name: 'Instagram', url: '', icon: FaInstagram },
  { name: 'WhatsApp', url: '', icon: FaWhatsapp },
  { name: 'X (Twitter)', url: '', icon: FaXTwitter },
]

export const socialLinks = ALL_SOCIAL_LINKS.filter((link) => link.url !== '')
