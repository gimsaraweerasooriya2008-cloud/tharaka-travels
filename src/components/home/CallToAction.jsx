
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CarFront,
  ShieldCheck,
  Headset,
} from 'lucide-react'

import heroImage from '../../assets/hero-sri-lanka.webp'
import heroImage2 from '../../assets/1.webp'
import heroImage3 from '../../assets/hero-sri-lanka.webp'

const slides = [
  {
    image: heroImage,
    eyebrow: 'PLAN YOUR TRIP',
    title: 'Ready to Start',
    highlight: 'Your Journey?',
    description: 'Get the best transport services across Sri Lanka.',
    button: 'Book Your Transport',
  },
  {
    image: heroImage2,
    eyebrow: 'EXPLORE SRI LANKA',
    title: 'Discover Beautiful',
    highlight: 'Destinations',
    description: 'Experience Sri Lanka with comfortable private transport.',
    button: 'Explore Our Tours',
  },
  {
    image: heroImage3,
    eyebrow: 'TRAVEL WITH COMFORT',
    title: 'Your Journey,',
    highlight: 'Our Priority',
    description: 'Enjoy safe, reliable and comfortable travel with THARAKA TRAVELS.',
    button: 'Book Your Ride',
  },
]

export default function CallToAction() {
  const [active, setActive] = useState(0)

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length)
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [])

  const slide = slides[active]

  return (
    <section className="mx-auto max-w-7xl px-4 py-5 lg:px-8">
      <div className="relative isolate min-h-[220px] overflow-hidden rounded-2xl bg-eme-navy shadow-xl sm:min-h-[260px]">

        {/* Background Images */}
        {slides.map((item, index) => (
          <div
            key={index}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
              active === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `linear-gradient(90deg, rgba(8,35,55,.96) 0%, rgba(8,35,55,.78) 45%, rgba(8,35,55,.12) 100%), url(${item.image})`,
            }}
          />
        ))}

        {/* Content */}
        <div
          key={active}
          className="relative z-10 flex min-h-[220px] items-center px-6 py-6 sm:min-h-[260px] sm:px-10 lg:px-12"
        >
          <div className="max-w-xl animate-[fadeIn_.7s_ease] text-white">

            {/* Eyebrow */}
            <div className="mb-2 flex items-center gap-3">
              <span className="h-[2px] w-7 rounded-full bg-eme-orange" />

              <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-white/90 sm:text-xs">
                {slide.eyebrow}
              </p>
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
              {slide.title}
              <br />
              <span className="text-eme-orange">
                {slide.highlight}
              </span>
            </h2>

            {/* Description */}
            <p className="mt-2 max-w-md text-xs leading-5 text-white/85 sm:text-sm sm:leading-6">
              {slide.description}
            </p>

            {/* Benefits */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-white/90 sm:gap-x-5 sm:text-xs">
              <span className="flex items-center gap-1.5">
                <CarFront size={16} className="text-eme-orange" />
                Reliable Vehicles
              </span>

              <span className="hidden h-4 w-px bg-white/30 sm:block" />

              <span className="flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-eme-orange" />
                Safe & Comfortable
              </span>

              <span className="hidden h-4 w-px bg-white/30 sm:block" />

              <span className="flex items-center gap-1.5">
                <Headset size={16} className="text-eme-orange" />
                24/7 Support
              </span>
            </div>

            {/* CTA Button */}
            <a
              href="#booking"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-eme-orange px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-orange-900/20 transition-all duration-300 hover:-translate-y-1 hover:bg-orange-600 hover:shadow-xl sm:text-sm"
            >
              {slide.button}
              <ArrowRight size={15} />
            </a>

          </div>
        </div>

        {/* Previous Button */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-2 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-eme-navy shadow-lg transition hover:bg-eme-orange hover:text-white sm:left-4 sm:h-10 sm:w-10"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Next Button */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-2 top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-eme-navy shadow-lg transition hover:bg-eme-orange hover:text-white sm:right-4 sm:h-10 sm:w-10"
        >
          <ChevronRight size={20} />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                active === index
                  ? 'w-6 bg-eme-orange'
                  : 'w-2 bg-white/80 hover:bg-white'
              }`}
            />
          ))}
        </div>

        {/* Slide Counter */}
        <div className="absolute bottom-3 right-4 z-20 hidden text-[11px] font-bold text-white/90 sm:block">
          0{active + 1} / 0{slides.length}
        </div>

      </div>
    </section>
  )
}
