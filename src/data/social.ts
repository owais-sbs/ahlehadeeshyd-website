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

// ⚠️ TEMPORARY placeholder links using the handle "ahlehadeeshyd".
// Replace each url with the Jamiat's real official link once received.
// An icon is only shown when its url is filled in; set url to '' to hide one.
const ALL_SOCIAL_LINKS: SocialLink[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/ahlehadeeshyd', icon: FaFacebookF },
  { name: 'YouTube', url: 'https://www.youtube.com/@ahlehadeeshyd', icon: FaYoutube },
  { name: 'Instagram', url: 'https://www.instagram.com/ahlehadeeshyd', icon: FaInstagram },
  { name: 'WhatsApp', url: 'https://whatsapp.com/channel/ahlehadeeshyd', icon: FaWhatsapp },
  { name: 'X (Twitter)', url: 'https://x.com/ahlehadeeshyd', icon: FaXTwitter },
]

export const socialLinks = ALL_SOCIAL_LINKS.filter((link) => link.url !== '')
