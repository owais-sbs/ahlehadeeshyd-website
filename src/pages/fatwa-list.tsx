import { useEffect, useMemo, useState } from 'react'
import { Link } from 'wouter'
import { BookOpenCheck, ChevronRight, Loader2, Search, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/format'
import { FATWA_CATEGORIES, searchFatwas, useFatwas } from '@/data/fatwa'

const PAGE_SIZE = 20

function readParam(name: string) {
  return new URLSearchParams(window.location.search).get(name) ?? ''
}

export default function FatwaListPage() {
  const { data: fatwas, isLoading, isError } = useFatwas()
  const [query, setQuery] = useState(() => readParam('q'))
  const [category, setCategory] = useState(() => readParam('category') || 'All')
  const [shown, setShown] = useState(PAGE_SIZE)

  // Keep the search in the URL so results can be shared and survive "Back"
  useEffect(() => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category !== 'All') params.set('category', category)
    const qs = params.toString()
    window.history.replaceState(null, '', qs ? `/fatwa?${qs}` : '/fatwa')
    setShown(PAGE_SIZE)
  }, [query, category])

  const results = useMemo(
    () => searchFatwas(fatwas ?? [], query, category),
    [fatwas, query, category]
  )

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const f of fatwas ?? []) map[f.category] = (map[f.category] ?? 0) + 1
    return map
  }, [fatwas])

  return (
    <div className='min-h-screen'>
      <section className='py-16 bg-gradient-to-b from-green-50 to-white'>
        <div className='container mx-auto px-4 text-center'>
          <BookOpenCheck className='h-14 w-14 text-primary/80 mx-auto mb-4' />
          <h1 className='text-4xl md:text-5xl font-bold text-primary mb-4'>Fatawa</h1>
          <p className='max-w-2xl mx-auto text-lg text-muted-foreground mb-8'>
            Search the fatawa issued by Jamiat Ahle Hadees Hyderabad &amp;
            Secunderabad, in the light of the Qur'an and Sunnah.
          </p>

          <div className='relative max-w-2xl mx-auto'>
            <Search className='absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground' />
            <Input
              type='search'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by keyword or fatwa number, e.g. "zakat gold"'
              aria-label='Search fatawa'
              dir='auto'
              className='h-12 pl-12 pr-12 rounded-full text-base shadow-sm'
            />
            {query && (
              <button
                type='button'
                onClick={() => setQuery('')}
                aria-label='Clear search'
                className='absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
              >
                <X className='h-5 w-5' />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className='pb-16'>
        <div className='container mx-auto px-4 max-w-4xl'>
          {/* Categories */}
          <div className='flex flex-wrap justify-center gap-2 mb-8'>
            {['All', ...FATWA_CATEGORIES].map((cat) => {
              const count = cat === 'All' ? fatwas?.length : counts[cat]
              return (
                <Button
                  key={cat}
                  size='sm'
                  variant={category === cat ? 'default' : 'outline'}
                  className='rounded-full'
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                  {count ? <span className='ml-1 opacity-70'>({count})</span> : null}
                </Button>
              )
            })}
          </div>

          {isLoading && (
            <div className='flex justify-center py-16'>
              <Loader2 className='h-8 w-8 animate-spin text-primary' />
            </div>
          )}

          {isError && (
            <p className='text-center text-red-600 py-16'>
              Could not load the fatawa. Please refresh the page.
            </p>
          )}

          {fatwas && (
            <>
              <p className='text-sm text-muted-foreground mb-4'>
                {results.length} {results.length === 1 ? 'fatwa' : 'fatawa'} found
              </p>

              {results.length === 0 ? (
                <p className='text-center text-muted-foreground py-12'>
                  No fatwa matches your search. Try fewer or different words.
                </p>
              ) : (
                <div className='space-y-3'>
                  {results.slice(0, shown).map((f) => (
                    <Link key={f.number} href={`/fatwa/${encodeURIComponent(f.number)}`}>
                      <Card className='cursor-pointer hover:shadow-md hover:border-primary/40 transition-all'>
                        <CardContent className='p-5 flex items-start gap-4'>
                          <div className='flex-1 min-w-0'>
                            <div className='flex flex-wrap items-center gap-2 mb-2'>
                              <Badge variant='outline' className='border-primary/40 text-primary'>
                                {f.category}
                              </Badge>
                              <span className='text-xs text-muted-foreground'>
                                Fatwa No. {f.number}
                                {f.dateIssued && ` · ${formatDate(f.dateIssued)}`}
                              </span>
                            </div>
                            <h2 dir='auto' className='text-lg font-semibold mb-1'>
                              {f.title}
                            </h2>
                            <p dir='auto' className='text-sm text-muted-foreground line-clamp-2'>
                              {f.question}
                            </p>
                          </div>
                          <ChevronRight className='h-5 w-5 text-muted-foreground mt-1 flex-shrink-0' />
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}

              {shown < results.length && (
                <div className='flex justify-center mt-8'>
                  <Button
                    variant='outline'
                    className='rounded-full'
                    onClick={() => setShown((n) => n + PAGE_SIZE)}
                  >
                    Show more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
