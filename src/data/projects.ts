export type ProjectType = 'Land Purchase' | 'New Construction' | 'Extension'
export type ProjectStatus = 'Planning' | 'In Progress' | 'Completed'

export const PROJECT_TYPES: ProjectType[] = ['Land Purchase', 'New Construction', 'Extension']

export interface Project {
  id: string
  title: string
  mosqueName: string | null
  type: ProjectType
  location: string
  description: string
  coverPhotoUrl: string | null
  targetAmount: number | null
  status: ProjectStatus
  raisedAmount: number | null
  progressPercent: number | null
  lastUpdateDate: string | null
  lastUpdateHeadline: string | null
}

export interface ProjectUpdate {
  id: string
  date: string
  headline: string
  details: string
  raisedAmount: number | null
  progressPercent: number | null
  photoUrls: string[]
}

export interface ProjectWithUpdates extends Project {
  updates: ProjectUpdate[]
}

/** Funding percentage when the published project reports a target and amount. */
export function fundingPercent(targetAmount: number, raisedAmount: number) {
  return Math.round((raisedAmount / targetAmount) * 100)
}
