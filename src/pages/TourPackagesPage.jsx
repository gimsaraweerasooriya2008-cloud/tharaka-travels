import { useEffect, useMemo, useState } from 'react'

import { Link, useLocation, useNavigate } from 'react-router-dom'

import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, ChevronDown, ChevronUp, MapPin } from 'lucide-react'

import api, { payload } from '../admin/api'
import { imageUrl } from '../utils/media'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'

import Header from '../components/layout/Header'
import { useCurrency } from '../context/CurrencyContext'

import Footer from '../components/layout/Footer'
import PageBanner from '../components/layout/PageBanner'
import heroBanner from '../assets/hero-sri-lanka.webp'



const CATEGORIES = [{ value: 'all', label: 'All tours' }]
const categoryLabel = (value = '') =>
  CATEGORIES.find((item) => item.value === value)?.label ||
  String(value).replaceAll('_', ' ')

const imageUrlLocal = (value) => imageUrl(value, 'tour')

const isValidBookingEmail = (value) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(String(value || '').trim())

const unwrap = (response) => payload(response)

const listFrom = (response) => {

  const result = unwrap(response)

  if (Array.isArray(result)) return { data: result, current_page: 1, last_page: 1 }

  if (Array.isArray(result?.data)) return result

  if (Array.isArray(result?.data?.data)) return result.data

  return { data: [], current_page: 1, last_page: 1 }

}



