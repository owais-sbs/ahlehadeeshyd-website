import { useMemo, useState } from 'react'
import { Link } from 'wouter'
import { EyeOff, Loader2, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import AdminLayout from '@/components/Admin/AdminLayout'
import { ProjectProgress, StatusBadge } from '@/components/Projects/ProjectBits'
import { formatDate } from '@/lib/format'
import { useProjects } from '@/lib/projects-api'
import { PROJECT_STATUSES, type ProjectStatus } from '@/data/projects'

export default function AdminProjectsPage() {
  const { data: projects, isLoading, isError } = useProjects({ includeHidden: true })
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<ProjectStatus | 'All'>('All')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (projects ?? []).filter(
      (p) =>
        (status === 'All' || p.status === status) &&
        (!q || `${p.title} ${p.location} ${p.type}`.toLowerCase().includes(q))
    )
  }, [projects, query, status])

  const count = (s: ProjectStatus) => (projects ?? []).filter((p) => p.status === s).length
  const lastUpdate = (projects ?? [])
    .map((p) => p.lastUpdateDate)
    .filter((d): d is string => !!d)
    .sort()
    .at(-1)

  return (
    <AdminLayout title='Projects'>
      <div className='space-y-6 max-w-6xl'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div>
            <h1 className='text-2xl md:text-3xl font-bold'>Projects</h1>
            <p className='text-sm text-muted-foreground mt-1'>
              Create projects and post progress updates. Changes appear on the website straight away.
            </p>
          </div>
          <Button className='rounded-full h-11 px-5' asChild>
            <Link href='/admin/projects/new'>
              <Plus className='h-4 w-4 mr-2' /> New Project
            </Link>
          </Button>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          {[
            ['Active projects', count('In Progress')],
            ['In planning', count('Planning')],
            ['Last update posted', lastUpdate ? formatDate(lastUpdate) : 'None yet'],
          ].map(([label, value]) => (
            <Card key={label}>
              <CardContent className='p-5'>
                <p className='text-sm text-muted-foreground'>{label}</p>
                <p className='text-2xl font-bold mt-1'>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='flex flex-wrap gap-3 items-center'>
          <div className='relative flex-[1_1_280px]'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search projects'
              aria-label='Search projects'
              className='pl-9 h-11 bg-white'
            />
          </div>
          {(['All', ...PROJECT_STATUSES] as const).map((s) => (
            <Button
              key={s}
              variant={status === s ? 'default' : 'outline'}
              className='rounded-full h-11'
              onClick={() => setStatus(s)}
            >
              {s}
            </Button>
          ))}
        </div>

        <Card className='overflow-x-auto'>
          {isLoading ? (
            <div className='flex justify-center py-16'>
              <Loader2 className='h-8 w-8 animate-spin text-primary' />
            </div>
          ) : isError ? (
            <p className='text-center text-red-600 py-12'>Could not load projects. Please refresh.</p>
          ) : visible.length === 0 ? (
            <div className='text-center py-14 space-y-3'>
              <p className='text-muted-foreground'>
                {projects?.length ? 'No projects match.' : 'No projects yet.'}
              </p>
              {!projects?.length && (
                <Button className='rounded-full' asChild>
                  <Link href='/admin/projects/new'>Create the first project</Link>
                </Button>
              )}
            </div>
          ) : (
            <table className='w-full min-w-[820px] text-sm'>
              <thead>
                <tr className='bg-[#F4F7F5] text-left text-xs uppercase tracking-wide text-muted-foreground'>
                  <th className='px-5 py-3 font-semibold'>Project</th>
                  <th className='px-3 py-3 font-semibold'>Status</th>
                  <th className='px-3 py-3 font-semibold w-56'>Raised / Progress</th>
                  <th className='px-3 py-3 font-semibold'>Last update</th>
                  <th className='px-5 py-3 font-semibold text-right'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id} className='border-t'>
                    <td className='px-5 py-4'>
                      <p className='font-semibold flex items-center gap-2'>
                        {p.title}
                        {!p.isPublished && (
                          <span className='inline-flex items-center gap-1 text-xs font-normal text-muted-foreground' title='Hidden from the website'>
                            <EyeOff className='h-3.5 w-3.5' /> Hidden
                          </span>
                        )}
                      </p>
                      <p className='text-muted-foreground text-xs mt-0.5'>
                        {p.type}
                        {p.location && ` · ${p.location}`}
                      </p>
                    </td>
                    <td className='px-3 py-4'>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className='px-3 py-4'>
                      <ProjectProgress project={p} size='sm' />
                    </td>
                    <td className='px-3 py-4 text-muted-foreground'>
                      {p.lastUpdateDate ? (
                        <>
                          {formatDate(p.lastUpdateDate)}
                          <br />
                          <span className='text-xs line-clamp-1'>{p.lastUpdateHeadline}</span>
                        </>
                      ) : (
                        'No updates yet'
                      )}
                    </td>
                    <td className='px-5 py-4 text-right whitespace-nowrap'>
                      <Button size='sm' className='rounded-full' asChild>
                        <Link href={`/admin/projects/${p.id}/updates/new`}>Post update</Link>
                      </Button>
                      <Button size='sm' variant='outline' className='rounded-full ml-2' asChild>
                        <Link href={`/admin/projects/${p.id}/edit`}>Edit</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
