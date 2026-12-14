import { ImageIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { formatINR } from '@/lib/format'
import { fundingPercent, type Project, type ProjectStatus } from '@/data/projects'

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
export function ProjectProgress({ project }: {
  project: Pick<Project, 'targetAmount' | 'raisedAmount' | 'progressPercent'>
}) {
  const { targetAmount, raisedAmount, progressPercent } = project
  const hasFunding = targetAmount !== null && targetAmount > 0
  if (hasFunding && raisedAmount === null) {
    return <p className='text-sm text-muted-foreground'>Funding target {formatINR(targetAmount)}</p>
  }
  const percent = hasFunding && raisedAmount !== null
    ? fundingPercent(targetAmount, raisedAmount)
    : progressPercent
  if (percent === null) return null
  return (
    <div className='space-y-1.5'>
      <div className='flex justify-between text-sm'>
        <span className='font-medium'>{hasFunding ? 'Funds raised' : 'Work progress'}</span>
        <span className='font-semibold text-primary'>{percent}%</span>
      </div>
      <Progress value={Math.min(100, percent)} className='h-2' />
      {hasFunding && raisedAmount !== null && (
        <p className='text-sm text-muted-foreground'>
          {formatINR(raisedAmount)} of {formatINR(targetAmount)}
        </p>
      )}
    </div>
  )
}
