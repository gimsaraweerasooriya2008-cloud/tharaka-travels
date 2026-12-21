import { useEffect, useRef, useState } from 'react'
import roomImage from '../../assets/gallery1.webp'
import hotelNightImage from '../../assets/gallery2.webp'
import hotelGardenImage from '../../assets/gallery3.webp'
import api, { payload } from '../../admin/api'
import { imageUrl } from '../../utils/media'
import { Link } from 'react-router-dom'
import { CalendarCheck, ArrowRight } from 'lucide-react'

const fallbackImages = [
  { image: roomImage, title: 'Comfortable Accommodation' },
  { image: hotelNightImage, title: 'Beautiful Hotel Experience' },
  { image: hotelGardenImage, title: 'Relaxing Surroundings' },
]

export default function TourGallerySection() {
  const viewportRef = useRef(null)
  const measureRef = useRef(null)
  const [galleryImages, setGalleryImages] = useState(fallbackImages)
  const [repeatCount, setRepeatCount] = useState(3)
  const [duration, setDuration] = useState(30)

  useEffect(() => {
    let active = true
    api.get('/gallery')
      .then(response => {
        const data = payload(response)
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
        if (active && list.length) {
          setGalleryImages(list.map((item, index) => ({
            image: imageUrl(item.image_url, 'generic'),
            title: `THARAKA TRAVELS memory ${index + 1}`,
          })))
        }
      })
      .catch(() => {
        // Keep the bundled sample images available if the gallery endpoint is offline.
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const updateLayout = () => {
      const viewportWidth = viewportRef.current?.clientWidth || 0
      const groupWidth = measureRef.current?.getBoundingClientRect().width || 0
      if (!viewportWidth || !groupWidth) return
      const copies = Math.max(2, Math.ceil((viewportWidth * 2) / groupWidth) + 1)
      setRepeatCount(copies)
      setDuration(Math.max(24, Math.round((groupWidth * copies) / 35)))
    }

    updateLayout()
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateLayout)
      : null
    if (viewportRef.current) observer?.observe(viewportRef.current)
    if (measureRef.current) observer?.observe(measureRef.current)
    window.addEventListener('resize', updateLayout)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateLayout)
    }
  }, [galleryImages])

  const renderImages = (group, copies = 1) =>
    Array.from({ length: copies }, (_, copyIndex) =>
      galleryImages.map((item, index) => (
        <div
          key={`${group}-${copyIndex}-${index}`}
          className="group relative h-48 w-64 shrink-0 overflow-hidden rounded-xl bg-slate-200 shadow-md sm:h-60 sm:w-80 lg:h-64 lg:w-96"
        >
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </div>
      )),
    )

  return (
    <section className="overflow-hidden py-12 sm:py-16">
      <div className="mx-auto mb-8 max-w-7xl px-5 sm:px-8">
        <div className="mb-3 flex items-center gap-3">
          <span className="h-[2px] w-8 bg-eme-orange" />
          <p className="text-[11px] font-extrabold uppercase tracking-[.22em] text-eme-navy">Our Gallery</p>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-eme-navy sm:text-4xl">
          Explore <span className="text-eme-orange">Our</span> Memories
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
          Discover beautiful places and memorable experiences from our journeys.
        </p>
      </div>

      <div ref={viewportRef} className="relative w-full overflow-hidden">
        <div ref={measureRef} className="invisible pointer-events-none absolute left-0 top-0 flex w-max gap-4" aria-hidden="true">
          {renderImages('measure')}
        </div>
        <div className="tour-gallery-track flex w-max gap-4" style={{ '--gallery-duration': `${duration}s` }}>
          <div className="flex w-max shrink-0 gap-4">{renderImages('first', repeatCount)}</div>
          <div className="flex w-max shrink-0 gap-4" aria-hidden="true">{renderImages('second', repeatCount)}</div>
        </div>
      </div>

      



<div className="mx-auto mt-20 max-w-7xl px-5 text-center sm:px-8">
  <h3 className="text-xl font-extrabold tracking-tight text-[#123B5D] sm:text-2xl">
    Ready to Start{" "}
    <span className="text-[#C9A227]">Your Journey?</span>
  </h3>

  <p className="mt-2 text-sm text-slate-600">
    Get the best travel services across Sri Lanka.
  </p>

  <div className="mt-5 flex justify-center">
    <Link
      to="/#booking"
      onClick={(event) => {
        if (window.location.pathname === "/") {
          event.preventDefault();

          if (window.location.hash !== "#booking") {
            window.history.pushState(
              null,
              "",
              "/#booking"
            );
          }

          document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-eme-orange px-7 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-orange-600"
    >
      Book Your Trip Now
      <ArrowRight size={17} />
    </Link>
  </div>
</div>



      <style>{`
        .tour-gallery-track { animation: tour-gallery-scroll var(--gallery-duration) linear infinite; will-change: transform; }
        .tour-gallery-track:hover { animation-play-state: paused; }
        @keyframes tour-gallery-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .tour-gallery-track { animation-play-state: paused; } }
      `}</style>
    </section>
  )
}
