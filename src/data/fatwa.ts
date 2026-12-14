// Fatwa data model, categories and loading.
//
// The fatwas themselves are in public/data/fatwas.json. That file is generated
// from the Excel template with:  node scripts/import-fatwas.mjs <file.csv>
// It is fetched only when someone opens a fatwa page, so it does not slow
// down the rest of the site.

import { useQuery } from '@tanstack/react-query'

export interface Fatwa {
  /** Fatwa number as written by the Jamiat, e.g. "0123". Used in the page URL. */
  number: string
  title: string
  category: string
  question: string
  answer: string
  mufti: string
  /** YYYY-MM-DD, or "" if unknown */
  dateIssued: string
  references: string
  language: string
}

export const FATWA_CATEGORIES = [
  'Aqeedah',
  'Taharah',
  'Salah',
  'Sawm',
  'Zakat',
  'Hajj & Umrah',
  'Nikah',
  'Talaq',
  'Business & Trade',
  'Inheritance',
  'Miscellaneous',
] as const

export const FATWA_DATA_URL = '/data/fatwas.json'

export function useFatwas() {
  return useQuery({
    queryKey: [FATWA_DATA_URL],
    async queryFn({ signal }): Promise<Fatwa[]> {
      const response = await fetch(FATWA_DATA_URL, { credentials: 'omit', signal })
      if (!response.ok) throw new Error('Could not load the fatawa')
      const fatwas = await response.json()
      if (!Array.isArray(fatwas)) throw new Error('Invalid fatawa data')
      return fatwas
    },
  })
}

// Arabic and Urdu keyboards type some letters differently (ك/ک, ي/ی, ة/ۃ...)
const LETTER_VARIANTS: Record<string, string> = {
  'ك': 'ک', 'ي': 'ی', 'ى': 'ی', 'ئ': 'ی', 'ة': 'ہ', 'ۃ': 'ہ', 'ه': 'ہ', 'ھ': 'ہ',
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ؤ': 'و',
}

/** Lowercases and strips accents/Arabic diacritics so searches match loosely. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ًͯ-ٰٟ]/g, '')
    .replace(/[كيىئةۃهھأإآٱؤ]/g, (ch) => LETTER_VARIANTS[ch] ?? ch)
}

/**
 * Every word typed must appear somewhere in the fatwa.
 * Results with the words in the title come first, then newest first.
 */
export function searchFatwas(fatwas: Fatwa[], query: string, category: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean)

  const scored = fatwas
    .filter((f) => category === 'All' || f.category === category)
    .map((f) => {
      const title = normalize(f.title)
      const body = normalize(
        [f.number, f.question, f.answer, f.references, f.mufti, f.category].join(' ')
      )
      let score = 0
      for (const word of words) {
        if (title.includes(word)) score += 3
        else if (body.includes(word)) score += 1
        else return null
      }
      return { fatwa: f, score }
    })
    .filter((x): x is { fatwa: Fatwa; score: number } => x !== null)

  scored.sort(
    (a, b) =>
      b.score - a.score || b.fatwa.dateIssued.localeCompare(a.fatwa.dateIssued)
  )
  return scored.map((x) => x.fatwa)
}
