import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Users, Luggage } from 'lucide-react'
import api, { payload } from '../admin/api'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import PageBanner from '../components/layout/PageBanner'
import heroBanner from '../assets/hero-sri-lanka.webp'
import { imageUrl, imagePlaceholder } from '../utils/media'
import { useCurrency } from '../context/CurrencyContext'

const PAGE_SIZE = 8
const normalizeVehicles = (response) => {
  const result = payload(response)
  const rows = Array.isArray(result) ? result
    : Array.isArray(result?.data) ? result.data
    : Array.isArray(result?.data?.data) ? result.data.data : []
  if (rows.some((row) => Array.isArray(row?.vehicles))) {
    return rows.flatMap((category) => (category.vehicles || []).map((vehicle) => ({
      ...vehicle,
      category: vehicle.category || {
        id: category.id,
        name: category.name,
        description: category.description,
        passenger_capacity: category.passenger_capacity ?? category.capacity,
        capacity: category.capacity,
        luggage_capacity: category.luggage_capacity,
      },
      passenger_capacity: vehicle.passenger_capacity ?? category.passenger_capacity ?? category.capacity,
      luggage_capacity: vehicle.luggage_capacity ?? category.luggage_capacity,
      image_url: vehicle.image_url || vehicle.image || category.image_url || category.image,
    })))
  }
  return rows
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const { formatMoney } = useCurrency()

  useEffect(() => {
    let active = true
    api.get('/vehicles')
      .then((response) => { if (active) setVehicles(normalizeVehicles(response)) })
      .catch((err) => {
        console.error('Unable to load vehicles', err.response?.data || err.message)
        if (active) setError('We could not load vehicles right now. Please try again shortly.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const pageCount = Math.max(1, Math.ceil(vehicles.length / PAGE_SIZE))
  const pageVehicles = useMemo(() => vehicles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [vehicles, page])

  return <>
    <Header />
    <main className="min-h-screen bg-[#fffdfa]">
      <PageBanner eyebrow="Travel comfortably" title="Choose the right vehicle for your journey." description="Comfortable, well-maintained vehicles with experienced local drivers for airport transfers, point-to-point travel and private tours across Sri Lanka." image={heroBanner} position="center 55%" />
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-eme-navy hover:text-eme-orange"><ArrowLeft size={16} /> Back to home</Link>
        {loading && <p className="py-16 text-center text-sm text-slate-500">Loading vehicles…</p>}
        {!loading && error && <p className="rounded-xl bg-rose-50 p-5 text-sm text-rose-700">{error}</p>}
        {!loading && !error && vehicles.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">No vehicles are currently available.</div>}
        {!loading && !error && vehicles.length > 0 && <>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">Showing {Math.min(vehicles.length, (page - 1) * PAGE_SIZE + 1)}–{Math.min(vehicles.length, page * PAGE_SIZE)} of {vehicles.length} vehicles</p>
            <p className="text-xs text-slate-500">Page {page} of {pageCount}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pageVehicles.map((vehicle, index) => {
              const name = vehicle.name || vehicle.model || vehicle.category?.name || 'Vehicle'
              const image = vehicle.image_url || vehicle.image || vehicle.images?.[0]?.image_url || vehicle.images?.[0]?.url
              const capacity = vehicle.category?.passenger_capacity ?? vehicle.passenger_capacity ?? vehicle.capacity ?? vehicle.passengers
              const luggage = vehicle.luggage_capacity ?? vehicle.luggageCapacity ?? vehicle.luggage
              const price = vehicle.base_price ?? vehicle.starting_price ?? vehicle.price
              return <article key={vehicle.id ?? `${name}-${index}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex h-48 items-center justify-center bg-slate-100">
                  <img src={imageUrl(image, 'vehicle')} alt={name} loading="lazy" className="h-full w-full object-contain p-4" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = imagePlaceholder('vehicle') }} />
                </div>
                <div className="p-5">
                  <p className="text-[18px] font-extrabold uppercase tracking-wider text-eme-orange">{typeof vehicle.category === 'object' ? vehicle.category?.name : vehicle.category || vehicle.vehicle_category?.name || 'THARAKA TRAVELS Fleet'}</p>
                  <h2 className="mt-1 text-lg font-extrabold text-eme-navy">{name}</h2>
                  <p className="mt-2 line-clamp-3 min-h-12 text-xs leading-5 text-slate-500">{vehicle.category?.description || vehicle.description || vehicle.features || 'Comfortable transport for your journey around Sri Lanka.'}</p>
                  <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    <span className="flex items-center gap-2"><Users size={14} className="text-eme-orange" />{capacity != null ? `${capacity} passengers` : 'Capacity on request'}</span>
                    <span className="flex items-center gap-2"><Luggage size={14} className="text-eme-orange" />{luggage != null ? `${luggage} bags` : 'Luggage on request'}</span>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                    <div><span className="text-[18px] text-slate-400">Indicative price</span><strong className="block text-sm text-eme-navy">{formatMoney(price)}</strong></div>
                    <Link to="/#booking" className="inline-flex items-center gap-2 rounded-lg bg-eme-orange px-3 py-2.5 text-xs font-extrabold text-white hover:bg-orange-600">Get a quote <ArrowRight size={14} /></Link>
                  </div>
                </div>
              </article>
            })}
          </div>
          {pageCount > 1 && <nav aria-label="Vehicle pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <button disabled={page === 1} onClick={() => { setPage((value) => Math.max(1, value - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold disabled:opacity-40"><ChevronLeft size={16} /> Previous</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} onClick={() => { setPage(number); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-current={page === number ? 'page' : undefined} className={`h-10 min-w-10 rounded-lg px-3 text-sm font-bold ${page === number ? 'bg-eme-navy text-white' : 'border border-slate-200 bg-white text-eme-navy hover:border-eme-orange'}`}>{number}</button>)}
            <button disabled={page === pageCount} onClick={() => { setPage((value) => Math.min(pageCount, value + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold disabled:opacity-40">Next <ChevronRight size={16} /></button>
          </nav>}
        </>}
      </section>
    </main>
    <Footer />
  </>
}
