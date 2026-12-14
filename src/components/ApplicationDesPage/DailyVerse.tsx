import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function DailyVerse() {
  return (
    <section id='duas' className='site-section bg-green-50'>
      <div className='site-container'>
        <div className='mb-6 text-center sm:mb-10'>
          <h2 className='text-3xl md:text-4xl font-bold mb-4'>
            Get Daily Verses
          </h2>
          <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
            Start your day with a verse from the Quran to keep you motivated and
            inspired.
          </p>
        </div>
        <div className='max-w-3xl mx-auto'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Card className='bg-white'>
              <CardContent className='p-4 sm:p-8'>
                <div className='mb-8'>
                  <p className='text-2xl leading-relaxed text-right font-arabic mb-6'>
                    .ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ
                  </p>
                  <p className='text-lg text-gray-600 mb-4'>
                    "Read! In the Name of your Lord Who created."
                  </p>
                  <p className='text-sm text-gray-500'>Quran 96:1</p>
                </div>
                <div className='mb-6 flex flex-wrap gap-2'>
                  <Button variant='outline' size='sm' className='bg-green-50'>
                    English
                  </Button>
                  <Button variant='outline' size='sm'>
                    Urdu
                  </Button>
                  <Button variant='outline' size='sm'>
                    Roman
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
