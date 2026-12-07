import { useState } from 'react'
import { Link } from 'wouter'
import { Building2, CalendarDays, HandHeart, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { formatDate, formatINR } from '@/lib/format'
import {
  PROJECT_TYPES,
  projects,
  type Project,
  type ProjectStatus,
  type ProjectType,
} from '@/data/projects'

const statusStyles: Record<ProjectStatus, string> = {
  Planning: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
  'In Progress': 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  Completed: 'bg-green-100 text-green-800 hover:bg-green-100',
}

function ProjectCard({ project }: { project: Project }) {
  const hasFunding =
    project.targetAmount !== undefined && project.raisedAmount !== undefined
  const percent = hasFunding
    ? Math.min(100, Math.round((project.raisedAmount! / project.targetAmount!) * 100))
    : project.progressPercent

  return (
    <Card className='overflow-hidden flex flex-col hover:shadow-md transition-shadow'>
      {project.image ? (
        <img
          src={project.image}
          alt={project.title}
          loading='lazy'
          className='h-48 w-full object-cover'
        />
      ) : (
        <div className='h-48 w-full bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center'>
          <Building2 className='h-16 w-16 text-primary/40' />
        </div>
      )}

      <CardContent className='p-6 flex flex-col flex-1 gap-4'>
        <div className='flex flex-wrap gap-2'>
          <Badge variant='outline' className='border-primary/40 text-primary'>
            {project.type}
          </Badge>
          <Badge className={statusStyles[project.status]}>{project.status}</Badge>
        </div>

        <div>
          <h2 className='text-xl font-semibold text-primary mb-1'>{project.title}</h2>
          <p className='flex items-center gap-1 text-sm text-muted-foreground'>
            <MapPin className='h-4 w-4' /> {project.location}
          </p>
        </div>

        <p className='text-muted-foreground flex-1'>{project.description}</p>

        {percent !== undefined && (
          <div className='space-y-2'>
            <div className='flex justify-between text-sm'>
              <span className='font-medium'>
                {hasFunding ? 'Funds raised' : 'Work progress'}
              </span>
              <span className='font-semibold text-primary'>{percent}%</span>
            </div>
            <Progress value={percent} className='h-2' />
            {hasFunding && (
              <p className='text-sm text-muted-foreground'>
                {formatINR(project.raisedAmount!)} of {formatINR(project.targetAmount!)}
              </p>
            )}
          </div>
        )}

        <p className='flex items-center gap-1 text-xs text-muted-foreground'>
          <CalendarDays className='h-3.5 w-3.5' /> Updated {formatDate(project.lastUpdated)}
        </p>
      </CardContent>
    </Card>
  )
}

export default function ProjectsPage() {
  const [filter, setFilter] = useState<ProjectType | 'All'>('All')
  const visible =
    filter === 'All' ? projects : projects.filter((p) => p.type === filter)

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
            underway by the Jamiat. Your support helps complete them.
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

          {visible.length === 0 ? (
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

          <div
            className={cn(
              'mt-16 max-w-3xl mx-auto rounded-xl p-8 text-center',
              'bg-gradient-to-r from-[#004d40] to-[#00695c] text-white'
            )}
          >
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
