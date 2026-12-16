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
const categories = ['All', ...FATWA_CATEGORIES]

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
    <div>
      <section className='bg-gradient-to-b from-green-50 to-white pb-8 pt-9 sm:pb-10 sm:pt-12'>
        <div className='site-container text-center'>
          <BookOpenCheck className='mx-auto mb-4 h-10 w-10 text-primary/80 sm:h-12 sm:w-12' />
          <h1 className='mb-3 text-3xl font-bold text-primary sm:text-4xl lg:text-5xl'>Fatawa</h1>
          <p className='mx-auto mb-6 max-w-2xl text-muted-foreground sm:text-lg'>
            Search the fatawa issued by Jamiat Ahle Hadees Hyderabad &amp;
            Secunderabad, in the light of the Qur'an and Sunnah.
          </p>

          <div className='relative max-w-2xl mx-auto'>
            <Search className='absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground' />
            <Input
              type='search'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search keyword or number'
              aria-label='Search fatawa'
              dir='auto'
              className='h-12 rounded-full pl-11 pr-11 text-base shadow-sm [&::-webkit-search-cancel-button]:hidden'
            />
            {query && (
              <button
                type='button'
                onClick={() => setQuery('')}
                aria-label='Clear search'
                className='absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground'
              >
                <X className='h-5 w-5' />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className='pb-10 sm:pb-14'>
        <div className='site-container max-w-4xl'>
          <div className='mb-5 flex items-center gap-3 sm:hidden'>
            <label htmlFor='fatwa-category' className='text-sm font-medium'>Category</label>
            <select
              id='fatwa-category'
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className='min-h-11 min-w-0 flex-1 rounded-lg border bg-background px-3 text-base'
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className='mb-8 hidden flex-wrap justify-center gap-2 sm:flex'>
            {categories.map((cat) => {
              const count = cat === 'All' ? fatwas?.length : counts[cat]
              return (
                <Button
                  key={cat}
                  size='sm'
                  variant={category === cat ? 'default' : 'outline'}
                  className='min-h-10 rounded-full'
                  aria-pressed={category === cat}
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
                  {fatwas.length === 0
                    ? 'No fatawa have been published yet.'
                    : 'No fatwa matches your search. Try fewer or different words.'}
                </p>
              ) : (
                <div className='space-y-3'>
                  {results.slice(0, shown).map((f) => (
                    <Link className='block' key={f.number} href={`/fatwa/${encodeURIComponent(f.number)}`}>
                      <Card className='cursor-pointer hover:shadow-md hover:border-primary/40 transition-all'>
                        <CardContent className='flex items-start gap-3 p-4 sm:gap-4 sm:p-5'>
                          <div className='min-w-0 flex-1 [overflow-wrap:anywhere]'>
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
                    className='min-h-10 rounded-full'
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
