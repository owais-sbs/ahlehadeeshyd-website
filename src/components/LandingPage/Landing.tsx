import { content } from '@/data/intro'
import { motion } from 'framer-motion'
import { useEffect } from 'react'

import bailUlMaalScanner from '../../assets/donation-qr-codes/bait-ul-maal-scanner.jpeg'
import jamiatScanner from '../../assets/donation-qr-codes/jamiat-scanner.jpg'

const donationAccounts = [
  {
    name: 'Jamiat Account',
    details: content.donation.bankDetials[0]?.Jamiat ?? [],
    qrCode: jamiatScanner,
  },
  {
    name: 'Jamiat Bait Ul Maal',
    details: content.donation.bankDetials[1]?.BaitUlMaal ?? [],
    qrCode: bailUlMaalScanner,
  },
]

export default function Landing() {
  // Links such as /#donate (from the Projects page) scroll to that section
  useEffect(() => {
    if (!window.location.hash) return
    const timer = setTimeout(() => {
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className='site-section bg-gradient-to-b from-green-50 to-white'>
        <div className='site-container text-center'>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className='flex justify-center mb-6'
          >
            <content.hero.icon className='h-16 w-16 text-primary/80' />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='mx-auto mb-4 max-w-4xl text-balance text-3xl font-bold text-primary sm:text-4xl lg:text-5xl'
          >
            {content.hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='mb-4 text-lg text-muted-foreground sm:text-xl'
          >
            {content.hero.subtitle}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='mx-auto max-w-2xl sm:text-lg'
          >
            {content.hero.description}
          </motion.p>
        </div>
      </section>

      {/* Mission Section */}
      <section className='site-section bg-white'>
        <div className='site-container'>
          <div className='flex justify-center mb-6'>
            <content.mission.icon className='h-12 w-12 text-primary/80' />
          </div>
          <h2 className='text-3xl font-bold text-center mb-8'>
            {content.mission.title}
          </h2>
          <p className='text-lg text-center mb-12 max-w-3xl mx-auto'>
            {content.mission.content}
          </p>
          <div className='grid md:grid-cols-2 gap-6 max-w-4xl mx-auto'>
            {content.mission.points.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className='flex items-start gap-4 p-6 rounded-lg bg-green-50/50 hover:bg-green-50 transition-colors'
              >
                <point.icon className='h-6 w-6 text-primary/80 mt-1 flex-shrink-0' />
                <p>{point.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Principles Section */}
      <section className='site-section bg-gray-50'>
        <div className='site-container'>
          <div className='flex justify-center mb-6'>
            <content.principles.icon className='h-12 w-12 text-primary/80' />
          </div>
          <h2 className='text-3xl font-bold text-center mb-12'>
            {content.principles.title}
          </h2>
          <div className='grid gap-4 md:grid-cols-3 lg:gap-6'>
            {content.principles.items.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className='p-6 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow'
              >
                <div className='flex items-center gap-3 mb-4'>
                  <item.icon className='h-6 w-6 text-primary/80' />
                  <h3 className='text-xl font-semibold text-primary'>
                    {item.title}
                  </h3>
                </div>
                <p className='text-muted-foreground'>{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Welfare Section */}
      <section className='site-section bg-white'>
        <div className='site-container'>
          <div className='flex justify-center mb-6'>
            <content.socialWelfare.icon className='h-12 w-12 text-primary/80' />
          </div>
          <h2 className='text-3xl font-bold text-center mb-4'>
            {content.socialWelfare.title}
          </h2>
          <p className='text-lg text-center mb-12'>
            {content.socialWelfare.description}
          </p>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6'>
            {content.socialWelfare.programs.map((program, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className='p-6 bg-green-50/50 rounded-lg hover:bg-green-50 transition-colors'
              >
                <div className='flex items-center gap-3 mb-3'>
                  <program.icon className='h-6 w-6 text-primary/80' />
                  <h3 className='text-xl font-semibold text-primary'>
                    {program.title}
                  </h3>
                </div>
                <p className='text-muted-foreground'>{program.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id='donate' className='site-section scroll-mt-16 bg-gray-50'>
        <div className='site-container'>
          <content.donation.icon className='mx-auto mb-4 h-12 w-12 text-primary/80' />
          <h2 className='mb-4 text-center text-3xl font-bold'>{content.donation.title}</h2>
          <p className='mb-6 text-center sm:mb-10 sm:text-lg'>{content.donation.description}</p>

          <div className='mx-auto grid max-w-5xl gap-4 md:grid-cols-2 lg:gap-8'>
            {donationAccounts.map(({ name, details, qrCode }) => (
              <div key={name} className='flex min-w-0 flex-col rounded-lg bg-white p-4 shadow sm:p-6'>
                <h3 className='mb-4 text-center text-xl font-semibold text-primary sm:text-2xl'>{name}</h3>
                <dl className='mb-6 space-y-3'>
                  {details.map((detail) => (
                    <div key={detail.title} className='flex flex-wrap justify-between gap-x-3 gap-y-1'>
                      <dt className='font-medium'>{detail.title}</dt>
                      <dd className='text-muted-foreground [overflow-wrap:anywhere]'>{detail.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className='mt-auto flex flex-col items-center gap-3'>
                  <p className='text-sm text-muted-foreground'>Scan to donate</p>
                  <div className='w-full max-w-64 rounded-lg border-2 border-green-100 p-2 sm:p-3'>
                    <img src={qrCode} alt={`${name} donation QR code`} loading='lazy' className='h-auto w-full' />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
