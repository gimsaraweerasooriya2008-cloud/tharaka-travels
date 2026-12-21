import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, MapPin, Navigation, Search } from 'lucide-react'

const inputClass =
  'mt-1.5 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] font-semibold text-eme-navy shadow-sm outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-eme-orange focus:ring-4 focus:ring-orange-100'

const sriLankaCenter = { lat: 7.8731, lng: 80.7718 }

function loadGoogleMaps() {
  if (window.google?.maps?.importLibrary) {
    return Promise.resolve(window.google)
  }

  if (window.__emeGoogleMapsPromise) {
    return window.__emeGoogleMapsPromise
  }

  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  if (!key || /YOUR[_-].*GOOGLE.*MAPS?.*KEY/i.test(key.trim())) {
    return Promise.reject(
      new Error('Add a valid VITE_GOOGLE_MAPS_API_KEY to the frontend .env file.'),
    )
  }

  window.__emeGoogleMapsPromise = new Promise((resolve, reject) => {
    const callbackName = '__emeGoogleMapsReady'

    window[callbackName] = () => {
      delete window[callbackName]
      resolve(window.google)
    }

    const script = document.createElement('script')
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}` +
      `&loading=async&callback=${callbackName}&v=weekly`
    script.async = true
    script.defer = true

    script.onerror = () => {
      delete window[callbackName]
      window.__emeGoogleMapsPromise = null
      reject(
        new Error(
          'Google Maps failed to load. Check your API key, billing and enabled APIs.',
        ),
      )
    }

    document.head.appendChild(script)
  })

  return window.__emeGoogleMapsPromise
}

function createMarkerContent(label, background) {
  const element = document.createElement('div')
  element.textContent = label
  element.style.cssText = `
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border: 3px solid #fff;
    border-radius: 50%;
    background: ${background};
    color: #fff;
    font-size: 13px;
    font-weight: 800;
    box-shadow: 0 2px 8px #0005;
  `
  return element
}

function validLocation(location) {
  return (
    location &&
    Number.isFinite(Number(location.lat)) &&
    Number.isFinite(Number(location.lng))
  )
}

function clearPolylines(polylinesRef) {
  polylinesRef.current.forEach((polyline) => polyline.setMap(null))
  polylinesRef.current = []
}

const EMPTY_BOOKING_FORM = {
  pickup: '',
  dropoff: '',
  pickupLocation: null,
  dropoffLocation: null,
}

const noopUpdate = () => {}

export default function BookingLocationMap({
  form = EMPTY_BOOKING_FORM,
  update = noopUpdate,
  children,
  trip,
}) {
  form = form || EMPTY_BOOKING_FORM
  update = typeof update === 'function' ? update : noopUpdate

  const mapElement = useRef(null)
  const mapRef = useRef(null)
  const routeLibrary = useRef(null)
  const placesLibrary = useRef(null)
  const pickupMarker = useRef(null)
  const dropoffMarker = useRef(null)
  const routePolylines = useRef([])
  const searchTimers = useRef({})

  const [mapError, setMapError] = useState('')
  const [mapReady, setMapReady] = useState(false)
  const [mapInView, setMapInView] = useState(false)
  const [suggestions, setSuggestions] = useState({
    pickup: [],
    dropoff: [],
  })
  const [searching, setSearching] = useState({
    pickup: false,
    dropoff: false,
  })
  const [routeSummary, setRouteSummary] = useState('Select pickup and drop-off locations to view the driving route.')
  const [routeMetrics, setRouteMetrics] = useState(null)

  // Wait until the map approaches the viewport before downloading Google Maps.
  // This keeps the large third-party Maps bundle off the initial mobile load.
  useEffect(() => {
    const element = mapElement.current
    if (!element || mapInView) return undefined

    if (!('IntersectionObserver' in window)) {
      setMapInView(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setMapInView(true)
        observer.disconnect()
      }
    }, { rootMargin: '250px 0px' })

    observer.observe(element)
    return () => observer.disconnect()
  }, [mapInView])

  // Load the modern Maps, Places, Routes and Marker libraries only on demand.
  useEffect(() => {
    if (!mapInView) return undefined
    let cancelled = false

    async function initializeMap() {
      try {
        const google = await loadGoogleMaps()

        const [mapsLibrary, places, routes, markerLibrary] = await Promise.all([
          google.maps.importLibrary('maps'),
          google.maps.importLibrary('places'),
          google.maps.importLibrary('routes'),
          google.maps.importLibrary('marker'),
        ])

        if (cancelled || !mapElement.current) return

        placesLibrary.current = places
        routeLibrary.current = routes

        mapRef.current = new mapsLibrary.Map(mapElement.current, {
          center: sriLankaCenter,
          zoom: 7,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
          mapId: import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID',
        })

        pickupMarker.current = new markerLibrary.AdvancedMarkerElement({
          map: null,
          title: 'Pickup location',
          content: createMarkerContent('P', '#059669'),
        })

        dropoffMarker.current = new markerLibrary.AdvancedMarkerElement({
          map: null,
          title: 'Drop-off location',
          content: createMarkerContent('D', '#e11d48'),
        })

        setMapError('')
        setMapReady(true)
      } catch (error) {
        if (!cancelled) {
          setMapError(error.message || 'Unable to load Google Maps.')
        }
      }
    }

    initializeMap()

    return () => {
      cancelled = true
      Object.values(searchTimers.current).forEach(clearTimeout)
      if (pickupMarker.current) pickupMarker.current.map = null
      if (dropoffMarker.current) dropoffMarker.current.map = null
      clearPolylines(routePolylines)
      mapRef.current = null
    }
  }, [mapInView])

  // Query Places API (New). No legacy google.maps.places.Autocomplete is used.
  const handleTextChange = (field, value) => {
    update(field, value)
    update(`${field}Location`, null)
    update('routeDistanceKm', null)
    update('routeDurationMinutes', null)

    setRouteMetrics(null)
    setMapError('')
    setSuggestions((current) => ({ ...current, [field]: [] }))

    if (field === 'pickup' && pickupMarker.current) {
      pickupMarker.current.map = null
    }
    if (field === 'dropoff' && dropoffMarker.current) {
      dropoffMarker.current.map = null
    }

    if (searchTimers.current[field]) {
      clearTimeout(searchTimers.current[field])
    }

    if (value.trim().length < 3) {
      setSearching((current) => ({ ...current, [field]: false }))
      return
    }

    searchTimers.current[field] = setTimeout(async () => {
      setSearching((current) => ({ ...current, [field]: true }))

      try {
        const google = await loadGoogleMaps()
        const places =
          placesLibrary.current ||
          (await google.maps.importLibrary('places'))

        const response =
          await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: value,
            includedRegionCodes: ['lk'],
          })

        setSuggestions((current) => ({
          ...current,
          [field]: (response.suggestions || [])
            .filter((item) => item.placePrediction)
            .slice(0, 6),
        }))
      } catch (error) {
        setMapError(
          error.message ||
            'Location search failed. Confirm Places API (New) is enabled.',
        )
      } finally {
        setSearching((current) => ({ ...current, [field]: false }))
      }
    }, 300)
  }

  // Fetch selected Place fields and save the exact coordinates to the booking form.
  const selectPlace = async (field, prediction) => {
    try {
      setMapError('')
      const place = prediction.toPlace()

      await place.fetchFields({
        fields: ['formattedAddress', 'location', 'displayName'],
      })

      if (!place.location) {
        throw new Error('Google Maps did not return coordinates for this place.')
      }

      const location = {
        lat: Number(place.location.lat()),
        lng: Number(place.location.lng()),
      }

      const address =
        place.formattedAddress ||
        place.displayName ||
        prediction.text.toString()

      update(field, address)
      update(`${field}Location`, location)

      setSuggestions((current) => ({ ...current, [field]: [] }))
      mapRef.current?.panTo(location)
      mapRef.current?.setZoom(12)
    } catch (error) {
      setMapError(error.message || 'Could not select this location.')
    }
  }

  // Reposition markers and calculate the real driving route through Routes API.
  useEffect(() => {
    if (!mapReady || !mapRef.current) return undefined

    let cancelled = false
    const pickup = form.pickupLocation
    const dropoff = form.dropoffLocation
    const hasPickup = validLocation(pickup)
    const hasDropoff = validLocation(dropoff)

    const pickupPoint = hasPickup
      ? { lat: Number(pickup.lat), lng: Number(pickup.lng) }
      : null
    const dropoffPoint = hasDropoff
      ? { lat: Number(dropoff.lat), lng: Number(dropoff.lng) }
      : null

    if (pickupMarker.current) {
      pickupMarker.current.map = hasPickup ? mapRef.current : null
      if (hasPickup) pickupMarker.current.position = pickupPoint
    }

    if (dropoffMarker.current) {
      dropoffMarker.current.map = hasDropoff ? mapRef.current : null
      if (hasDropoff) dropoffMarker.current.position = dropoffPoint
    }

    async function calculateRoute() {
      clearPolylines(routePolylines)

      if (!hasPickup || !hasDropoff) {
        setRouteMetrics(null)
        update('routeDistanceKm', null)
        update('routeDurationMinutes', null)

        const selectedPoint = pickupPoint || dropoffPoint

        if (selectedPoint) {
          mapRef.current?.panTo(selectedPoint)
          mapRef.current?.setZoom(12)
          setRouteSummary(
            'Select the other location to display the complete driving route.',
          )
        } else {
          mapRef.current?.setCenter(sriLankaCenter)
          mapRef.current?.setZoom(7)
          setRouteSummary('')
        }
        return
      }

      try {
        const { Route } = routeLibrary.current || {}

        if (!Route?.computeRoutes) {
          throw new Error(
            'Google Routes library is unavailable. Enable Routes API in Google Cloud.',
          )
        }

        const response = await Route.computeRoutes({
          // Routes JavaScript API requires LatLngLiteral: { lat, lng }.
          origin: pickupPoint,
          destination: dropoffPoint,
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        })

        if (cancelled) return

        const route = response.routes?.[0]
        if (!route) {
          throw new Error('No driving route was found between these locations.')
        }

        const polylines = route.createPolylines()
        if (!polylines?.length) {
          throw new Error('Google Maps returned a route without a drawable path.')
        }

        routePolylines.current = polylines
        polylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#C9A227',
            strokeOpacity: 0.95,
            strokeWeight: 5,
          })
          polyline.setMap(mapRef.current)
        })

        if (route.viewport) {
          mapRef.current?.fitBounds(route.viewport, 48)
        } else {
          const bounds = new window.google.maps.LatLngBounds()
          bounds.extend(pickupPoint)
          bounds.extend(dropoffPoint)
          mapRef.current?.fitBounds(bounds, 48)
        }

        const distanceKm = Number(
          (Number(route.distanceMeters || 0) / 1000).toFixed(1),
        )
        // The Maps JavaScript Routes API uses durationMillis (not duration).
        const durationMinutes = Math.round(
          Number(route.durationMillis || 0) / 60000,
        )

        const hours = Math.floor(durationMinutes / 60)
        const minutes = durationMinutes % 60
        const durationText =
          hours > 0
            ? `${hours} hr${minutes ? ` ${minutes} min` : ''}`
            : `${durationMinutes} min`

        const distanceText = `${distanceKm.toFixed(1)} km`

        setRouteMetrics({
          distance: distanceText,
          duration: durationText,
        })
        update('routeDistanceKm', distanceKm)
        update('routeDurationMinutes', durationMinutes)
        setRouteSummary(
          `${distanceText} · approximately ${durationText} · Driving route`,
        )
        setMapError('')
      } catch (error) {
        if (cancelled) return

        clearPolylines(routePolylines)
        setRouteMetrics(null)
        update('routeDistanceKm', null)
        update('routeDurationMinutes', null)
        setRouteSummary(
          error.message ||
            'Could not calculate a driving route. Check Routes API access.',
        )
      }
    }

    calculateRoute()

    return () => {
      cancelled = true
    }
  }, [form.pickupLocation, form.dropoffLocation, mapReady])

  const renderLocationField = (field, label, placeholder, markerColor) => (
    <label className="relative block text-xs font-semibold tracking-wide text-slate-500">
      <MapPin size={14} className={`mr-1 inline ${markerColor}`} />
      {label}
      <span className="ml-1 text-rose-500">*</span>

      <div className="relative">
        <input
          className={inputClass}
          required
          autoComplete="off"
          value={form[field] || ''}
          onChange={(event) => handleTextChange(field, event.target.value)}
          placeholder={placeholder}
        />

        {searching[field] && (
          <LoaderCircle
            size={17}
            className="absolute right-3 top-4 animate-spin text-slate-400"
          />
        )}
      </div>

      {!!suggestions[field]?.length && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {suggestions[field].map((item, index) => (
            <button
              key={`${field}-${index}`}
              type="button"
              onClick={() => selectPlace(field, item.placePrediction)}
              className="flex w-full items-start gap-2 border-b border-slate-100 px-3 py-3 text-left text-sm font-medium text-slate-700 last:border-0 hover:bg-orange-50"
            >
              <Search
                size={15}
                className="mt-0.5 shrink-0 text-eme-orange"
              />
              <span>{item.placePrediction.text.toString()}</span>
            </button>
          ))}
        </div>
      )}
    </label>
  )

  return (
    <section className="mt-4 grid grid-cols-1 items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
      

      <div className="grid min-w-0 content-start gap-3">
        {renderLocationField(
          'pickup',
          'Pickup Location',
          'Enter pickup location',
          'text-emerald-600',
        )}
        {renderLocationField(
          'dropoff',
          'Drop-off Location',
          'Enter drop-off location',
          'text-rose-600',
        )}
        {children}
      </div>

      <div className="min-w-0">
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-sky-100">
          <div
            ref={mapElement}
            className={`h-[420px] w-full sm:h-[420px] ${trip === "Point to Point" ? "lg:h-[490px] xl:h-[510px]" : "lg:h-[500px] xl:h-[520px]"}`}
            aria-label="Google map showing pickup, drop-off and driving route"
          />

          {routeMetrics && (
            <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-white/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Driving distance
                </p>
                <p className="text-lg font-extrabold text-eme-navy">
                  {routeMetrics.distance}
                </p>
              </div>
              <div className="h-9 w-px bg-slate-200" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Estimated travel time
                </p>
                <p className="text-lg font-extrabold text-eme-orange">
                  {routeMetrics.duration}
                </p>
              </div>
            </div>
          )}

          {!mapReady && !mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100/90 text-sm font-semibold text-slate-600">
              <LoaderCircle size={18} className="mr-2 animate-spin" />
              Loading Google Map...
            </div>
          )}

          {mapError && (
            <div className="absolute left-2 right-2 top-2 z-10 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 shadow">
              {mapError}
            </div>
          )}
        </div>

        <p className="mt-2 text-xs font-semibold text-eme-navy">
          {routeSummary}
        </p>
      </div>
    </section>
  )
}