function TourList() {

  const { formatMoney } = useCurrency()
  const location = useLocation()
  const [categories, setCategories] = useState(CATEGORIES)
  const [category, setCategory] = useState(new URLSearchParams(location.search).get('category') || 'all')

  const [page, setPage] = useState(1)

  const [tours, setTours] = useState([])

  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')



  useEffect(() => {
    let active = true
    api.get('/tour-categories').then(response => {
      if (!active) return
      const list = unwrap(response)
      const data = Array.isArray(list) ? list : Array.isArray(list?.data) ? list.data : []
      setCategories([{ value: 'all', label: 'All tours' }, ...data.map(item => ({ value: item.slug, label: item.name }))])
    }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    setCategory(new URLSearchParams(location.search).get('category') || 'all')
    setPage(1)
  }, [location.search])

  useEffect(() => {

    let active = true

    api.get('/packages', { params: { page, ...(category !== 'all' ? { category } : {}) } })

      .then((response) => {

        if (!active) return

        const result = listFrom(response)

        setTours(result.data || [])

        setMeta({ current_page: result.current_page || page, last_page: result.last_page || 1 })

      })

      .catch((err) => {

        if (active) setError(err.response?.data?.message || 'Unable to load tour packages.')

      })

      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }

  }, [category, page])



  const changeCategory = (value) => { setCategory(value); setPage(1) }



  return (

    <>

      <Header />

      <main className="min-h-screen bg-[#fffdfa]">

        <PageBanner eyebrow="Curated Sri Lankan Journeys" title="Find a tour that feels like yours." description="Discover cultural heritage, cool hill-country escapes, beaches and nature tours. Every package includes a transport-focused itinerary; accommodation is arranged by the traveller." image={heroBanner} position="center 48%" />



        <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

          <div className="mb-7 flex flex-wrap gap-2">

            {categories.map((item) => (

              <button key={item.value} onClick={() => changeCategory(item.value)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${category === item.value ? 'bg-[#123b5d] text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-[#123b5d]'}`}>

                {item.label}

              </button>

            ))}

          </div>



          {loading && <p className="py-16 text-center text-sm text-slate-500">Loading tour packages…</p>}

          {!loading && error && <p className="rounded-xl bg-rose-50 p-5 text-sm text-rose-700">{error}</p>}

          {!loading && !error && tours.length === 0 && <p className="py-16 text-center text-sm text-slate-500">No published packages in this category yet.</p>}



          {!loading && !error && tours.length > 0 && (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {tours.map((tour) => (

                <article key={tour.id} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">

                  <Link to={`/tours/${tour.slug}`} className="block">

                    <div className="relative h-56 overflow-hidden bg-slate-100">

                      {(tour.cover_image || tour.locations?.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || tour.locations?.find(loc => loc.image_url)?.image_url) ? <img loading="lazy" decoding="async" src={imageUrlLocal(tour.cover_image || tour.locations?.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || tour.locations?.find(loc => loc.image_url)?.image_url)} alt={tour.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22450%22 viewBox=%220 0 800 450%22%3E%3Crect width=%22800%22 height=%22450%22 fill=%22%23f1f5f9%22/%3E%3Ctext x=%22400%22 y=%22225%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%2364758b%22 font-family=%22Arial%22 font-size=%2224%22%3ETour image unavailable%3C/text%3E%3C/svg%3E'
                        }} /> : <div className="grid h-full place-items-center text-sm text-slate-400">Tour image coming soon</div>}

                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold capitalize text-[#123b5d]">{tour.tour_category?.name || tour.tourCategory?.name || categoryLabel(tour.category)}</span>

                    </div>

                    <div className="p-5">

                      <h2 className="text-xl font-extrabold text-[#123b5d]">{tour.name}</h2>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{tour.short_description || tour.description || 'Explore Sri Lanka with a flexible transport itinerary.'}</p>

                      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">

                        <span className="flex items-center gap-1.5"><CalendarDays size={15} className="text-orange-500" />{tour.duration_days} {Number(tour.duration_days) === 1 ? 'day' : 'days'}</span>

                        <span className="flex items-center gap-1.5"><MapPin size={15} className="text-orange-500" />{tour.locations_count ?? tour.locations?.length ?? 0} locations</span>

                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                        <div><span className="block text-xs text-slate-400">Transport from</span><strong className="text-lg text-orange-600">{formatMoney(tour.price_from)}</strong></div>

                        <span className="grid h-10 w-10 place-items-center rounded-full bg-orange-500 text-white transition group-hover:bg-[#123b5d]"><ArrowRight size={18} /></span>

                      </div>

                    </div>

                  </Link>

                </article>

              ))}

            </div>

          )}



          {!loading && !error && meta.last_page > 1 && (

            <nav aria-label="Tour package pagination" className="mt-10 flex items-center justify-center gap-3">

              <button disabled={page <= 1} onClick={() => { setPage((v) => Math.max(1, v - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button>

              <span className="text-sm text-slate-500">Page {meta.current_page} of {meta.last_page}</span>

              <button disabled={page >= meta.last_page} onClick={() => { setPage((v) => Math.min(meta.last_page, v + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button>

            </nav>

          )}

        </section>

      <style>{`
        .tour-phone-input { display: flex; width: 100%; min-width: 0; max-width: 100%; box-sizing: border-box; }
        .tour-phone-input .PhoneInputCountry { flex: 0 0 auto; min-width: 0; }
        .tour-phone-input .PhoneInputInput { flex: 1 1 0%; width: 1%; min-width: 0; max-width: 100%; box-sizing: border-box; }
        .tour-phone-input input { min-width: 0; max-width: 100%; }
      `}</style>

      </main>

      <Footer />

    </>

  )

}



function TourDetail({ slug }) {

  const { currency, formatMoney } = useCurrency()
  const navigate = useNavigate()

  const [tour, setTour] = useState(null)

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [expanded, setExpanded] = useState({})

  const [bookingOpen, setBookingOpen] = useState(false)

  const [booking, setBooking] = useState({ name: '', email: '', phone: '', start_date: '', end_date: '', adults: 2, children: 0, notes: '' })

  const [bookingBusy, setBookingBusy] = useState(false)

  const [bookingMessage, setBookingMessage] = useState('')

  const [bookingError, setBookingError] = useState('')



  // Set unique SEO metadata for each published tour detail page.
  useEffect(() => {
    if (!tour) return undefined

    const siteUrl = (import.meta.env.VITE_SITE_URL || '').replace(/\\/+$/, '')
    const canonicalUrl = siteUrl ? `${siteUrl}/tours/${encodeURIComponent(tour.slug || slug)}` : ''
    const title = `${tour.name} | Sri Lanka Tour Package - THARAKA TRAVELS`
    const description = String(
      tour.short_description || tour.description ||
      `Explore ${tour.name} with private transport from THARAKA TRAVELS in Sri Lanka.`
    ).replace(/\\s+/g, ' ').trim().slice(0, 300)

    document.title = title

    const setMeta = (selector, attribute, key, content) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }

    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow')
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website')
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'THARAKA TRAVELS')
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary')
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = canonicalUrl

    const schemaId = 'eme-tour-jsonld'
    document.getElementById(schemaId)?.remove()
    const schema = document.createElement('script')
    schema.id = schemaId
    schema.type = 'application/ld+json'
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name: tour.name,
      description,
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      touristType: 'Private transport tour',
      provider: {
        '@type': 'TravelAgency',
        name: 'THARAKA TRAVELS',
      },
    })
    document.head.appendChild(schema)

    return () => {
      document.getElementById(schemaId)?.remove()
    }
  }, [tour, slug])

  useEffect(() => {

    let active = true

    api.get(`/packages/${slug}`)

      .then((response) => { if (active) setTour(unwrap(response)) })

      .catch((err) => { if (active) setError(err.response?.data?.message || 'Unable to load this package.') })

      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }

  }, [slug])



  const locations = useMemo(() => tour?.locations || [], [tour])

  const firstLocation = locations[0]?.name || 'Sri Lanka'

  const lastLocation = locations[locations.length - 1]?.name || firstLocation

  const setField = (key, value) => setBooking((current) => ({ ...current, [key]: value }))
  const emailInvalid = booking.email.trim().length > 0 && !isValidBookingEmail(booking.email)



  async function submitBooking(event) {

    event.preventDefault()

    if (!isValidBookingEmail(booking.email)) {
      setBookingError('Please enter a valid email address (for example, name@example.com).')
      return
    }
    if (!booking.phone || !isValidPhoneNumber(booking.phone)) {
      setBookingError('Please enter a valid phone number for the selected country.')
      return
    }

    setBookingBusy(true)

    setBookingError('')

    setBookingMessage('')

    const startDate = booking.start_date

    const endDate = booking.end_date || startDate

    try {

      const response = await api.post('/bookings', {

        trip_type: 'custom_tour',

        tour_package_id: tour.id,

        pickup_location: firstLocation,

        dropoff_location: lastLocation,

        destination_stops: locations.map((location) => location.name),

        travel_at: `${startDate}T09:00:00`,

        start_date: startDate,

        end_date: endDate,

        adults: Number(booking.adults),

        children: Number(booking.children),

        passengers: Number(booking.adults) + Number(booking.children),

        luggage: 0,

        base_amount_lkr: tour.price_from ?? null,

        currency,

        name: booking.name,

        email: booking.email,

        phone: booking.phone,


        special_requirements: [booking.notes, `Tour package: ${tour.name}`].filter(Boolean).join('\n'),

      })

      const result = unwrap(response)

      setBookingMessage(`Tour request received${result?.reference_no ? ` — reference ${result.reference_no}` : ''}. Your request has been saved as a pending booking. Our team will contact you to confirm availability and the final transport quotation.`)

      setBooking({ name: '', email: '', phone: '', start_date: '', end_date: '', adults: 2, children: 0, notes: '' })

    } catch (err) {

      setBookingError(err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(' ') : (err.response?.data?.message || 'Unable to submit booking. Please check the details and try again.'))

    } finally {

      setBookingBusy(false)

    }

  }



  return (

    <>

      <Header />

      <main className="min-h-screen bg-[#fffdfa]">

        {loading && <p className="mx-auto max-w-6xl px-5 py-20 text-center text-sm text-slate-500">Loading tour details…</p>}

        {!loading && error && <div className="mx-auto max-w-6xl px-5 py-20"><p className="text-rose-700">{error}</p><button onClick={() => navigate('/tours')} className="mt-4 text-sm font-bold text-orange-600">← All tours</button></div>}

        {!loading && !error && tour && (

          <>

           

            <PageBanner
              eyebrow={tour.tour_category?.name || tour.tourCategory?.name || categoryLabel(tour.category)}
              title={tour.name}
              description={tour.description || tour.short_description}
              image={heroBanner}
              position="center 48%"
            />
 <div className="mx-auto max-w-7xl px-5 pt-6 lg:px-8">

              <button onClick={() => navigate('/tours')} className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#123b5d]"><ArrowLeft size={16} /> All tour packages</button>

            </div>
            <section className="mx-auto max-w-6xl px-5">

              <div className="mt-6 flex flex-wrap items-center justify-center gap-5 bg-[#123b5d] px-5 py-4 text-sm text-white">

                <span className="flex items-center gap-2"><CalendarDays size={17} />Duration: {tour.duration_days} days</span>

                <span className="flex items-center gap-2"><MapPin size={17} />{locations.length} itinerary locations</span>

                <span className="flex items-center gap-2"><CheckCircle2 size={17} />Private transport focus</span>

              </div>

              {/* {(tour.cover_image || locations.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || locations.find(loc => loc.image_url)?.image_url) && <img loading="lazy" decoding="async" src={imageUrlLocal(tour.cover_image || locations.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || locations.find(loc => loc.image_url)?.image_url)} alt={tour.name} className="mt-6 h-64 w-full rounded-xl object-cover sm:h-[430px]" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/tour-placeholder.svg' }} />} */}

            </section>



            <section className="mx-auto max-w-6xl space-y-5 px-5 py-8">

              <div className="flex flex-wrap items-end justify-between gap-3">

                <div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-600">Your journey</p><h2 className="mt-1 text-2xl font-extrabold text-[#123b5d]">Day-by-day itinerary</h2></div>

                <p className="text-sm text-slate-500">Select a day to read details and view its location on the map.</p>

              </div>

              {locations.length === 0 && <p className="rounded-xl bg-slate-100 p-6 text-sm text-slate-600">Itinerary locations have not been added yet. Please contact us for details.</p>}

              {Object.entries(locations.reduce((groups, location) => {

                const dayKey = String(Number(location.day_number || 1))

                if (!groups[dayKey]) groups[dayKey] = []

                groups[dayKey].push(location)

                return groups

              }, {})).sort(([a],[b]) => Number(a)-Number(b)).map(([dayNumber, dayLocations], dayIndex) => {

                const open = expanded[`day-${dayNumber}`] ?? dayIndex === 0

                const nightCount = Math.max(0, ...dayLocations.map(location => Number(location.night_count || 0)))

                return (

                  <article key={`day-${dayNumber}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <button onClick={() => setExpanded(current => ({ ...current, [`day-${dayNumber}`]: !open }))} className="flex w-full items-center justify-between gap-4 bg-slate-100 px-4 py-4 text-left text-sm font-bold uppercase text-[#123b5d]">

                      <span>Day {dayNumber} · {dayLocations.map(location => location.name).join(' | ')}</span>

                      <span className="flex shrink-0 items-center gap-3">{nightCount > 0 && <span className="rounded-full bg-white px-3 py-1 text-xs normal-case">{nightCount} night{nightCount === 1 ? '' : 's'}</span>}{open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</span>

                    </button>

                    {open && <div className="space-y-5 p-4 sm:p-6">

                      {dayLocations.map(location => {

                        const mapQuery = location.latitude != null && location.longitude != null ? `${location.latitude},${location.longitude}` : `${location.name}, ${location.region || 'Sri Lanka'}`

                        let savedImages = location.image_urls
                          if (typeof savedImages === 'string') {
                            try {
                              savedImages = JSON.parse(savedImages)
                            } catch {
                              savedImages = savedImages ? [savedImages] : []
                            }
                          }
                          const images = Array.isArray(savedImages) && savedImages.length
                            ? savedImages
                            : (location.image_url ? [location.image_url] : [])

                        return <div key={location.id} className="grid gap-5 border-b border-slate-100 pb-5 last:border-0 last:pb-0 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">

                          <div>

                            <h3 className="text-lg font-bold text-[#123b5d]">{location.name}</h3>

                            {location.region && <p className="mt-1 text-xs font-semibold text-orange-600">{location.region}</p>}

                            {images.length > 0 && <div className="my-4 grid grid-cols-2 gap-2">{images.map((image, imageIndex) => <img key={`${location.id}-image-${imageIndex}`} src={imageUrlLocal(image)} alt={`${location.name} ${imageIndex + 1}`} loading="lazy" className={`h-36 w-full rounded-lg object-cover ${imageIndex === 0 ? 'col-span-2 h-56' : ''}`} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/tour-placeholder.svg' }} />)}</div>}

                            {location.short_description && <h4 className="mb-2 text-sm font-bold text-slate-700">{location.short_description}</h4>}

                            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">{location.details || 'More itinerary details will be provided by our team.'}</p>

                            {Number(location.night_count || 0) > 0 && <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800">🛏 Overnight stay: {location.night_count} {Number(location.night_count) === 1 ? 'night' : 'nights'}</p>}

                            <button onClick={() => window.open(`https://www\.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`, '_blank', 'noopener,noreferrer')} className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-200 px-4 py-2 text-xs font-bold text-sky-700 hover:bg-sky-50"><MapPin size={14} /> View location map</button>

                          </div>

                          <div className="min-h-[260px] overflow-hidden rounded-lg bg-slate-100"><iframe title={`Map for ${location.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=11&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full min-h-[300px] w-full border-0" /></div>

                        </div>

                      })}

                    </div>}

                  </article>

                )

              })}

            </section>



            <section className="mx-auto max-w-6xl px-5 pb-12">

              <div className="min-w-0 overflow-hidden rounded-2xl bg-slate-100 p-4 sm:p-6 lg:p-8">

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <div className="min-w-0"><h2 className="whitespace-nowrap text-[clamp(15px,4.2vw,20px)] font-bold leading-tight text-[#123b5d]">Plan this journey with THARAKA TRAVELS</h2><p className="mt-2 max-w-2xl text-[13px] leading-[1.5] text-slate-600 sm:text-sm sm:leading-6">Request this transport-focused package. Our team will confirm the vehicle, itinerary and final quotation. Accommodation is arranged by the traveller.</p></div>

                  <div className="shrink-0"><p className="text-xs text-slate-500">Transport from</p><p className="text-2xl font-extrabold text-orange-600">{formatMoney(tour.price_from)}</p><button onClick={() => setBookingOpen((v) => !v)} className="mt-3 rounded-full bg-sky-500 px-6 py-3 text-sm font-bold text-white hover:bg-[#123b5d]">{bookingOpen ? 'Close booking form' : 'Request this tour'}</button></div>

                </div>

                {bookingMessage && <p role="status" aria-live="polite" className="mt-4 min-w-0 break-words rounded-xl bg-emerald-50 p-3 text-[12px] leading-[1.45] text-emerald-800 sm:mt-5 sm:p-4 sm:text-sm sm:leading-6">{bookingMessage}</p>}

                {bookingOpen && (

                  <form onSubmit={submitBooking} className="mt-7 grid w-full min-w-0 grid-cols-1 gap-4 overflow-hidden border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-3">

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">Full name<input required value={booking.name} onChange={(e) => setField('name', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">
                      Email <span className="text-rose-600">*</span>
                      <input
                        required
                        type="text"
                        inputMode="email"
                        autoComplete="email"
                        aria-invalid={emailInvalid}
                        aria-describedby={emailInvalid ? "tour-booking-email-error" : undefined}
                        value={booking.email}
                        onChange={(e) => {
                          setField('email', e.target.value)
                          if (bookingError) setBookingError('')
                        }}
                        className={`mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border bg-white px-3 py-2.5 font-normal outline-none focus:ring-2 ${
                          emailInvalid
                            ? 'border-rose-500 focus:ring-rose-100'
                            : 'border-slate-200 focus:border-sky-400 focus:ring-sky-100'
                        }`}
                        placeholder="name@example.com"
                      />
                      {emailInvalid && (
                        <span id="tour-booking-email-error" role="alert" className="mt-1.5 block text-xs font-medium text-rose-600">
                          Please enter a valid email address, e.g. name@example.com.
                        </span>
                      )}
                    </label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">
                      WhatsApp/Phone Number <span className="text-rose-600">*</span>
                      <PhoneInput
                        international
                        defaultCountry="LK"
                        countryCallingCodeEditable={false}
                        value={booking.phone}
                        required
                        aria-label="International WhatsApp or phone number"
                        onChange={(value) => setField('phone', value || '')}
                        placeholder="Enter phone number"
                        className="tour-phone-input mt-1.5 flex w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"
                      />
                    </label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">Start date <span className="text-rose-600">*</span><input required type="date" min={new Date().toISOString().slice(0, 10)} value={booking.start_date} onChange={(e) => setField('start_date', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">End date<input type="date" min={booking.start_date || new Date().toISOString().slice(0, 10)} value={booking.end_date} onChange={(e) => setField('end_date', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">Adults<input required min="1" max="100" type="number" value={booking.adults} onChange={(e) => setField('adults', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700">Children<input min="0" max="100" type="number" value={booking.children} onChange={(e) => setField('children', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    <label className="block w-full min-w-0 text-sm font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">Notes/special requests<textarea rows="3" value={booking.notes} onChange={(e) => setField('notes', e.target.value)} className="mt-1.5 block w-full min-w-0 max-w-full box-border rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" /></label>

                    {bookingError && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2 lg:col-span-3">{bookingError}</p>}

                    <div className="sm:col-span-2 lg:col-span-3"><button disabled={bookingBusy} className="rounded-full bg-orange-500 px-7 py-3 text-sm font-bold text-white disabled:opacity-50">{bookingBusy ? 'Sending tour request…' : 'Send tour request'}</button></div>

                  </form>

                )}

              </div>

            </section>

          </>

        )}

      </main>

      <Footer />

    </>

  )

}



export default function TourPackagesPage() {

  const location = useLocation()

  const slug = location.pathname.startsWith('/tours/') ? decodeURIComponent(location.pathname.slice('/tours/'.length).split('/')[0]) : ''

  return slug ? <TourDetail key={slug} slug={slug} /> : <TourList />

}
