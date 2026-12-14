// Project types, options and the sample projects.
//
// Real projects are created by the Jamiat team in the admin area (/admin)
// and stored in the database. The SAMPLE_PROJECTS below are shown only
// while the database is not connected yet (no VITE_SUPABASE_URL set).

export type ProjectType = 'Land Purchase' | 'New Construction' | 'Extension'
export type ProjectStatus = 'Planning' | 'In Progress' | 'Completed'

export const PROJECT_TYPES: ProjectType[] = ['Land Purchase', 'New Construction', 'Extension']
export const PROJECT_STATUSES: ProjectStatus[] = ['Planning', 'In Progress', 'Completed']

export interface Project {
  id: string
  title: string
  type: ProjectType
  location: string
  description: string
  coverPhotoUrl: string | null
  /** Total needed in rupees. null = show work progress instead of money. */
  targetAmount: number | null
  status: ProjectStatus
  isPublished: boolean
  /** From the latest update that gave an amount */
  raisedAmount: number | null
  /** From the latest update that gave a progress % */
  progressPercent: number | null
  lastUpdateDate: string | null // YYYY-MM-DD
  lastUpdateHeadline: string | null
  createdAt: string
}

export interface ProjectUpdate {
  id: string
  projectId: string
  date: string // YYYY-MM-DD
  headline: string
  details: string
  /** Total raised so far, as of this update */
  raisedAmount: number | null
  progressPercent: number | null
  photoUrls: string[]
}

export interface ProjectWithUpdates extends Project {
  /** Newest first */
  updates: ProjectUpdate[]
}

/** Funding % if there is a target, otherwise work progress %, otherwise null. */
export function projectPercent(p: Pick<Project, 'targetAmount' | 'raisedAmount' | 'progressPercent'>) {
  if (p.targetAmount && p.targetAmount > 0) {
    return Math.min(100, Math.round(((p.raisedAmount ?? 0) / p.targetAmount) * 100))
  }
  return p.progressPercent
}

// ─── Sample data (only while the database is not connected) ───────────────

const sampleUpdates: ProjectUpdate[] = [
  {
    id: 'sample-u4',
    projectId: 'sample-construction',
    date: '2026-12-05',
    headline: 'Roof slab completed (sample)',
    details: 'Sample update text. Real updates are posted by the Jamiat team from the admin area.',
    raisedAmount: 2600000,
    progressPercent: 70,
    photoUrls: [],
  },
  {
    id: 'sample-u3',
    projectId: 'sample-construction',
    date: '2026-11-12',
    headline: 'First floor columns done (sample)',
    details: 'Sample update text.',
    raisedAmount: 2240000,
    progressPercent: 55,
    photoUrls: [],
  },
  {
    id: 'sample-u1',
    projectId: 'sample-construction',
    date: '2026-08-15',
    headline: 'Construction started (sample)',
    details: 'Sample update text.',
    raisedAmount: 650000,
    progressPercent: 5,
    photoUrls: [],
  },
]

export const SAMPLE_PROJECTS: ProjectWithUpdates[] = [
  {
    id: 'sample-construction',
    title: 'Masjid Construction (Sample)',
    type: 'New Construction',
    location: 'Secunderabad',
    description:
      'Construction of the ground floor and wudu area. This is sample text, to be replaced with the real project details.',
    coverPhotoUrl: null,
    targetAmount: 3500000,
    status: 'In Progress',
    isPublished: true,
    raisedAmount: 2600000,
    progressPercent: 70,
    lastUpdateDate: '2026-12-05',
    lastUpdateHeadline: 'Roof slab completed (sample)',
    createdAt: '2026-08-15T00:00:00Z',
    updates: sampleUpdates,
  },
  {
    id: 'sample-land-purchase',
    title: 'Land for New Masjid (Sample)',
    type: 'Land Purchase',
    location: 'Hyderabad',
    description:
      'Purchase of land for a new masjid to serve the growing community in the area. This is sample text, to be replaced with the real project details.',
    coverPhotoUrl: null,
    targetAmount: 5000000,
    status: 'In Progress',
    isPublished: true,
    raisedAmount: 1850000,
    progressPercent: null,
    lastUpdateDate: '2026-12-01',
    lastUpdateHeadline: 'Advance paid to seller (sample)',
    createdAt: '2026-09-01T00:00:00Z',
    updates: [
      {
        id: 'sample-u5',
        projectId: 'sample-land-purchase',
        date: '2026-12-01',
        headline: 'Advance paid to seller (sample)',
        details: 'Sample update text.',
        raisedAmount: 1850000,
        progressPercent: null,
        photoUrls: [],
      },
    ],
  },
  {
    id: 'sample-extension',
    title: 'Masjid Extension (Sample)',
    type: 'Extension',
    location: 'Langer House, Hyderabad',
    description:
      'Adding a first floor to accommodate more musallis for Jumu’ah and Eid. This is sample text, to be replaced with the real project details.',
    coverPhotoUrl: null,
    targetAmount: null,
    status: 'Planning',
    isPublished: true,
    raisedAmount: null,
    progressPercent: 10,
    lastUpdateDate: '2026-11-05',
    lastUpdateHeadline: 'Drawings approved (sample)',
    createdAt: '2026-10-01T00:00:00Z',
    updates: [
      {
        id: 'sample-u6',
        projectId: 'sample-extension',
        date: '2026-11-05',
        headline: 'Drawings approved (sample)',
        details: 'Sample update text.',
        raisedAmount: null,
        progressPercent: 10,
        photoUrls: [],
      },
    ],
  },
]
