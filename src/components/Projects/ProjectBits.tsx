// Small pieces shared by the public project pages and the admin screens.

import { ImageIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { formatINR } from '@/lib/format'
import { projectPercent, type Project, type ProjectStatus } from '@/data/projects'

const statusStyles: Record<ProjectStatus, string> = {
  Planning: 'bg-amber-100 text-amber-900 hover:bg-amber-100',
  'In Progress': 'bg-blue-100 text-blue-900 hover:bg-blue-100',
  Completed: 'bg-green-100 text-green-900 hover:bg-green-100',
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge className={statusStyles[status]}>{status}</Badge>
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <Badge variant='outline' className='border-primary/40 text-primary'>
      {type}
    </Badge>
  )
}

export function PhotoPlaceholder({ className, label = 'Photo' }: { className?: string; label?: string }) {
  return (
    <div
      className={cn('bg-green-50 flex items-center justify-center text-primary/50', className)}
      role='img'
      aria-label={label}
    >
      <ImageIcon className='h-10 w-10' />
    </div>
  )
}

/** "Funds raised 74% · ₹26,00,000 of ₹35,00,000", or "Work progress 70%". */
export function ProjectProgress({
  project,
  size = 'md',
}: {
  project: Pick<Project, 'targetAmount' | 'raisedAmount' | 'progressPercent'>
  size?: 'sm' | 'md'
}) {
  const percent = projectPercent(project)
  if (percent === null) return null
  const hasFunding = !!project.targetAmount
  return (
    <div className='space-y-1.5'>
      {size === 'md' && (
        <div className='flex justify-between text-sm'>
          <span className='font-medium'>{hasFunding ? 'Funds raised' : 'Work progress'}</span>
          <span className='font-semibold text-primary'>{percent}%</span>
        </div>
      )}
      <Progress value={percent} className={size === 'sm' ? 'h-1.5' : 'h-2'} />
      {hasFunding ? (
        <p className={cn('text-muted-foreground', size === 'sm' ? 'text-xs' : 'text-sm')}>
          {formatINR(project.raisedAmount ?? 0)} of {formatINR(project.targetAmount!)}
        </p>
      ) : (
        size === 'sm' && <p className='text-xs text-muted-foreground'>Work progress {percent}%</p>
      )}
    </div>
  )
}
