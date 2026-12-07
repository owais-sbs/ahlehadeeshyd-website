// Current projects shown on /projects.
// ⚠️ SAMPLE DATA: replace with the real projects from the Jamiat.
// Images: put files in src/assets/projects/ and import them here, or use a /public path.

export type ProjectType = 'Land Purchase' | 'New Construction' | 'Extension'
export type ProjectStatus = 'Planning' | 'In Progress' | 'Completed'

export interface Project {
  id: string
  title: string
  type: ProjectType
  location: string
  status: ProjectStatus
  description: string
  /** Total amount needed, in rupees. Leave out to hide the progress bar. */
  targetAmount?: number
  /** Amount collected so far, in rupees. */
  raisedAmount?: number
  /** Construction / work progress in %, used when there is no target amount. */
  progressPercent?: number
  image?: string
  lastUpdated: string // YYYY-MM-DD
}

export const PROJECT_TYPES: ProjectType[] = [
  'Land Purchase',
  'New Construction',
  'Extension',
]

export const projects: Project[] = [
  {
    id: 'sample-land-purchase',
    title: 'Land for New Masjid (Sample)',
    type: 'Land Purchase',
    location: 'Hyderabad',
    status: 'In Progress',
    description:
      'Purchase of land for a new masjid to serve the growing community in the area. This is sample text, to be replaced with the real project details.',
    targetAmount: 5000000,
    raisedAmount: 1850000,
    lastUpdated: '2026-12-01',
  },
  {
    id: 'sample-construction',
    title: 'Masjid Construction (Sample)',
    type: 'New Construction',
    location: 'Secunderabad',
    status: 'In Progress',
    description:
      'Construction of the ground floor and wudu area. Foundation work is complete. This is sample text, to be replaced with the real project details.',
    targetAmount: 3500000,
    raisedAmount: 2600000,
    lastUpdated: '2026-11-20',
  },
  {
    id: 'sample-extension',
    title: 'Masjid Extension (Sample)',
    type: 'Extension',
    location: 'Langer House, Hyderabad',
    status: 'Planning',
    description:
      'Adding a first floor to accommodate more musallis for Jumu’ah and Eid. This is sample text, to be replaced with the real project details.',
    progressPercent: 10,
    lastUpdated: '2026-11-05',
  },
]
