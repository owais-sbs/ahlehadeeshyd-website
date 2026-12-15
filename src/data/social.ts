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

// An icon is only shown when its url is filled in; set url to '' to hide one.
const ALL_SOCIAL_LINKS: SocialLink[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/JamiatAhlehadeesOfficialHydSec', icon: FaFacebookF },
  { name: 'YouTube', url: 'https://www.youtube.com/@jamiatahlehadeesofficialhydsec', icon: FaYoutube },
  { name: 'Instagram', url: 'https://www.instagram.com/jamiatahlehadees', icon: FaInstagram },
  { name: 'WhatsApp', url: 'https://wa.me/919963709427', icon: FaWhatsapp },
  { name: 'X (Twitter)', url: 'https://x.com/Jahhydsec_2004', icon: FaXTwitter },
]

export const socialLinks = ALL_SOCIAL_LINKS.filter((link) => link.url !== '')
