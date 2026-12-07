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
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import AdminLayout from '@/components/Admin/AdminLayout'
import ConfirmDelete from '@/components/Admin/ConfirmDelete'
import { PhotosInput } from '@/components/Admin/PhotoUpload'
import { amountText, parseAmount, todayIso } from '@/lib/admin-auth'
import { formatDate, formatINR } from '@/lib/format'
import {
  createUpdate,
  deleteUpdate,
  editUpdate,
  updateProject,
  useProject,
} from '@/lib/projects-api'
import { PROJECT_STATUSES, type ProjectStatus } from '@/data/projects'

interface FormState {
  date: string
  headline: string
  details: string
  raised: string
  hasProgress: boolean
  progress: number
  photoUrls: string[]
  status: ProjectStatus
}

export default function AdminUpdateFormPage() {
  const params = useParams<{ id: string; updateId?: string }>()
  const { id: projectId, updateId } = params
  const [, navigate] = useLocation()
  const { toast } = useToast()
  const { data: project, isLoading } = useProject(projectId)
  const [form, setForm] = useState<FormState | null>(null)
  // Which update the form was filled for, so switching between updates refills it
  const formKey = `${projectId}:${updateId ?? 'new'}`
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ date?: string; headline?: string }>({})
  const [saving, setSaving] = useState(false)

  const editing = project?.updates.find((u) => u.id === updateId)
  // "Previous" values = the newest update other than the one being edited
  const previous = project?.updates.find((u) => u.id !== updateId)

  // Fill the form once the project has loaded
  useEffect(() => {
    if (!project || loadedKey === formKey) return
    setErrors({})
    if (updateId && editing) {
      setForm({
        date: editing.date,
        headline: editing.headline,
        details: editing.details,
        raised: amountText(editing.raisedAmount),
        hasProgress: editing.progressPercent !== null,
        progress: editing.progressPercent ?? project.progressPercent ?? 0,
        photoUrls: editing.photoUrls,
        status: project.status,
      })
      setLoadedKey(formKey)
    } else if (!updateId) {
      setForm({
        date: todayIso(),
        headline: '',
        details: '',
        raised: amountText(project.raisedAmount),
        hasProgress: true,
        progress: project.progressPercent ?? 0,
        photoUrls: [],
        status: project.status === 'Planning' ? 'In Progress' : project.status,
      })
      setLoadedKey(formKey)
    }
  }, [project, editing, updateId, formKey, loadedKey])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!form || !project) return
    const next: typeof errors = {}
    if (!form.date) next.date = 'Date is required'
    if (!form.headline.trim()) next.headline = 'Headline is required'
    setErrors(next)
    if (Object.keys(next).length) return

    const input = {
      date: form.date,
      headline: form.headline,
      details: form.details,
      raisedAmount: parseAmount(form.raised),
      progressPercent: form.hasProgress ? form.progress : null,
      photoUrls: form.photoUrls,
    }
    setSaving(true)
    try {
      if (updateId) await editUpdate(updateId, input)
      else await createUpdate(project.id, input)
      if (form.status !== project.status) {
        await updateProject(project.id, { status: form.status })
      }
      toast({ title: updateId ? 'Update saved' : 'Update published' })
      navigate('/admin/projects')
    } catch (err) {
      toast({
        title: 'Could not save the update',
        description: err instanceof Error ? err.message : undefined,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    try {
      await deleteUpdate(id)
      toast({ title: 'Update deleted' })
      if (id === updateId) navigate(`/admin/projects/${projectId}/updates/new`)
    } catch (err) {
      toast({
        title: 'Could not delete the update',
        description: err instanceof Error ? err.message : undefined,
        variant: 'destructive',
      })
    }
  }

  const pageTitle = updateId ? 'Edit update' : 'Post a progress update'

  const formReady = !!form && loadedKey === formKey
  if (isLoading || (project && !formReady && (!updateId || editing))) {
    return (
      <AdminLayout title={pageTitle}>
        <div className='flex justify-center py-24'>
          <Loader2 className='h-8 w-8 animate-spin text-primary' />
        </div>
      </AdminLayout>
    )
  }
  if (!project || !form || !formReady) {
    return (
      <AdminLayout title={pageTitle}>
        <p className='text-muted-foreground'>
          {project ? 'Update not found.' : 'Project not found.'}{' '}
          <Link href='/admin/projects' className='text-primary underline'>Back to projects</Link>
        </p>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout title={pageTitle}>
      <div className='space-y-6 max-w-6xl'>
        <div>
          <p className='text-sm text-muted-foreground'>
            <Link href='/admin/projects' className='text-primary hover:underline'>Projects</Link> /{' '}
            {project.title} / {updateId ? 'Edit update' : 'Post update'}
          </p>
          <h1 className='text-2xl md:text-3xl font-bold mt-1'>{pageTitle}</h1>
          <p className='text-sm text-muted-foreground mt-1'>
            {project.title}
            {project.location && ` · ${project.location}`}
          </p>
        </div>

        <div className='flex flex-wrap gap-6 items-start'>
          <Card className='flex-[2_1_420px] min-w-0'>
            <CardContent className='p-6 md:p-7'>
              <form onSubmit={submit} className='space-y-5' noValidate>
                <div className='grid sm:grid-cols-2 gap-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='date'>Date *</Label>
                    <Input id='date' type='date' value={form.date} max={todayIso()} onChange={(e) => set('date', e.target.value)} className='h-11' />
                    {errors.date && <p className='text-sm text-red-600'>{errors.date}</p>}
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='status'>Project status</Label>
                    <Select value={form.status} onValueChange={(v) => set('status', v as ProjectStatus)}>
                      <SelectTrigger id='status' className='h-11'><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PROJECT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='headline'>Headline *</Label>
                  <Input id='headline' dir='auto' value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder='e.g. Roof slab completed' className='h-11' />
                  <p className='text-xs text-muted-foreground'>One short line. This is the title of the update on the website.</p>
                  {errors.headline && <p className='text-sm text-red-600'>{errors.headline}</p>}
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='details'>Details</Label>
                  <Textarea id='details' dir='auto' rows={4} value={form.details} onChange={(e) => set('details', e.target.value)} />
                </div>

                <div className='grid sm:grid-cols-2 gap-5'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='raised'>Total raised so far (₹)</Label>
                    <Input
                      id='raised'
                      inputMode='numeric'
                      value={form.raised}
                      onChange={(e) => set('raised', amountText(parseAmount(e.target.value)))}
                      placeholder='e.g. 26,00,000'
                      className='h-11'
                    />
                    <p className='text-xs text-muted-foreground'>
                      {previous?.raisedAmount != null && `Last update: ${formatINR(previous.raisedAmount)}`}
                      {previous?.raisedAmount != null && project.targetAmount ? ' · ' : ''}
                      {project.targetAmount ? `Target ${formatINR(project.targetAmount)}` : ''}
                    </p>
                  </div>
                  <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                      <Label htmlFor='progress'>
                        Work progress{form.hasProgress && <span className='text-primary'>: {form.progress}%</span>}
                      </Label>
                      <label className='flex items-center gap-2 text-xs text-muted-foreground cursor-pointer'>
                        <Switch checked={form.hasProgress} onCheckedChange={(v) => set('hasProgress', v)} aria-label='Include work progress' />
                        Include
                      </label>
                    </div>
                    <Slider
                      id='progress'
                      min={0}
                      max={100}
                      step={5}
                      value={[form.progress]}
                      onValueChange={([v]) => set('progress', v)}
                      disabled={!form.hasProgress}
                      className='py-3'
                    />
                    <p className='text-xs text-muted-foreground'>
                      {previous?.progressPercent != null ? `Last update: ${previous.progressPercent}%` : ' '}
                    </p>
                  </div>
                </div>

                <div className='space-y-1.5'>
                  <Label>Photos</Label>
                  <PhotosInput projectId={project.id} value={form.photoUrls} onChange={(urls) => set('photoUrls', urls)} />
                </div>

                <div className='flex flex-wrap justify-end gap-3 border-t pt-5'>
                  <Button type='button' variant='outline' className='rounded-full h-11 px-5' asChild>
                    <Link href='/admin/projects'>Cancel</Link>
                  </Button>
                  <Button type='submit' className='rounded-full h-11 px-6' disabled={saving}>
                    {saving && <Loader2 className='h-4 w-4 mr-2 animate-spin' />}
                    {updateId ? 'Save update' : 'Publish update'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <aside className='flex-[1_1_280px] min-w-0'>
            <Card>
              <CardContent className='p-5 space-y-4'>
                <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                  Earlier updates
                </p>
                {project.updates.length === 0 ? (
                  <p className='text-sm text-muted-foreground'>This will be the first update.</p>
                ) : (
                  <ol className='space-y-4 border-l-2 border-green-200 pl-4'>
                    {project.updates.map((u) => (
                      <li key={u.id} className={u.id === updateId ? 'opacity-60' : ''}>
                        <p className='text-xs text-muted-foreground'>
                          {formatDate(u.date)}
                          {u.progressPercent !== null && ` · ${u.progressPercent}%`}
                        </p>
                        <p dir='auto' className='text-sm font-semibold'>{u.headline}</p>
                        <div className='flex gap-3 text-xs mt-0.5'>
                          {u.id === updateId ? (
                            <span className='text-muted-foreground'>Editing</span>
                          ) : (
                            <Link href={`/admin/projects/${project.id}/updates/${u.id}/edit`} className='text-primary hover:underline'>
                              Edit
                            </Link>
                          )}
                          <ConfirmDelete
                            title='Delete this update?'
                            description={`"${u.headline}" will be removed from the website. This cannot be undone.`}
                            onConfirm={() => remove(u.id)}
                          >
                            <button type='button' className='text-red-600 hover:underline inline-flex items-center gap-1'>
                              <Trash2 className='h-3 w-3' /> Delete
                            </button>
                          </ConfirmDelete>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
                <p className='text-sm text-muted-foreground leading-relaxed'>
                  Each update you publish is added to the top of the project's timeline on the website.
                </p>
                <Button variant='link' className='px-0 h-auto' asChild>
                  <a href={`/projects/${project.id}`} target='_blank' rel='noopener noreferrer'>
                    View project page
                  </a>
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </AdminLayout>
  )
}
