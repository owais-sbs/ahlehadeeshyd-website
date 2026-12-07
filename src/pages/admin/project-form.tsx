import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'wouter'
import { Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import AdminLayout from '@/components/Admin/AdminLayout'
import ConfirmDelete from '@/components/Admin/ConfirmDelete'
import { CoverPhotoInput } from '@/components/Admin/PhotoUpload'
import {
  PhotoPlaceholder,
  ProjectProgress,
  StatusBadge,
  TypeBadge,
} from '@/components/Projects/ProjectBits'
import { amountText, parseAmount } from '@/lib/admin-auth'
import {
  createProject,
  deleteProject,
  updateProject,
  useProject,
  type ProjectInput,
} from '@/lib/projects-api'
import {
  PROJECT_STATUSES,
  PROJECT_TYPES,
  type ProjectStatus,
  type ProjectType,
} from '@/data/projects'

interface FormState {
  title: string
  type: ProjectType
  location: string
  description: string
  target: string
  status: ProjectStatus
  coverPhotoUrl: string | null
  isPublished: boolean
}

const EMPTY: FormState = {
  title: '',
  type: 'New Construction',
  location: '',
  description: '',
  target: '',
  status: 'Planning',
  coverPhotoUrl: null,
  isPublished: true,
}

export default function AdminProjectFormPage() {
  const params = useParams<{ id?: string }>()
  const editingId = params.id
  const [, navigate] = useLocation()
  const { toast } = useToast()
  const existing = useProject(editingId)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [saving, setSaving] = useState(false)

  // Fill the form once when editing
  useEffect(() => {
    const p = existing.data
    if (p && loadedId !== p.id) {
      setForm({
        title: p.title,
        type: p.type,
        location: p.location,
        description: p.description,
        target: amountText(p.targetAmount),
        status: p.status,
        coverPhotoUrl: p.coverPhotoUrl,
        isPublished: p.isPublished,
      })
      setLoadedId(p.id)
    }
  }, [existing.data, loadedId])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!form.title.trim()) next.title = 'Title is required'
    if (!form.location.trim()) next.location = 'Location is required'
    if (!form.description.trim()) next.description = 'Description is required'
    setErrors(next)
    if (Object.keys(next).length) return

    const input: ProjectInput = {
      title: form.title,
      type: form.type,
      location: form.location,
      description: form.description,
      coverPhotoUrl: form.coverPhotoUrl,
      targetAmount: parseAmount(form.target),
      status: form.status,
      isPublished: form.isPublished,
    }
    setSaving(true)
    try {
      if (editingId) await updateProject(editingId, input)
      else await createProject(input)
      toast({ title: editingId ? 'Project saved' : 'Project created' })
      navigate('/admin/projects')
    } catch (err) {
      toast({
        title: 'Could not save the project',
        description: err instanceof Error ? err.message : undefined,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!editingId) return
    try {
      await deleteProject(editingId)
      toast({ title: 'Project deleted' })
      navigate('/admin/projects')
    } catch (err) {
      toast({
        title: 'Could not delete the project',
        description: err instanceof Error ? err.message : undefined,
        variant: 'destructive',
      })
    }
  }

  const pageTitle = editingId ? 'Edit Project' : 'New Project'
  const target = parseAmount(form.target)
  const preview = existing.data

  if (editingId && existing.isLoading) {
    return (
      <AdminLayout title={pageTitle}>
        <div className='flex justify-center py-24'>
          <Loader2 className='h-8 w-8 animate-spin text-primary' />
        </div>
      </AdminLayout>
    )
  }
  if (editingId && !existing.data) {
    return (
      <AdminLayout title={pageTitle}>
        <p className='text-muted-foreground'>
          Project not found. <Link href='/admin/projects' className='text-primary underline'>Back to projects</Link>
        </p>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout title={pageTitle}>
      <div className='space-y-6 max-w-6xl'>
        <div>
          <p className='text-sm text-muted-foreground'>
            <Link href='/admin/projects' className='text-primary hover:underline'>Projects</Link> / {pageTitle}
          </p>
          <h1 className='text-2xl md:text-3xl font-bold mt-1'>{pageTitle}</h1>
          <p className='text-sm text-muted-foreground mt-1'>
            {editingId
              ? 'Change the project details. Progress is changed with "Post update".'
              : 'Fill in the basics once. Progress is added later with "Post update".'}
          </p>
        </div>

        <div className='flex flex-wrap gap-6 items-start'>
          <Card className='flex-[2_1_420px] min-w-0'>
            <CardContent className='p-6 md:p-7'>
              <form onSubmit={submit} className='space-y-5' noValidate>
                <div className='space-y-1.5'>
                  <Label htmlFor='title'>Project title *</Label>
                  <Input id='title' dir='auto' value={form.title} onChange={(e) => set('title', e.target.value)} className='h-11' />
                  {errors.title && <p className='text-sm text-red-600'>{errors.title}</p>}
                </div>

                <div className='grid sm:grid-cols-2 gap-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='type'>Type *</Label>
                    <Select value={form.type} onValueChange={(v) => set('type', v as ProjectType)}>
                      <SelectTrigger id='type' className='h-11'><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROJECT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='location'>Location *</Label>
                    <Input id='location' dir='auto' value={form.location} onChange={(e) => set('location', e.target.value)} className='h-11' />
                    {errors.location && <p className='text-sm text-red-600'>{errors.location}</p>}
                  </div>
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='description'>Description *</Label>
                  <Textarea id='description' dir='auto' rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
                  {errors.description && <p className='text-sm text-red-600'>{errors.description}</p>}
                </div>

                <div className='grid sm:grid-cols-2 gap-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='target'>Target amount (₹)</Label>
                    <Input
                      id='target'
                      inputMode='numeric'
                      value={form.target}
                      onChange={(e) => set('target', amountText(parseAmount(e.target.value)))}
                      placeholder='e.g. 35,00,000'
                      className='h-11'
                    />
                    <p className='text-xs text-muted-foreground'>Leave empty to show work progress % instead of money.</p>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='status'>Status *</Label>
                    <Select value={form.status} onValueChange={(v) => set('status', v as ProjectStatus)}>
                      <SelectTrigger id='status' className='h-11'><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROJECT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className='space-y-1.5'>
                  <Label>Cover photo</Label>
                  <CoverPhotoInput
                    projectId={editingId ?? 'new'}
                    value={form.coverPhotoUrl}
                    onChange={(url) => set('coverPhotoUrl', url)}
                  />
                </div>

                <label className='flex items-center gap-3 text-sm cursor-pointer'>
                  <Switch checked={form.isPublished} onCheckedChange={(v) => set('isPublished', v)} />
                  Show this project on the website
                </label>

                <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-5'>
                  <div>
                    {editingId && (
                      <ConfirmDelete
                        title='Delete this project?'
                        description='The project and all its updates will be removed from the website. This cannot be undone.'
                        onConfirm={remove}
                      >
                        <Button type='button' variant='ghost' className='text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full'>
                          <Trash2 className='h-4 w-4 mr-2' /> Delete project
                        </Button>
                      </ConfirmDelete>
                    )}
                  </div>
                  <div className='flex gap-3'>
                    <Button type='button' variant='outline' className='rounded-full h-11 px-5' asChild>
                      <Link href='/admin/projects'>Cancel</Link>
                    </Button>
                    <Button type='submit' className='rounded-full h-11 px-6' disabled={saving}>
                      {saving && <Loader2 className='h-4 w-4 mr-2 animate-spin' />}
                      Save project
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>

          <aside className='flex-[1_1_280px] min-w-0 space-y-3'>
            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>Preview on website</p>
            <Card className='overflow-hidden'>
              {form.coverPhotoUrl ? (
                <img src={form.coverPhotoUrl} alt='' className='h-40 w-full object-cover' />
              ) : (
                <PhotoPlaceholder className='h-40 w-full' label='Cover photo' />
              )}
              <CardContent className='p-5 space-y-3'>
                <div className='flex flex-wrap gap-1.5'>
                  <TypeBadge type={form.type} />
                  <StatusBadge status={form.status} />
                </div>
                <p dir='auto' className='font-bold text-lg text-primary'>{form.title || 'Project title'}</p>
                <p dir='auto' className='text-sm text-muted-foreground'>{form.location || 'Location'}</p>
                <ProjectProgress
                  project={{
                    targetAmount: target,
                    raisedAmount: preview?.raisedAmount ?? 0,
                    progressPercent: preview?.progressPercent ?? 0,
                  }}
                />
              </CardContent>
            </Card>
            <p className='text-sm text-muted-foreground'>
              {editingId
                ? 'Amount raised and progress come from the latest update.'
                : 'Amount raised and progress start at zero. They change each time you post an update.'}
            </p>
          </aside>
        </div>
      </div>
    </AdminLayout>
  )
}
