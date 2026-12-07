import React from 'react'
import image1 from '../../assets/programs/image1.jpeg'
import image2 from '../../assets/programs/image2.jpeg'
import image3 from '../../assets/programs/image3.jpeg'
import image4 from '../../assets/programs/image4.jpeg'
import image5 from '../../assets/programs/image5.jpeg'

interface ImageItem {
  src: string
  alt: string
}

const images: ImageItem[] = [
  { src: image1, alt: 'Jamiat Ahle Hadees Hyderabad program photo 1' },
  { src: image2, alt: 'Jamiat Ahle Hadees Hyderabad program photo 2' },
  { src: image3, alt: 'Jamiat Ahle Hadees Hyderabad program photo 3' },
  { src: image4, alt: 'Jamiat Ahle Hadees Hyderabad program photo 4' },
  { src: image5, alt: 'Jamiat Ahle Hadees Hyderabad program photo 5' },
]

const Photos: React.FC = () => {
  return (
    <div className='container mx-auto px-4 py-12'>
      <h1 className='text-3xl md:text-4xl font-bold text-primary text-center mb-2'>
        Gallery
      </h1>
      <p className='text-center text-muted-foreground mb-10'>
        Moments from our programs and community work
      </p>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4'>
        {images.map((image) => (
          <div
            key={image.src}
            className='overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 ease-in-out'
          >
            <img
              src={image.src}
              alt={image.alt}
              loading='lazy'
              className='w-full h-64 object-cover hover:scale-105 transition-transform duration-300'
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default Photos
