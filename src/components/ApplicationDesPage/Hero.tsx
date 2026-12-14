import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'

export default function Hero() {
  return (
    <section className='site-section bg-gradient-to-b from-green-50 to-white'>
      <div className='site-container'>
        <div className='grid items-center gap-8 text-center md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:text-left lg:gap-12'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className='mx-auto max-w-xl space-y-5 md:mx-0 sm:space-y-6'
          >
            {/* Main Heading */}
            <h1 className='text-3xl sm:text-4xl md:text-5xl font-bold leading-tight'>
              <span className='bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent'>
                Connect with Mosques
              </span>
            </h1>

            {/* Description */}
            <p className='text-base sm:text-lg text-muted-foreground leading-relaxed'>
              Join thousands of Muslims in Hyderabad who use PrayerTrack to:
            </p>
            <ul className='mx-auto w-fit space-y-2 text-left text-muted-foreground md:mx-0'>
              <li className='flex items-center gap-2'>
                <span className='text-primary'>✓</span>
                Find nearest mosques and prayer times
              </li>
              <li className='flex items-center gap-2'>
                <span className='text-primary'>✓</span>
                Stay updated with local Islamic events
              </li>
              <li className='flex items-center gap-2'>
                <span className='text-primary'>✓</span>
                Keep track of your favorite mosques
              </li>
              <li className='flex items-center gap-2'>
                <span className='text-primary'>✓</span>
                Access daily verses and duas
              </li>
            </ul>
            {/* CTA Buttons */}
            <div className='flex flex-wrap justify-center gap-3 pt-2 md:justify-start'>
              <Button
                size='lg'
                className='min-h-11 px-4 text-base sm:px-5 rounded-full hover:scale-105 transition-transform shadow-lg'
                asChild
              >
                <a
                  href='https://app.ahlehadeeshyd.com/'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  Get Started Now
                  <ArrowRight className='ml-2 h-5 w-5' />
                </a>
              </Button>

              <Button
                size='lg'
                variant='outline'
                className='min-h-11 px-4 text-base sm:px-5 rounded-full hover:bg-primary/5'
                onClick={() =>
                  document
                    .getElementById('features')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                See How It Works
                <ChevronDown className='ml-2 h-5 w-5' />
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className='relative'
          >
            <div className='relative mx-auto w-full max-w-[17rem] aspect-[9/17] sm:max-w-[18.75rem] sm:aspect-[9/19.5] bg-white rounded-[3rem] border-8 border-gray-900 p-2'>
              <div className='absolute inset-0 rounded-[2.5rem] overflow-hidden'>
                <div className='h-full overflow-y-auto'>
                  {/* Today Section */}
                  <div className='bg-[#FEF7E7] p-4'>
                    <div className='flex items-center gap-2 text-gray-700'>
                      <span>Today</span>
                    </div>
                    <h2 className='text-lg font-semibold'>
                      Sha'ban 9, 1446 AH
                    </h2>
                    <p className='text-sm text-gray-600'>February 8, 2025</p>
                  </div>

                  {/* Daily Verse */}
                  <div className='p-4 bg-white'>
                    <p
                      className='text-right mb-4 text-lg leading-relaxed'
                      style={{ fontFamily: 'Traditional Arabic, serif' }}
                    >
                      رَبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي *
                      وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي * يَفْقَهُوا قَوْلِي
                    </p>
                    <div className='mb-4 flex flex-wrap gap-1.5'>
                      <Button
                        size='sm'
                        variant='outline'
                        className='bg-green-50 px-2'
                      >
                        English
                      </Button>
                      <Button size='sm' variant='outline' className='px-2'>
                        Urdu
                      </Button>
                      <Button size='sm' variant='outline' className='px-2'>
                        Roman
                      </Button>
                    </div>
                  </div>

                  {/* Feature Cards */}
                  <div className='grid grid-cols-2 gap-2 p-3 sm:gap-3'>
                    <div className='bg-green-50 p-2 rounded-lg text-center sm:p-3'>
                      <div className='bg-green-100 rounded-lg p-3 mb-2'>
                        <span className='text-2xl'>📍</span>
                      </div>
                      <p className='text-sm font-medium'>Mosques</p>
                      <p className='text-xs text-gray-600'>
                        Find and track local mosques
                      </p>
                    </div>
                    <div className='bg-purple-50 p-2 rounded-lg text-center sm:p-3'>
                      <div className='bg-purple-100 rounded-lg p-3 mb-2'>
                        <span className='text-2xl'>📖</span>
                      </div>
                      <p className='text-sm font-medium'>Duas</p>
                      <p className='text-xs text-gray-600'>
                        Learn & Memorize Quranic Duas
                      </p>
                    </div>
                    <div className='bg-blue-50 p-2 rounded-lg text-center sm:p-3'>
                      <div className='bg-blue-100 rounded-lg p-3 mb-2'>
                        <span className='text-2xl'>📅</span>
                      </div>
                      <p className='text-sm font-medium'>Events</p>
                      <p className='text-xs text-gray-600'>
                        Discover Islamic programs
                      </p>
                    </div>
                    <div className='bg-pink-50 p-2 rounded-lg text-center sm:p-3'>
                      <div className='bg-pink-100 rounded-lg p-3 mb-2'>
                        <span className='text-2xl'>⭐</span>
                      </div>
                      <p className='text-sm font-medium'>Favorites</p>
                      <p className='text-xs text-gray-600'>
                        Your saved mosques
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
