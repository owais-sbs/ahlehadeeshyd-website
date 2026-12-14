import { useQuery } from '@tanstack/react-query'
import type { Project, ProjectUpdate, ProjectWithUpdates } from '@/data/projects'

interface ProjectRow {
  id: string
  title: string
  mosque_name?: string | null
  type: Project['type']
  location: string
  description: string
  cover_photo_url: string | null
  target_amount: number | null
  status: Project['status']
  raised_amount: number | null
  progress_percent: number | null
  last_update_date: string | null
  last_update_headline: string | null
}

interface UpdateRow {
  id: string
  update_date: string
  headline: string
  details: string
  raised_amount: number | null
  progress_percent: number | null
  photo_urls: string[] | null
}

const projectsPath = '/api/public/projects'
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

function photoUrl(value: string | null) {
  if (value?.startsWith('/public/photos/')) return `/api${value}`
  if (value?.startsWith('/api/public/photos/')) return value
  if (value?.startsWith('https://')) return value
  return null
}

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    mosqueName: row.mosque_name?.trim() || null,
    type: row.type,
    location: row.location,
    description: row.description,
    coverPhotoUrl: photoUrl(row.cover_photo_url),
    targetAmount: row.target_amount,
    status: row.status,
    raisedAmount: row.raised_amount,
    progressPercent: row.progress_percent,
    lastUpdateDate: row.last_update_date,
    lastUpdateHeadline: row.last_update_headline,
  }
}

function toUpdate(row: UpdateRow): ProjectUpdate {
  return {
    id: row.id,
    date: row.update_date,
    headline: row.headline,
    details: row.details,
    raisedAmount: row.raised_amount,
    progressPercent: row.progress_percent,
    photoUrls: (row.photo_urls ?? []).map(photoUrl).filter((url) => url !== null),
  }
}

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    async queryFn({ signal }): Promise<Project[]> {
      const response = await fetch(projectsPath, { credentials: 'omit', signal })
      if (!response.ok) throw new Error('Could not load published projects')
      const rows: ProjectRow[] = await response.json()
      return rows.map(toProject)
    },
  })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: ['projects', id],
    async queryFn({ signal }): Promise<ProjectWithUpdates | null> {
      if (!id || !uuid.test(id)) return null
      const response = await fetch(`${projectsPath}/${id}`, { credentials: 'omit', signal })
      if (response.status === 404) return null
      if (!response.ok) throw new Error('Could not load the project')
      const row: ProjectRow & { updates: UpdateRow[] } = await response.json()
      return { ...toProject(row), updates: row.updates.map(toUpdate) }
    },
  })
}
