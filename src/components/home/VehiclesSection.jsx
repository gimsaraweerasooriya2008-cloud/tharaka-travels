
import { useEffect, useState, useRef } from 'react'
import {
  ArrowRight,
  Users,
  Luggage,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api, { payload } from '../../admin/api'
import { imageUrl, imagePlaceholder } from '../../utils/media'

const PLACEHOLDER_IMAGE = imagePlaceholder('vehicle')
const getImageUrl = (image) => imageUrl(image, 'vehicle')

const normalizeVehicles = (response) => {
  const result = payload(response)

  const rows = Array.isArray(result) ? result
    : Array.isArray(result?.data) ? result.data
    : Array.isArray(result?.data?.data) ? result.data.data
    : []

  if (rows.some((row) => Array.isArray(row?.vehicles))) {
    return rows.flatMap((category) =>
      (category.vehicles || []).map((vehicle) => ({
        ...vehicle,
        category: vehicle.category || {
          id: category.id,
          name: category.name,
          description: category.description,
          capacity: category.capacity,
          passenger_capacity: category.passenger_capacity ?? category.capacity,
          luggage_capacity: category.luggage_capacity,
        },
        passenger_capacity:
          vehicle.passenger_capacity ?? category.passenger_capacity ?? category.capacity,
        luggage_capacity:
          vehicle.luggage_capacity ?? category.luggage_capacity,
        image_url:
          vehicle.image_url ||
          vehicle.image ||
          category.image_url ||
          category.image,
      }))
    )
  }

  return rows
}

export default function VehiclesSection({ onChoose }) {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const carouselRef = useRef(null)

  const scrollCarousel = (direction) =>
    carouselRef.current?.scrollBy({
      left: direction * (carouselRef.current.clientWidth * 0.85),
      behavior: 'smooth',
    })

  useEffect(() => {
    let active = true

    const loadVehicles = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/vehicles')
        const list = normalizeVehicles(response)

        console.log('Vehicles API response:', response.data)
        console.log('Vehicles loaded:', list)

        if (active) {
          setVehicles(list)
        }
      } catch (err) {
        console.error(
          'Failed to load vehicles:',
          err.response?.status,
          err.response?.data || err.message
        )

        if (active) {
          setError(
            'Unable to load vehicles. Please check the API connection.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadVehicles()

    return () => {
      active = false
    }
  }, [])

  return (
    <section
      id="vehicles"
      className="mx-auto max-w-7xl px-5 py-8 lg:px-8"
    >

      {/* Section Heading */}
      <div className="mb-9 flex flex-col gap-5 sm:mb-11 lg:flex-row lg:items-end lg:justify-between">

        <div className="max-w-2xl">

          <div className="mb-3 flex items-center gap-3">
            <span className="h-[2px] w-8 bg-eme-orange" />

            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-eme-navy">
              Travel in Comfort
            </p>
          </div>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-eme-navy sm:text-4xl lg:text-[46px]">
            Find <span className="text-eme-orange"> Your{' '} </span>
            
              Perfect Ride
           
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            Discover comfortable and reliable vehicles for every
            journey across Sri Lanka.
          </p>

        </div>

        {/* <Link
          to="/vehicles"
          className="group inline-flex w-fit items-center gap-3 text-sm font-bold text-eme-navy transition hover:text-eme-orange"
        >
          View All Vehicles

          <span className="grid h-9 w-9 place-items-center rounded-full bg-eme-navy text-white transition group-hover:bg-eme-orange">
            <ArrowRight size={17} />
          </span>
        </Link> */}

      </div>

      {loading && (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading vehicles...
        </p>
      )}

      {!loading && error && (
        <p className="py-8 text-center text-sm text-rose-600">
          {error}
        </p>
      )}

      {!loading && !error && vehicles.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          No vehicles are currently available.
        </p>
      )}

      {!loading && !error && vehicles.length > 0 && (
        <>

          {/* Carousel Controls */}
          <div className="mb-3 flex justify-end gap-2">

            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Previous vehicles"
              className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-eme-navy shadow-sm transition hover:bg-eme-navy hover:text-white"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Next vehicles"
              className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-eme-navy shadow-sm transition hover:bg-eme-navy hover:text-white"
            >
              <ChevronRight size={18} />
            </button>

          </div>

          {/* Vehicle Carousel */}
          <div
            ref={carouselRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
          >

            {vehicles.map((vehicle, index) => {
              const name =
                vehicle.name ||
                vehicle.model ||
                vehicle.category?.name ||
                'Vehicle'

              const categoryName =
                typeof vehicle.category === 'object'
                  ? vehicle.category?.name
                  : vehicle.category ||
                    vehicle.vehicle_type ||
                    vehicle.vehicle_category?.name ||
                    ''

              const capacity =
                vehicle.category?.passenger_capacity ??
                vehicle.passenger_capacity ??
                vehicle.capacity ??
                vehicle.passengers ??
                vehicle.category?.capacity ??
                null

              const luggage =
                vehicle.luggage_capacity ??
                vehicle.luggageCapacity ??
                vehicle.luggage ??
                vehicle.category?.luggage_capacity ??
                null

              const image =
                vehicle.image_url ||
                vehicle.image ||
                vehicle.images?.[0]?.image_url ||
                vehicle.images?.[0]?.url ||
                null

              const description =
                vehicle.category?.description || vehicle.description || ''

              // Hide empty and zero-valued features.
              const hasDisplayValue = (value) => {
                if (value === null || value === undefined) return false

                const normalized = String(value).trim().toLowerCase()

                return (
                  normalized !== '' &&
                  normalized !== 'null' &&
                  normalized !== 'undefined' &&
                  normalized !== 'n/a' &&
                  normalized !== 'na' &&
                  normalized !== 'none' &&
                  normalized !== '0' &&
                  normalized !== '0.0'
                )
              }

              // Build only features that have actual values.
              const features = []

              if (hasDisplayValue(capacity)) {
                features.push({
                  label: 'Passengers',
                  value: String(capacity),
                  Icon: Users,
                })
              }

              if (hasDisplayValue(luggage)) {
                features.push({
                  label: 'Luggage',
                  value: String(luggage),
                  Icon: Luggage,
                })
              }

              return (
                <article
                  key={vehicle.id ?? `${name}-${index}`}
                  className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
                >

                  {/* Vehicle Image - Increased Height */}
                  <div className="relative flex h-44 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-slate-200 sm:h-56 lg:h-64">

                    <img
                      src={getImageUrl(image)}
                      alt={name}
                      className="h-full w-full object-contain p-3 mix-blend-multiply transition duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(event) => {
                        if (
                          event.currentTarget.dataset.fallbackApplied
                        ) {
                          return
                        }

                        event.currentTarget.dataset.fallbackApplied =
                          'true'

                        event.currentTarget.src = PLACEHOLDER_IMAGE
                      }}
                    />

                  </div>

                  {/* Vehicle Details */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">

                   {/* Vehicle Category */}
 {categoryName && (
  <p className="text-xs font-bold text-eme-navy sm:text-sm">
    {categoryName}
  </p>
)}
                    {/* Vehicle Description */}
                    <div className="mt-3 min-h-[76px]">
                      {description && (
                        <p title={description} className="break-words whitespace-normal text-xs leading-6 text-slate-600 sm:text-sm">
                          {description}
                        </p>
                      )}
                    </div>

                    {/* Vehicle capacity - icon and count only, without headings */}
                    {features.length > 0 && (
                      <div className="mt-auto flex items-center gap-6 border-y border-slate-100 py-3">
                        {features.map(({ label, value, Icon }) => (
                          <div
                            key={label}
                            aria-label={`${label}: ${value}`}
                            className="flex min-w-0 items-center gap-2"
                          >
                            <Icon
                              size={18}
                              strokeWidth={1.8}
                              className="shrink-0 text-eme-orange"
                            />
                            <span className="break-words text-xs font-bold leading-snug text-eme-navy sm:text-sm">
                              {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                </article>
              )
            })}

          </div>

          {/* Mobile View All */}
          {/* <div className="mt-3 text-center sm:hidden">
            <Link
              to="/vehicles"
              className="text-xs font-extrabold text-eme-navy underline decoration-eme-orange underline-offset-4"
            >
              View all vehicles
            </Link>
          </div> */}

        </>
      )}

    </section>
  )
}
