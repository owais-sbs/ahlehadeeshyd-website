import { useState } from 'react'
import { Link, useParams } from 'wouter'
import { ArrowLeft, Check, Loader2, Share2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/format'
import { useSeo } from '@/lib/seo'
import { useFatwas } from '@/data/fatwa'
import NotFound from '@/pages/not-found'

export default function FatwaDetailPage() {
  const params = useParams<{ number: string }>()
  const number = decodeURIComponent(params.number ?? '')
  const { data: fatwas, isLoading, isError, refetch } = useFatwas()
  const [copied, setCopied] = useState(false)

  const fatwa = fatwas?.find((f) => f.number === number)
  const related = fatwa
    ? (fatwas ?? [])
        .filter((f) => f.category === fatwa.category && f.number !== fatwa.number)
        .slice(0, 3)
    : []

  useSeo(
    fatwa
      ? {
          title: `${fatwa.title} | Fatwa No. ${fatwa.number}`,
          description: fatwa.question.slice(0, 155),
        }
      : null
  )

  async function share() {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: fatwa?.title, url })
      } catch {
        /* user closed the share sheet */
      }
      return
    }
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className='flex justify-center py-32'>
        <Loader2 className='h-8 w-8 animate-spin text-primary' />
      </div>
    )
  }

  if (isError && !fatwas) {
    return (
      <div className='site-container py-12 text-center'>
        <p role='alert' className='mb-4 text-red-700'>Could not load the fatawa.</p>
        <Button variant='outline' onClick={() => void refetch()}>Try again</Button>
      </div>
    )
  }

  if (!fatwa) return <NotFound />

  return (
    <div className='bg-gray-50 py-6 sm:py-10'>
      <div className='site-container max-w-3xl'>
        <Link
          href='/fatwa'
          className='inline-flex items-center gap-1 text-sm text-primary hover:underline mb-6'
        >
          <ArrowLeft className='h-4 w-4' /> All fatawa
        </Link>

        <Card>
          <CardContent className='p-4 [overflow-wrap:anywhere] sm:p-6 lg:p-8'>
            <div className='flex flex-wrap items-center gap-2 mb-4'>
              <Link href={`/fatwa?category=${encodeURIComponent(fatwa.category)}`}>
                <Badge variant='outline' className='border-primary/40 text-primary cursor-pointer'>
                  {fatwa.category}
                </Badge>
              </Link>
              <span className='text-sm text-muted-foreground'>Fatwa No. {fatwa.number}</span>
            </div>

            <h1 dir='auto' className='text-2xl md:text-3xl font-bold text-primary mb-6'>
              {fatwa.title}
            </h1>

            <section className='mb-8'>
              <h2 className='text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2'>
                Question
              </h2>
              <p dir='auto' className='whitespace-pre-line leading-relaxed bg-green-50/60 border-l-4 border-primary/60 p-4 rounded-r-md'>
                {fatwa.question}
              </p>
            </section>

            <section className='mb-8'>
              <h2 className='text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2'>
                Answer
              </h2>
              <p dir='auto' className='whitespace-pre-line leading-relaxed text-lg'>
                {fatwa.answer}
              </p>
            </section>

            {fatwa.references && (
              <section className='mb-8'>
                <h2 className='text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2'>
                  References
                </h2>
                <p dir='auto' className='whitespace-pre-line text-muted-foreground'>
                  {fatwa.references}
                </p>
              </section>
            )}

            <div className='border-t pt-6 flex flex-wrap items-center justify-between gap-4'>
              <div className='text-sm'>
                {fatwa.mufti && (
                  <p>
                    <span className='text-muted-foreground'>Issued by: </span>
                    <span className='font-medium'>{fatwa.mufti}</span>
                  </p>
                )}
                {fatwa.dateIssued && (
                  <p>
                    <span className='text-muted-foreground'>Date: </span>
                    {formatDate(fatwa.dateIssued)}
                  </p>
                )}
              </div>
              <Button variant='outline' className='rounded-full' onClick={share}>
                {copied ? (
                  <><Check className='h-4 w-4 mr-2' /> Link copied</>
                ) : (
                  <><Share2 className='h-4 w-4 mr-2' /> Share</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {related.length > 0 && (
          <div className='mt-10'>
            <h2 className='text-xl font-semibold mb-4'>More on {fatwa.category}</h2>
            <div className='space-y-3'>
              {related.map((f) => (
                <Link className='block' key={f.number} href={`/fatwa/${encodeURIComponent(f.number)}`}>
                  <Card className='cursor-pointer hover:shadow-md hover:border-primary/40 transition-all'>
                    <CardContent className='p-4'>
                      <p className='text-xs text-muted-foreground mb-1'>Fatwa No. {f.number}</p>
                      <p dir='auto' className='font-medium'>{f.title}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
