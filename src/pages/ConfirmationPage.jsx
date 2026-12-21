import { CheckCircle2, Home, CalendarDays, MapPin, CarFront, Clock3 } from 'lucide-react'

export default function ConfirmationPage({ trip, vehicle, customer, reference, onHome }) {
  const destinationDetails =
    customer?.destination_details ??
    customer?.destinationDetails ??
    trip?.destinationDetails ??
    trip?.destination_details ??
    []

  const destinationValue =
    Array.isArray(destinationDetails) && destinationDetails.length
      ? destinationDetails.map((item) => item?.address || item?.name).filter(Boolean)
      : customer?.destination_stops ??
        trip?.destination_stops ??
        trip?.destinations ??
        trip?.dropoff

  const destinationList = Array.isArray(destinationValue)
    ? destinationValue.filter(Boolean)
    : (typeof destinationValue === 'string' && destinationValue.trim()
        ? [destinationValue.trim()]
        : [])

  return (
    <main className="grid min-h-[75vh] place-items-center bg-[#fffdfa] px-5 py-28">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-xl shadow-slate-900/5 sm:p-10">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={36} />
        </span>

        <p className="mt-5 text-xs font-extrabold uppercase tracking-[.2em] text-eme-orange">
          Request received
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-eme-navy">
          Thank You for Booking!
        </h1>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <span className="text-xs text-slate-500">Booking Reference</span>
            <strong className="text-sm text-eme-navy">{reference}</strong>
          </div>

          <div className="mt-4 space-y-3 text-xs text-slate-600">
            <p className="flex items-start gap-2">
              <CalendarDays size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Start Date:</strong> {trip?.date || 'To be confirmed'}</span>
            </p>
            <p className="flex items-start gap-2">
              <Clock3 size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Pickup Time:</strong> {String(trip?.time || '').slice(0, 5) || 'To be confirmed'}</span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Pickup Location:</strong> {trip?.pickup || 'Not provided'}</span>
            </p>
            <div className="flex items-start gap-2">
              <MapPin size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <div className="min-w-0">
                <strong className="font-semibold text-eme-navy">Destinations:</strong>
                {destinationList.length ? (
                  <div className="mt-1 space-y-1">
                    {destinationList.map((destination, index) => (
                      <p key={`${destination}-${index}`} className="break-words [overflow-wrap:anywhere]">
                        <strong className="font-semibold text-eme-navy">{index + 1}.</strong> {destination}
                      </p>
                    ))}
                  </div>
                ) : <span> Not provided</span>}
              </div>
            </div>
            <p className="flex items-start gap-2">
              <CarFront size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Selected Vehicle:</strong> {vehicle?.name || 'Not selected'}</span>
            </p>
            <p className="flex items-start gap-2">
              <CarFront size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Passengers:</strong> {trip?.passengers ?? 'Not specified'}</span>
            </p>
            {trip?.routeDistanceKm != null && (
              <p className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0 text-eme-orange" />
                <span><strong className="font-semibold text-eme-navy">Estimated Distance:</strong> {trip.routeDistanceKm} km</span>
              </p>
            )}
            {trip?.routeDurationMinutes != null && (
              <p className="flex items-start gap-2">
                <Clock3 size={15} className="mt-0.5 shrink-0 text-eme-orange" />
                <span><strong className="font-semibold text-eme-navy">Estimated Driving Time:</strong> {Math.floor(trip.routeDurationMinutes / 60)} hr {trip.routeDurationMinutes % 60} min</span>
              </p>
            )}
            <p className="flex items-start gap-2">
              <CarFront size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span><strong className="font-semibold text-eme-navy">Preferred Driver:</strong> {trip?.preferredDriverName || 'No preference'}</span>
            </p>
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <p><strong className="font-semibold text-eme-navy">Contact Name:</strong> {customer?.name || 'Not provided'}</p>
              <p><strong className="font-semibold text-eme-navy">Email Address:</strong> {customer?.email || 'Not provided'}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-center">
          <button
            onClick={onHome}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-eme-orange px-5 py-3 text-xs font-extrabold text-white hover:bg-orange-600"
          >
            <Home size={15} />
            Back to Home
          </button>
        </div>
      </section>
    </main>
  )
}
