import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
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
const imageSrc = (value) => imageUrl(value, 'generic')

export default function RoutesSection() {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { formatFrom } = useCurrency()
  useEffect(() => {
    let active = true
    api.get('/routes')
      .then((response) => { if (active) setRoutes(listFrom(response)) })
      .catch((err) => {
        console.error('Failed to load routes:', err.response?.data || err.message)
        if (active) setError('Unable to load routes from the server.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section id="routes" className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <SectionHeading eyebrow="Popular Routes" title="Most Requested Transfers" action="View All Routes" />
      {loading && <p className="py-8 text-center text-sm text-slate-500">Loading routes...</p>}
      {!loading && error && <p className="py-8 text-center text-sm text-rose-600">{error}</p>}
      {!loading && !error && routes.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No routes are currently available.</p>}
      {!loading && !error && routes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {routes.map((route, index) => {
            const from = route.from || route.origin || route.pickup_location || route.pickup || route.from_location || 'Pickup'
            const to = route.to || route.destination || route.dropoff_location || route.dropoff || route.to_location || 'Destination'
            const price = route.price ?? route.base_price ?? route.amount ?? route.one_way_price
            const image = route.image_url || route.image
            return (
              <a href="#booking" key={route.id ?? `${from}-${to}-${index}`} className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative h-36 overflow-hidden bg-slate-100 sm:h-32">
                  {image ? <img loading="lazy" decoding="async" src={imageSrc(image)} alt={route.name || `${from} to ${to}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/generic-placeholder.svg' }} /> : <img loading="lazy" decoding="async" src="/images/generic-placeholder.svg" alt="Route image placeholder" className="h-full w-full object-cover" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
                </div>
                <div className="flex items-center justify-between p-3">
                  <div>
                    <p className="text-xs font-extrabold text-eme-navy">{from} <span className="text-eme-orange">→</span> {to}</p>
                    <p className="mt-1 text-[13px] text-slate-500">From <b className="text-eme-orange">{formatFrom(price, 'USD')}</b></p>
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-eme-orange text-white transition group-hover:rotate-[-35deg]"><ArrowRight size={16} /></span>
                </div>
              </a>
            )
          })}
        </div>
      )}
    </section>
  )
}
