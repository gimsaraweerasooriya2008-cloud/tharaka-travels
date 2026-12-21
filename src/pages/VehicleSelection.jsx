
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Users,
  Luggage,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Clock3,
  CarFront,
  ShieldCheck,
} from 'lucide-react'

import api, { payload } from '../admin/api'
import { imageUrl, imagePlaceholder } from '../utils/media'

const listFrom = (response) => {
  const result = payload(response)

  const rows = Array.isArray(result)
    ? result
    : Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result?.data?.data)
        ? result.data.data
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

const imageSrc = (value) => imageUrl(value, 'vehicle')

const labelCapacity = (n, categoryName = '') => {
  const category = String(categoryName).toLowerCase()

  if (n === 4) return '3–4'
  if (n === 6) return '5–6'
  if (n >= 7 && n <= 8) return '6 or more'
  if (n === 10) return '10'
  if (n === 14) return '13–14'
  if (n >= 15) return '15 or more'

  if (category.includes('mini van')) return '3–4'
  if (category.includes('flat roof')) return '5–6'
  if (category.includes('rosa bus') && n >= 15) return '15 or more'

  return n > 0 ? `${n} passengers` : 'Not specified'
}

export default function VehicleSelection({ trip, onBack, onSelect }) {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api
      .get('/vehicles')
      .then((response) => {
        if (active) {
          setVehicles(
            listFrom(response).filter((vehicle) =>
              vehicle.status
                ? vehicle.status === 'available'
                : true
            )
          )
        }
      })
      .catch((err) => {
        console.error(
          'Failed to load vehicles:',
          err.response?.data || err.message
        )

        if (active) {
          setError(
            'Could not load vehicles from the backend. Please try again later.'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const passengerCount = Number(trip?.passengers || 2)

  const options = useMemo(
    () =>
      vehicles.filter((vehicle) => {
        const capacity = Number(
          vehicle.passenger_capacity ??
          vehicle.capacity ??
          vehicle.passengers ??
          0
        )

        return !capacity || capacity >= passengerCount
      }),
    [vehicles, passengerCount]
  )

  const destinations = Array.isArray(trip?.destinationDetails) && trip.destinationDetails.length
    ? trip.destinationDetails.map((item) => item.name || item.address).filter(Boolean).join(' → ')
    : Array.isArray(trip?.destinations)
      ? trip.destinations.join(' → ')
      : trip?.destinations || trip?.dropoff || 'Destination'

  const pickupLocation = trip?.pickup || trip?.pickupLocation || 'Pickup not set'
  const destinationLocation = destinations || trip?.dropoff || 'Destination not set'

  const journeyDate = trip?.date || 'Date not set'

  return (
    <main className="min-h-screen bg-[#fffdfa] pb-16">

      {/* JOURNEY DETAILS */}
      <section className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 lg:px-10">
        <button
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-eme-navy transition hover:text-eme-orange"
        >
          <ArrowLeft size={16} />
          Back to Booking
        </button>

        <div className="grid grid-cols-1 items-center gap-x-5 gap-y-5 rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 shadow-sm sm:grid-cols-2 sm:p-5 lg:grid-cols-12 lg:gap-x-4 lg:gap-y-4 lg:p-5">
          <div className="flex min-w-0 items-start gap-3 lg:col-span-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-eme-orange">
              <MapPin size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pickup Location</p>
              <p title={pickupLocation} className="whitespace-normal break-words text-xs font-semibold leading-5 text-eme-navy">
                {pickupLocation}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3 lg:col-span-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-eme-orange">
              <MapPin size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Destination</p>
              <p title={destinationLocation} className="whitespace-normal break-words text-xs font-semibold leading-5 text-eme-navy">
                {destinationLocation}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3 lg:col-span-2">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-eme-orange">
              <CalendarDays size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Travel Date</p>
              <p className="whitespace-normal break-words text-xs font-semibold leading-5 text-eme-navy">{journeyDate}{trip?.endDate ? ` – ${trip.endDate}` : ''}</p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3 lg:col-span-2">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-eme-orange">
              <Clock3 size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Duration / Time</p>
              <p className="whitespace-normal break-words text-xs font-semibold leading-5 text-eme-navy">{trip?.durationDays ? `${trip.durationDays} day(s)` : trip?.time || 'To be confirmed'}</p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3 lg:col-span-2">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-eme-orange">
              <Users size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Passengers</p>
              <p className="whitespace-normal break-words text-xs font-semibold leading-5 text-eme-navy">{passengerCount} Passengers</p>
            </div>
          </div>
        </div>
      </section>

      {/* VEHICLE LIST SECTION */}
      <section className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:px-10">

        {/* SECTION HEADING */}
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-eme-orange" />

              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-eme-navy">
                Our Fleet
              </p>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight text-eme-navy sm:text-4xl">
              Available <span className="text-eme-orange">Vehicles</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
              Choose a comfortable vehicle that matches your journey
              and travel requirements.
            </p>
          </div>

          {!loading && !error && (
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-eme-orange">
              <CarFront size={16} />
              {options.length} Vehicles Available
            </div>
          )}

        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[430px] animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && options.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <CarFront
              size={42}
              className="mx-auto mb-4 text-slate-300"
            />

            <h3 className="text-xl font-bold text-eme-navy">
              No Vehicles Available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No available vehicles match your passenger count.
              Please try another journey.
            </p>
          </div>
        )}

        {/* VEHICLE CARDS */}
        {!loading && !error && options.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {options.map((vehicle, index) => {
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
                    'Vehicle'
              const cleanCategoryName = String(categoryName || 'Vehicle').replace(/^[•·.\-\s]+/, '').trim()

              const capacity = Number(
                vehicle.category?.passenger_capacity ??
                vehicle.passenger_capacity ??
                vehicle.capacity ??
                vehicle.passengers ??
                vehicle.category?.capacity ??
                0
              )

              const luggage =
                vehicle.luggage_capacity ??
                vehicle.luggageCapacity ??
                vehicle.luggage ??
                vehicle.category?.luggage_capacity

              const price =
                vehicle.base_price ??
                vehicle.starting_price ??
                vehicle.price

              const image =
                vehicle.image_url ||
                vehicle.image ||
                vehicle.images?.[0]?.image_url ||
                vehicle.images?.[0]?.url

              const description =
                vehicle.category?.description ||
                vehicle.description ||
                vehicle.features ||
                'Vehicle details supplied by THARAKA TRAVELS.'

              return (
                <article
                  key={vehicle.id ?? `${name}-${index}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* IMAGE AREA */}
                  <div className="relative h-[235px] overflow-hidden bg-[#f1f4f8]">

                    {image ? (
                      <img
                        src={imageSrc(image)}
                        alt={name}
                        loading="lazy"
                        className="h-full w-full object-contain p-5 transition-transform duration-700 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.onerror = null
                          event.currentTarget.src =
                            imagePlaceholder('vehicle')
                        }}
                      />
                    ) : (
                      <img loading="lazy" decoding="async"
                        src={imagePlaceholder('vehicle')}
                        alt="Vehicle image placeholder"
                        className="h-full w-full object-contain p-5"
                      />
                    )}

                    {/* AVAILABLE */}
                    <div className="absolute right-4 top-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-emerald-600 shadow-sm">
                        <CheckCircle2 size={12} />
                        Available
                      </span>
                    </div>

                  </div>

                  {/* CARD CONTENT */}
                  <div className="flex flex-1 flex-col p-5">

                    <div>
                      <h3 className="text-xl font-extrabold text-eme-navy transition-colors group-hover:text-eme-orange">
                        {cleanCategoryName}
                      </h3>

                      <p title={description} className="mt-2 min-h-[40px] whitespace-normal break-words text-xs leading-5 text-slate-500">
                        {description}
                      </p>
                    </div>

                    {/* VEHICLE FEATURES */}
                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">

                      <div className="flex items-center gap-2">
                        <Users
                          size={17}
                          className="shrink-0 text-eme-orange"
                        />

                        <div>
                         
                          <p className="text-xs font-bold text-eme-navy">
                            {capacity > 0
                              ? labelCapacity(capacity, categoryName)
                              : 'Not specified'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Luggage
                          size={17}
                          className="shrink-0 text-eme-orange"
                        />

                        <div>
                        
                          <p className="text-xs font-bold text-eme-navy">
                            {luggage != null
                              ? `${luggage} `
                              : 'Not specified'}
                          </p>
                        </div>
                      </div>

                    </div>

                    {/* SELECT VEHICLE BUTTON ONLY - no price or currency text */}
                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        onClick={() =>
                          onSelect({
                            ...vehicle,
                            vehicle_category_id:
                              vehicle.vehicle_category_id ??
                              vehicle.category?.id ??
                              vehicle.id,
                            price,
                            capacity_label: capacity
                              ? labelCapacity(capacity)
                              : 'Capacity not specified',
                          })
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-eme-orange px-4 py-3 text-sm font-extrabold text-white transition-all hover:bg-orange-600"
                      >
                        Select Vehicle
                        <ArrowRight size={16} />
                      </button>
                    </div>

                  </div>
                </article>
              )
            })}

          </div>
        )}

        {/* BOTTOM TRUST NOTE */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#f3f5f8] px-5 py-6 text-center sm:flex-row sm:text-left">

          <ShieldCheck
            size={27}
            className="shrink-0 text-eme-orange"
          />

          <div>
            <p className="text-sm font-bold text-eme-navy">
              Travel confidently with THARAKA TRAVELS
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Comfortable journeys, reliable private transport and
              personalised travel experiences across Sri Lanka.
            </p>
          </div>

        </div>

      </section>
    </main>
  )
}
