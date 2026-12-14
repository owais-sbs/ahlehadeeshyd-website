import { useState } from 'react'
import { Link } from 'wouter'
import { Building2, CalendarDays, ChevronRight, HandHeart, Loader2, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  PhotoPlaceholder,
  ProjectProgress,
  StatusBadge,
  TypeBadge,
} from '@/components/Projects/ProjectBits'
import { formatDate } from '@/lib/format'
import { useProjects } from '@/lib/projects-api'
import { PROJECT_TYPES, type Project, type ProjectType } from '@/data/projects'

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.id}`} className='block min-w-0 rounded-lg'>
      <Card className='overflow-hidden flex flex-col h-full cursor-pointer hover:shadow-md hover:border-primary/40 transition-all'>
        {project.coverPhotoUrl ? (
          <img
            src={project.coverPhotoUrl}
            alt={project.title}
            loading='lazy'
            className='aspect-video w-full object-cover'
          />
        ) : (
          <PhotoPlaceholder className='aspect-video w-full' label={project.title} />
        )}

        <CardContent className='flex flex-1 flex-col gap-4 p-4 [overflow-wrap:anywhere] sm:p-5'>
          <div className='flex flex-wrap gap-2'>
            <TypeBadge type={project.type} />
            <StatusBadge status={project.status} />
          </div>

          <div>
            <h2 className='text-xl font-semibold text-primary mb-1'>{project.title}</h2>
            {project.mosqueName && (
              <p className='mb-1 text-sm font-medium'>{project.mosqueName}</p>
            )}
            {project.location && (
              <p className='flex items-start gap-1 text-sm text-muted-foreground'>
                <MapPin aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0' />
                <span className='min-w-0'>{project.location}</span>
              </p>
            )}
          </div>

          <p className='text-muted-foreground flex-1 line-clamp-3'>{project.description}</p>

          <ProjectProgress project={project} />

          {project.lastUpdateDate && (
            <div className='border-t pt-3 text-sm'>
              <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                <CalendarDays className='h-3.5 w-3.5' /> Latest update · {formatDate(project.lastUpdateDate)}
              </p>
              <p className='font-medium mt-1 flex items-center justify-between gap-2'>
                <span className='line-clamp-1'>{project.lastUpdateHeadline}</span>
                <ChevronRight className='h-4 w-4 text-muted-foreground flex-shrink-0' />
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}

export default function ProjectsPage() {
  const { data: projects, isLoading, isError } = useProjects()
  const [filter, setFilter] = useState<ProjectType | 'All'>('All')
  const visible =
    filter === 'All' ? projects ?? [] : (projects ?? []).filter((p) => p.type === filter)

  return (
    <div>
      <section className='bg-gradient-to-b from-green-50 to-white pb-8 pt-9 sm:pb-10 sm:pt-12'>
        <div className='site-container text-center'>
          <Building2 className='mx-auto mb-4 h-10 w-10 text-primary/80 sm:h-12 sm:w-12' />
          <h1 className='mb-3 text-3xl font-bold text-primary sm:text-4xl lg:text-5xl'>
            Current Projects
          </h1>
          <p className='mx-auto max-w-2xl text-muted-foreground sm:text-lg'>
            Masjid land purchases, new construction and extensions currently
            underway by the Jamiat. Follow their progress and support the work.
          </p>
        </div>
      </section>

      <section className='pb-10 sm:pb-14'>
        <div className='site-container'>
          <div className='mb-6 flex flex-wrap justify-center gap-2 sm:mb-8'>
            {(['All', ...PROJECT_TYPES] as const).map((type) => (
              <Button
                key={type}
                size='sm'
                variant={filter === type ? 'default' : 'outline'}
                className='min-h-10 rounded-full'
                aria-pressed={filter === type}
                onClick={() => setFilter(type)}
              >
                {type}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className='flex justify-center py-16'>
              <Loader2 className='h-8 w-8 animate-spin text-primary' />
            </div>
          ) : isError ? (
            <p className='text-center text-red-600 py-12'>
              Could not load the projects. Please refresh the page.
            </p>
          ) : visible.length === 0 ? (
            <p className='text-center text-muted-foreground py-12'>
              {filter === 'All' ? 'No published projects yet.' : 'No projects in this category right now.'}
            </p>
          ) : (
            <div className='mx-auto grid max-w-sm gap-4 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3 lg:gap-6'>
              {visible.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          <div className='mx-auto mt-10 max-w-3xl rounded-xl p-5 text-center sm:mt-14 sm:p-8 bg-gradient-to-r from-[#004d40] to-[#00695c] text-white'>
            <HandHeart className='h-10 w-10 mx-auto mb-3' />
            <h2 className='text-2xl font-bold mb-2'>Support These Projects</h2>
            <p className='mb-6 text-gray-100'>
              Contribute through the Jamiat bank account or by scanning the QR code.
            </p>
            <Button variant='secondary' className='rounded-full' asChild>
              <Link href='/#donate'>See Donation Details</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
