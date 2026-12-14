import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin } from 'lucide-react'
import { Sun, Sunset } from 'lucide-react'
import { Button } from '@/components/ui/button'

const prayers = [
  { name: 'Fajr', time: 'X: XX AM', icon: Sun },
  { name: 'Dhuhr', time: 'X: XX PM', icon: Sun },
  { name: 'Asr', time: 'X:XX PM', icon: Sun },
  { name: 'Maghrib', time: 'X:XX PM', icon: Sunset },
  { name: 'Isha', time: 'X: XX PM', icon: Sunset },
]

export default function PrayerTimes() {
  return (
    <section className='site-section bg-white'>
      <div className='site-container'>
        <div className='mb-6 text-center sm:mb-10'>
          <h2 className='text-3xl md:text-4xl font-bold mb-4'>
            Track Prayer Times
          </h2>
          <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
            Stay on time with accurate prayer timings for both Adhan and Jamaat
            from your local mosques.
          </p>
        </div>

        <div className='max-w-3xl mx-auto'>
          <Card className='bg-green-50'>
            <CardContent className='p-3 sm:p-5'>
              <div className='grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3'>
                {prayers.map((prayer, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className='rounded-lg bg-white px-2 py-3 text-center shadow-sm sm:px-3'
                  >
                    <prayer.icon className='h-6 w-6 mx-auto mb-2 text-primary' />
                    <h3 className='font-semibold mb-1'>{prayer.name}</h3>
                    <p className='text-gray-600'>{prayer.time}</p>
                  </motion.div>
                ))}
                <Button className='col-span-full justify-self-center bg-green-100 text-primary hover:bg-green-200' asChild>
                  <a href='https://app.ahlehadeeshyd.com' target='_blank' rel='noopener noreferrer'>
                    <MapPin className='h-4 w-4 mr-2' />
                    Open Web App
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
