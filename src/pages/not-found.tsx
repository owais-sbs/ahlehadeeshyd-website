import { Link } from 'wouter'
import { AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useSeo } from '@/lib/seo'

export default function NotFound() {
  useSeo({ title: 'Page Not Found', noIndex: true })

  return (
    <div className='min-h-[60vh] w-full flex items-center justify-center bg-gray-50 py-12'>
      <Card className='w-full max-w-md mx-4'>
        <CardContent className='pt-6'>
          <div className='flex mb-4 gap-2'>
            <AlertCircle className='h-8 w-8 text-red-500' />
            <h1 className='text-2xl font-bold text-gray-900'>Page Not Found</h1>
          </div>
          <p className='mt-4 text-sm text-gray-600'>
            The page you are looking for does not exist or has been moved.
          </p>
          <Button className='mt-6 rounded-full' asChild>
            <Link href='/'>Go to Home</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
