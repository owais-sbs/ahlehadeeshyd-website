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
import { fundingPercent, type ProjectWithUpdates, type ProjectUpdate } from '@/data/projects'
import NotFound from '@/pages/not-found'

function FundingCard({ project }: { project: ProjectWithUpdates }) {
  const { targetAmount, raisedAmount } = project
  const hasFunding = targetAmount !== null && targetAmount > 0
  const fundedPercent = hasFunding && raisedAmount !== null
    ? fundingPercent(targetAmount, raisedAmount)
    : null

  return (
    <Card className='rounded-2xl'>
      <CardContent className='space-y-4 p-4 sm:p-6'>
        {hasFunding && fundedPercent !== null && raisedAmount !== null && (
          <>
            <div>
              <p className='text-sm text-muted-foreground'>Funds raised</p>
              <p className='text-3xl font-bold text-primary'>
                {formatINR(raisedAmount)}
              </p>
              <p className='text-sm text-muted-foreground'>
                of {formatINR(targetAmount)} target
              </p>
            </div>
            <Progress value={Math.min(100, fundedPercent)} className='h-2.5' />
            <div className='flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm'>
              <span><b>{fundedPercent}%</b> funded</span>
              <span className='text-muted-foreground'>
                {targetAmount > raisedAmount ? `${formatINR(targetAmount - raisedAmount)} to go` : 'Target reached'}
              </span>
            </div>
          </>
        )}

        {hasFunding && raisedAmount === null && (
          <div>
            <p className='text-sm text-muted-foreground'>Funding target</p>
            <p className='text-3xl font-bold text-primary'>{formatINR(targetAmount)}</p>
          </div>
        )}

        {project.progressPercent !== null && (
          <div className={hasFunding ? 'border-t pt-4 space-y-2' : 'space-y-2'}>
            <div className='flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm'>
              <span>Work progress</span>
              <b>{project.progressPercent}%</b>
            </div>
            <Progress value={project.progressPercent} className='h-1.5 [&>div]:bg-[#004d40]' />
          </div>
        )}

        <Button className='h-auto min-h-11 w-full whitespace-normal rounded-full px-4 py-2' size='lg' asChild>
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
    <li className='relative pb-6 pl-5 last:pb-0 sm:pb-8 sm:pl-8'>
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
        <CardContent className='space-y-3 p-4 [overflow-wrap:anywhere] sm:p-5'>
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
            <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3'>
              {update.photoUrls.map((url, i) => (
                <a key={url} href={url} target='_blank' rel='noopener noreferrer'>
                  <img
                    src={url}
                    alt={`${update.headline}, photo ${i + 1}`}
                    loading='lazy'
                    className='aspect-square w-full rounded-lg object-cover hover:opacity-90 transition-opacity'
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
    <div className='bg-gray-50'>
      <div className='site-container space-y-6 py-6 sm:space-y-8 sm:py-8'>
        <Link
          href='/projects'
          className='inline-flex items-center gap-1 text-sm text-primary hover:underline'
        >
          <ArrowLeft className='h-4 w-4' /> All projects
        </Link>

        <section className='grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8'>
          <div className='min-w-0 space-y-4 [overflow-wrap:anywhere]'>
            {project.coverPhotoUrl ? (
              <img
                src={project.coverPhotoUrl}
                alt={project.title}
                className='aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-video'
              />
            ) : (
              <PhotoPlaceholder className='aspect-[4/3] w-full rounded-2xl sm:aspect-video' label={project.title} />
            )}
            <div className='flex flex-wrap gap-2'>
              <TypeBadge type={project.type} />
              <StatusBadge status={project.status} />
            </div>
            <h1 className='text-2xl font-bold text-primary sm:text-3xl lg:text-4xl'>{project.title}</h1>
            {project.location && (
              <p className='flex items-center gap-1 text-muted-foreground'>
                <MapPin className='h-4 w-4 shrink-0' /> {project.location}
              </p>
            )}
            {project.description && (
              <p dir='auto' className='whitespace-pre-line leading-relaxed text-gray-700 sm:text-lg'>
                {project.description}
              </p>
            )}
          </div>

          <aside className='min-w-0'>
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
