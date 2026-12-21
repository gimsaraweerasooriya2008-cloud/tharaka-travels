import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, CarFront, CalendarDays, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import api, { payload } from '../../admin/api'
import { imageUrl } from '../../utils/media'
import SectionHeading from './SectionHeading'
import { useCurrency } from '../../context/CurrencyContext'

const listFrom = (response) => {
  const result = payload(response)
  if (Array.isArray(result)) return result
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result?.data?.data)) return result.data.data
  return []
}
const imageSrc = (value) => imageUrl(value, 'tour')

export default function PackagesSection() {
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { formatMoney } = useCurrency()
  const carouselRef = useRef(null)
  const scrollCarousel = (direction) => carouselRef.current?.scrollBy({ left: direction * (carouselRef.current.clientWidth * 0.85), behavior: 'smooth' })
  useEffect(() => {
    let active = true
    api.get('/packages')
      .then((response) => { if (active) setTours(listFrom(response)) })
      .catch((err) => {
        console.error('Failed to load transport tours:', err.response?.data || err.message)
        if (active) setError('Unable to load transport tours from the server.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section id="packages" className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <SectionHeading eyebrow="Transport-Only Tours" title="Explore Sri Lanka with a Private Driver" description="Flexible itineraries with a vehicle, local driver and route support. Accommodation and hotel bookings are arranged by guests." action="View All Tours" href="/tours" />
      {loading && <p className="py-8 text-center text-sm text-slate-500">Loading tours...</p>}
      {!loading && error && <p className="py-8 text-center text-sm text-rose-600">{error}</p>}
      {!loading && !error && tours.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No transport tours have been published yet.</p>}
      {!loading && !error && tours.length > 0 && (
        <>
        <div className="mb-3 flex justify-end gap-2">
          <button type="button" onClick={() => scrollCarousel(-1)} aria-label="Previous tour packages" className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-eme-navy shadow-sm hover:bg-eme-navy hover:text-white"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => scrollCarousel(1)} aria-label="Next tour packages" className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-eme-navy shadow-sm hover:bg-eme-navy hover:text-white"><ChevronRight size={18} /></button>
        </div>
        <div ref={carouselRef} className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4">
          {tours.map((tour, index) => {
            const name = tour.name || tour.title || 'Custom transport tour'
            const location = tour.locations?.length ? tour.locations.map((item) => item.name).slice(0, 2).join(' · ') : tour.short_description || tour.description || 'Explore Sri Lanka'
            const days = tour.duration_days ? `${tour.duration_days} ${Number(tour.duration_days) === 1 ? 'day' : 'days'}` : tour.days || tour.duration || tour.duration_label || 'Flexible itinerary'
            const firstLocation = tour.locations?.find((item) => item.image_urls?.length || item.image_url)
            const image = tour.cover_image || tour.image_url || tour.image || firstLocation?.image_urls?.[0] || firstLocation?.image_url
            const price = tour.price_from ?? tour.price ?? tour.base_price ?? tour.starting_price
            return (
              <article key={tour.id ?? tour.slug ?? `${name}-${index}`} className="group w-[82%] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]">
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  {tour.category && <span className="absolute left-3 top-3 z-10 rounded-full bg-white/95 px-3 py-1 text-[18px] font-bold capitalize text-eme-navy">{String(tour.category).replaceAll('_', ' ')}</span>}
                  {image ? <img src={imageSrc(image)} alt={name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/tour-placeholder.svg' }} /> : <img loading="lazy" decoding="async" src="/images/tour-placeholder.svg" alt="Tour image placeholder" className="h-full w-full object-cover" />}
                  <span className="absolute right-3 top-3 rounded-full bg-eme-navy px-3 py-1 text-[18px] font-extrabold text-white">{days}</span>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-extrabold text-eme-navy">{name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-[13px] text-slate-500"><MapPin size={12} className="text-eme-orange" />{location}</p>
                  <div className="mt-3 flex items-center gap-3 text-slate-500"><CarFront size={14} /><CalendarDays size={14} /><span className="text-[18px]">Vehicle + driver</span></div>
                  <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
                    <p className="text-[18px] text-slate-500"><b className="block text-sm text-eme-navy">{formatMoney(price)}</b></p>
                    <Link to={`/tours/${tour.slug}`} aria-label={`View ${name}`} className="grid h-8 w-8 place-items-center rounded-full bg-eme-orange text-white hover:bg-eme-navy"><ArrowRight size={15} /></Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
        <div className="mt-3 text-center sm:hidden"><Link to="/tours" className="text-xs font-extrabold text-eme-navy underline decoration-eme-orange underline-offset-4">View all tour packages</Link></div>
        </>
      )}
    </section>
  )
}
