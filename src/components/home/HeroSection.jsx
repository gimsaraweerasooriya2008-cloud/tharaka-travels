import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import heroImage from '../../assets/1.webp'
import beachImage from '../../assets/beach-lighthouse.webp'
import BookingWidget from '../booking/BookingWidget'
import cultureImage from '../../assets/hero-sri-lanka.webp'

const slides = [
  {
    image: heroImage,
    eyebrow: 'Discover Sri Lanka',
    title: <>
      Private Transfers
      <br />
      <span className="text-orange-400">& Chauffeur Services</span>
    </>,
    text: 'Enjoy comfortable rides and trusted private transport across Sri Lanka.',
    position: 'center 53%'
  },
  {
    image: beachImage,
    eyebrow: 'Discover the coastline',
    title: <>
      Airport Transfers
      <br />
      <span className="text-orange-400">& Coastal Getaways</span>
    </>,
    text: 'Travel in comfort with your own vehicle and professional local driver.',
    position: 'center 55%'
  },
  {
    image: cultureImage,
    eyebrow: 'Your journey starts here',
    title: <>
      Explore Sri Lanka
      <br />
      <span className="text-orange-400">Your Way</span>
    </>,
    text: 'From city rides to scenic tours, discover Sri Lanka with THARAKA TRAVELS.',
    position: 'center 45%'
  },
]

export default function HeroSection({ onSearch }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500)
    return () => window.clearInterval(timer)
  }, [])
  const slide = slides[active]
  const move = (direction) => setActive((current) => (current + direction + slides.length) % slides.length)

  return <section id="home" className="relative isolate pb-9 pt-0 sm:pb-12">
    <div className="absolute inset-x-0 top-0 -z-20 h-[610px] bg-eme-navy sm:h-[660px] lg:h-[700px]" />
    <div className="absolute inset-x-0 top-0 -z-10 h-[610px] overflow-hidden sm:h-[660px] lg:h-[700px]">
      <img
        key={active}
        src={slide.image}
        alt=""
        aria-hidden="true"
        fetchPriority={active === 0 ? 'high' : 'auto'}
        loading={active === 0 ? 'eager' : 'lazy'}
        decoding="async"
        width="1920"
        height="640"
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
        style={{ objectPosition: slide.position }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,31,49,.92)_0%,rgba(7,31,49,.82)_43%,rgba(7,31,49,.65)_100%)]" />
    </div>
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="relative grid min-h-[365px] items-center pb-12 pt-12 sm:min-h-[390px] lg:min-h-[430px] lg:grid-cols-[1fr_.42fr]">
        <div key={active} className="max-w-3xl animate-[fadeIn_.6s_ease-out] text-white">
         <p className="mb-4 text-[12px] font-extrabold uppercase tracking-[.25em] text-orange-300 sm:text-xs sm:tracking-[.32em] lg:text-[18px]">
  {slide.eyebrow}
</p>
       <h3 className="max-w-6xl text-lg font-extrabold leading-[1.15] tracking-tight sm:text-2xl md:text-3xl lg:text-5xl xl:text-6xl">
            {slide.title}
          </h3>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 sm:text-base">{slide.text}</p>
         
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/90"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-orange-300"/> Trusted local drivers</span><span className="flex items-center gap-2"><Sparkles size={16} className="text-orange-300"/> Flexible itineraries</span></div>
        </div>
        <div className="absolute bottom-8 right-0 hidden items-center gap-3 lg:flex">
          <span className="mr-2 text-xs font-bold tracking-[.18em] text-white/80">0{active + 1} <span className="text-white/45">/ 0{slides.length}</span></span>
          <button type="button" onClick={() => move(-1)} aria-label="Previous hero slide" className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-eme-navy"><ChevronLeft size={19}/></button>
          <button type="button" onClick={() => move(1)} aria-label="Next hero slide" className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-eme-navy"><ChevronRight size={19}/></button>
        </div>
        <div className="absolute bottom-8 left-0 flex gap-2 lg:hidden">{slides.map((_, index) => <button key={index} onClick={() => setActive(index)} aria-label={`Go to slide ${index + 1}`} className={`h-1.5 rounded-full transition-all ${active === index ? 'w-8 bg-eme-orange' : 'w-4 bg-white/60'}`} />)}</div>
      </div>
      <div id="booking" className="relative z-10 -mt-2 scroll-mt-24"><BookingWidget onSearch={onSearch}/></div>
    </div>
  </section>
}
