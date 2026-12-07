// Reads and writes projects and their progress updates.
// Public pages use the useProjects / useProject hooks; the admin pages
// use the same hooks plus the save/delete functions.

import { useQuery } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { resizeImage } from '@/lib/image'
import {
  dbDelete,
  dbInsert,
  dbSelect,
  dbUpdate,
  isSupabaseConfigured,
  uploadPublicFile,
} from '@/lib/supabase'
import {
  SAMPLE_PROJECTS,
  type Project,
  type ProjectStatus,
  type ProjectType,
  type ProjectUpdate,
  type ProjectWithUpdates,
} from '@/data/projects'

// ─── Database rows ⇄ app objects ──────────────────────────────────────────

interface ProjectRow {
  id: string
  title: string
  type: ProjectType
  location: string
  description: string
  cover_photo_url: string | null
  target_amount: number | null
  status: ProjectStatus
  is_published: boolean
  raised_amount: number | null
  progress_percent: number | null
  last_update_date: string | null
  last_update_headline: string | null
  created_at: string
  project_updates?: UpdateRow[]
}

interface UpdateRow {
  id: string
  project_id: string
  update_date: string
  headline: string
  details: string
  raised_amount: number | null
  progress_percent: number | null
  photo_urls: string[] | null
  created_at: string
}

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    location: row.location,
    description: row.description,
    coverPhotoUrl: row.cover_photo_url,
    targetAmount: row.target_amount,
    status: row.status,
    isPublished: row.is_published,
    raisedAmount: row.raised_amount,
    progressPercent: row.progress_percent,
    lastUpdateDate: row.last_update_date,
    lastUpdateHeadline: row.last_update_headline,
    createdAt: row.created_at,
  }
}

function toUpdate(row: UpdateRow): ProjectUpdate {
  return {
    id: row.id,
    projectId: row.project_id,
    date: row.update_date,
    headline: row.headline,
    details: row.details,
    raisedAmount: row.raised_amount,
    progressPercent: row.progress_percent,
    photoUrls: row.photo_urls ?? [],
  }
}

function newestFirst(a: UpdateRow, b: UpdateRow) {
  return b.update_date.localeCompare(a.update_date) || b.created_at.localeCompare(a.created_at)
}

// ─── Reading ──────────────────────────────────────────────────────────────

export const projectKeys = {
  all: ['projects'] as const,
  list: (includeHidden: boolean) => ['projects', 'list', includeHidden] as const,
  one: (id: string) => ['projects', 'one', id] as const,
}

/** Newest projects first. Admins see hidden projects too (row-level security decides). */
async function fetchProjects(includeHidden: boolean): Promise<Project[]> {
  if (!isSupabaseConfigured) return SAMPLE_PROJECTS
  const filter = includeHidden ? '' : '&is_published=eq.true'
  const rows = await dbSelect<ProjectRow[]>(`projects?select=*${filter}&order=created_at.desc`)
  return rows.map(toProject)
}

async function fetchProject(id: string): Promise<ProjectWithUpdates | null> {
  if (!isSupabaseConfigured) return SAMPLE_PROJECTS.find((p) => p.id === id) ?? null
  // Ids are UUIDs; anything else (an old or mistyped link) simply isn't found
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const rows = await dbSelect<ProjectRow[]>(
    `projects?id=eq.${id}&select=*,project_updates(*)`
  )
  const row = rows[0]
  if (!row) return null
  return {
    ...toProject(row),
    updates: (row.project_updates ?? []).sort(newestFirst).map(toUpdate),
  }
}

export function useProjects({ includeHidden = false } = {}) {
  return useQuery({
    queryKey: projectKeys.list(includeHidden),
    queryFn: () => fetchProjects(includeHidden),
  })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: projectKeys.one(id ?? ''),
    queryFn: () => fetchProject(id!),
    enabled: !!id,
  })
}

function refreshProjects() {
  return queryClient.invalidateQueries({ queryKey: projectKeys.all })
}

// ─── Writing (admins only; the database refuses everyone else) ────────────

export interface ProjectInput {
  title: string
  type: ProjectType
  location: string
  description: string
  coverPhotoUrl: string | null
  targetAmount: number | null
  status: ProjectStatus
  isPublished: boolean
}

function projectRow(input: Partial<ProjectInput>) {
  const row: Record<string, unknown> = {}
  if (input.title !== undefined) row.title = input.title.trim()
  if (input.type !== undefined) row.type = input.type
  if (input.location !== undefined) row.location = input.location.trim()
  if (input.description !== undefined) row.description = input.description.trim()
  if (input.coverPhotoUrl !== undefined) row.cover_photo_url = input.coverPhotoUrl
  if (input.targetAmount !== undefined) row.target_amount = input.targetAmount
  if (input.status !== undefined) row.status = input.status
  if (input.isPublished !== undefined) row.is_published = input.isPublished
  return row
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const row = await dbInsert<ProjectRow>('projects', projectRow(input))
  await refreshProjects()
  return toProject(row)
}

export async function updateProject(id: string, changes: Partial<ProjectInput>): Promise<Project> {
  const row = await dbUpdate<ProjectRow>('projects', id, {
    ...projectRow(changes),
    updated_at: new Date().toISOString(),
  })
  await refreshProjects()
  return toProject(row)
}

export async function deleteProject(id: string) {
  await dbDelete('projects', id)
  await refreshProjects()
}

export interface UpdateInput {
  date: string
  headline: string
  details: string
  raisedAmount: number | null
  progressPercent: number | null
  photoUrls: string[]
}

function updateRow(input: UpdateInput) {
  return {
    update_date: input.date,
    headline: input.headline.trim(),
    details: input.details.trim(),
    raised_amount: input.raisedAmount,
    progress_percent: input.progressPercent,
    photo_urls: input.photoUrls,
  }
}

/** The project's raised amount, progress and "last update" follow automatically (database trigger). */
export async function createUpdate(projectId: string, input: UpdateInput) {
  const row = await dbInsert<UpdateRow>('project_updates', {
    project_id: projectId,
    ...updateRow(input),
  })
  await refreshProjects()
  return toUpdate(row)
}

export async function editUpdate(id: string, input: UpdateInput) {
  const row = await dbUpdate<UpdateRow>('project_updates', id, updateRow(input))
  await refreshProjects()
  return toUpdate(row)
}

export async function deleteUpdate(id: string) {
  await dbDelete('project_updates', id)
  await refreshProjects()
}

/** Resizes and uploads a photo, returning its public URL. */
export async function uploadProjectPhoto(projectId: string | 'new', file: File) {
  const blob = await resizeImage(file)
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  return uploadPublicFile('project-photos', `${projectId}/${name}`, blob)
}
