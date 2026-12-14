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
    <Link href={`/projects/${project.id}`}>
      <Card className='overflow-hidden flex flex-col h-full cursor-pointer hover:shadow-md hover:border-primary/40 transition-all'>
        {project.coverPhotoUrl ? (
          <img
            src={project.coverPhotoUrl}
            alt={project.title}
            loading='lazy'
            className='h-48 w-full object-cover'
          />
        ) : (
          <PhotoPlaceholder className='h-48 w-full' label={project.title} />
        )}

        <CardContent className='p-6 flex flex-col flex-1 gap-4'>
          <div className='flex flex-wrap gap-2'>
            <TypeBadge type={project.type} />
            <StatusBadge status={project.status} />
          </div>

          <div>
            <h2 className='text-xl font-semibold text-primary mb-1'>{project.title}</h2>
            {project.location && (
              <p className='flex items-center gap-1 text-sm text-muted-foreground'>
                <MapPin className='h-4 w-4' /> {project.location}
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
    <div className='min-h-screen'>
      <section className='py-16 bg-gradient-to-b from-green-50 to-white'>
        <div className='container mx-auto px-4 text-center'>
          <Building2 className='h-14 w-14 text-primary/80 mx-auto mb-4' />
          <h1 className='text-4xl md:text-5xl font-bold text-primary mb-4'>
            Current Projects
          </h1>
          <p className='max-w-2xl mx-auto text-lg text-muted-foreground'>
            Masjid land purchases, new construction and extensions currently
            underway by the Jamiat. Follow their progress and support the work.
          </p>
        </div>
      </section>

      <section className='pb-16'>
        <div className='container mx-auto px-4'>
          <div className='flex flex-wrap justify-center gap-2 mb-10'>
            {(['All', ...PROJECT_TYPES] as const).map((type) => (
              <Button
                key={type}
                size='sm'
                variant={filter === type ? 'default' : 'outline'}
                className='rounded-full'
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
              No projects in this category right now.
            </p>
          ) : (
            <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {visible.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          <div className='mt-16 max-w-3xl mx-auto rounded-xl p-8 text-center bg-gradient-to-r from-[#004d40] to-[#00695c] text-white'>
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
