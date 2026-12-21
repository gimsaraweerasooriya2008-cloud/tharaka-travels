import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import api, { payload } from '../../admin/api'
import { imageUrl } from '../../utils/media'
import SectionHeading from './SectionHeading'

const imageSrc = (value) => imageUrl(value, 'destination')

const listFrom = (response) => {
  const result = payload(response)
  if (Array.isArray(result)) return result
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result?.data?.data)) return result.data.data
  return []
}

export default function DestinationsSection() {
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get('/destinations')
      .then((response) => {
        if (active) setDestinations(listFrom(response))
      })
      .catch((err) => {
        console.error('Failed to load destinations:', err.response?.data || err.message)
        if (active) setError('Unable to load destinations from the server.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section id="destinations" className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <SectionHeading eyebrow="Explore Sri Lanka With THARAKA" title="Popular Destinations" action="View All Destinations" />
      {loading && <p className="py-8 text-center text-sm text-slate-500">Loading destinations...</p>}
      {!loading && error && <p className="py-8 text-center text-sm text-rose-600">{error}</p>}
      {!loading && !error && destinations.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No destinations have been published yet.</p>}
      {!loading && !error && destinations.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {destinations.map((destination, index) => (
            <a key={destination.id ?? destination.slug ?? destination.name ?? index} href="#booking" className="group relative h-36 overflow-hidden rounded-xl bg-slate-200 sm:h-44">
              {(destination.image_url || destination.image) ? (
                <img src={imageSrc(destination.image_url || destination.image)} alt={destination.name || 'Travel destination'} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/destination-placeholder.svg' }} />
              ) : <img loading="lazy" decoding="async" src="/images/destination-placeholder.svg" alt="Destination image placeholder" className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3 text-white">
                <span className="text-sm font-extrabold">{destination.name || destination.title || 'Destination'}</span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-eme-orange"><ArrowRight size={14} /></span>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
