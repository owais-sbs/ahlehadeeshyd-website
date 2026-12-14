import { Link, useParams } from 'wouter'
import { ArrowLeft, CalendarDays, Loader2, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { PhotoPlaceholder, StatusBadge, TypeBadge } from '@/components/Projects/ProjectBits'
import { formatDate, formatINR } from '@/lib/format'
import { useSeo } from '@/lib/seo'
import { useProject } from '@/lib/projects-api'
import { projectPercent, type ProjectWithUpdates, type ProjectUpdate } from '@/data/projects'
import NotFound from '@/pages/not-found'

function FundingCard({ project }: { project: ProjectWithUpdates }) {
  const hasFunding = !!project.targetAmount
  const fundedPercent = projectPercent(project)
  const remaining = hasFunding
    ? Math.max(0, project.targetAmount! - (project.raisedAmount ?? 0))
    : 0

  return (
    <Card className='rounded-2xl'>
      <CardContent className='p-6 space-y-4'>
        {hasFunding && (
          <>
            <div>
              <p className='text-sm text-muted-foreground'>Funds raised</p>
              <p className='text-3xl font-bold text-primary'>
                {formatINR(project.raisedAmount ?? 0)}
              </p>
              <p className='text-sm text-muted-foreground'>
                of {formatINR(project.targetAmount!)} target
              </p>
            </div>
            <Progress value={fundedPercent ?? 0} className='h-2.5' />
            <div className='flex justify-between text-sm'>
              <span><b>{fundedPercent}%</b> funded</span>
              <span className='text-muted-foreground'>
                {remaining > 0 ? `${formatINR(remaining)} to go` : 'Target reached'}
              </span>
            </div>
          </>
        )}

        {project.progressPercent !== null && (
          <div className={hasFunding ? 'border-t pt-4 space-y-2' : 'space-y-2'}>
            <div className='flex justify-between text-sm'>
              <span>Work progress</span>
              <b>{project.progressPercent}%</b>
            </div>
            <Progress value={project.progressPercent} className='h-1.5 [&>div]:bg-[#004d40]' />
          </div>
        )}

        <Button className='w-full rounded-full' size='lg' asChild>
          <Link href='/#donate'>Support this project</Link>
        </Button>
        {project.lastUpdateDate && (
          <p className='text-xs text-center text-muted-foreground'>
            Last updated {formatDate(project.lastUpdateDate)}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function TimelineEntry({ update, isLatest }: { update: ProjectUpdate; isLatest: boolean }) {
  return (
    <li className='relative pl-9 pb-8 last:pb-0'>
      <span
        className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-[3px] border-primary ${
          isLatest ? 'bg-primary' : 'bg-white'
        }`}
        aria-hidden='true'
      />
      <div className='flex flex-wrap items-center gap-2 text-sm text-muted-foreground'>
        <CalendarDays className='h-4 w-4' />
        <time dateTime={update.date}>{formatDate(update.date)}</time>
        {isLatest && <Badge className='bg-primary'>Latest</Badge>}
      </div>
      <Card className='mt-2'>
        <CardContent className='p-5 space-y-3'>
          <h3 dir='auto' className='text-lg font-bold'>{update.headline}</h3>
          {update.details && (
            <p dir='auto' className='whitespace-pre-line leading-relaxed text-gray-700'>
              {update.details}
            </p>
          )}
          {(update.progressPercent !== null || update.raisedAmount !== null) && (
            <div className='flex flex-wrap items-center gap-3 text-sm'>
              {update.progressPercent !== null && (
                <span className='bg-green-50 text-green-900 px-2.5 py-1 rounded-full font-semibold'>
                  Work {update.progressPercent}%
                </span>
              )}
              {update.raisedAmount !== null && (
                <span>
                  Raised <b>{formatINR(update.raisedAmount)}</b>
                </span>
              )}
            </div>
          )}
          {update.photoUrls.length > 0 && (
            <div className='grid grid-cols-2 sm:grid-cols-3 gap-2.5'>
              {update.photoUrls.map((url, i) => (
                <a key={url} href={url} target='_blank' rel='noopener noreferrer'>
                  <img
                    src={url}
                    alt={`${update.headline}, photo ${i + 1}`}
                    loading='lazy'
                    className='h-32 w-full object-cover rounded-lg hover:opacity-90 transition-opacity'
                  />
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </li>
  )
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>()
  const { data: project, isLoading, isError } = useProject(params.id)

  useSeo(
    project
      ? {
          title: `${project.title} | Projects | Jamiat Ahle Hadees Hyd & Sec`,
          description: project.description.slice(0, 155),
          image: project.coverPhotoUrl ?? undefined,
        }
      : null
  )

  if (isLoading) {
    return (
      <div className='flex justify-center py-32'>
        <Loader2 className='h-8 w-8 animate-spin text-primary' />
      </div>
    )
  }
  if (isError) {
    return (
      <p className='text-center text-red-600 py-32'>
        Could not load this project. Please refresh the page.
      </p>
    )
  }
  if (!project) return <NotFound />

  return (
    <div className='bg-gray-50 min-h-screen'>
      <div className='container mx-auto px-4 py-8 max-w-6xl space-y-10'>
        <Link
          href='/projects'
          className='inline-flex items-center gap-1 text-sm text-primary hover:underline'
        >
          <ArrowLeft className='h-4 w-4' /> All projects
        </Link>

        <section className='flex flex-wrap gap-7 items-start'>
          <div className='flex-[3_1_420px] min-w-0 space-y-4'>
            {project.coverPhotoUrl ? (
              <img
                src={project.coverPhotoUrl}
                alt={project.title}
                className='w-full h-72 md:h-80 object-cover rounded-2xl'
              />
            ) : (
              <PhotoPlaceholder className='w-full h-72 md:h-80 rounded-2xl' label={project.title} />
            )}
            <div className='flex flex-wrap gap-2'>
              <TypeBadge type={project.type} />
              <StatusBadge status={project.status} />
            </div>
            <h1 className='text-3xl md:text-4xl font-bold text-primary'>{project.title}</h1>
            {project.location && (
              <p className='flex items-center gap-1 text-muted-foreground'>
                <MapPin className='h-4 w-4' /> {project.location}
              </p>
            )}
            {project.description && (
              <p dir='auto' className='text-lg leading-relaxed text-gray-700 whitespace-pre-line'>
                {project.description}
              </p>
            )}
          </div>

          <aside className='flex-[2_1_300px] min-w-0'>
            <FundingCard project={project} />
          </aside>
        </section>

        <section className='space-y-5'>
          <div className='flex flex-wrap items-baseline justify-between gap-2'>
            <h2 className='text-2xl font-bold'>Progress updates</h2>
            {project.updates.length > 0 && (
              <span className='text-sm text-muted-foreground'>
                {project.updates.length} {project.updates.length === 1 ? 'update' : 'updates'} · newest first
              </span>
            )}
          </div>

          {project.updates.length === 0 ? (
            <p className='text-muted-foreground'>No updates yet. Check back soon.</p>
          ) : (
            <ol className='ml-2 border-l-2 border-green-200 max-w-3xl'>
              {project.updates.map((u, i) => (
                <TimelineEntry key={u.id} update={u} isLatest={i === 0} />
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
