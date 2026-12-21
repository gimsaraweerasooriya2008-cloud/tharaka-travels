import { useCurrency } from '../context/CurrencyContext'
import { useMemo, useState } from 'react'

import { ArrowLeft, CheckCircle2, MapPin, CalendarDays, CarFront, Plus, X, Send } from 'lucide-react'

import api, { payload } from '../admin/api'

import PhoneInput, { parsePhoneNumber, isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";



const popular = ['Colombo','Kandy','Galle','Negombo','Anuradhapura','Bentota','Hikkaduwa','Mirissa','Unawatuna','Weligama','Arugam Bay','Tangalle','Beruwala','Ahungalla','Wadduwa','Trincomalee','Pasikudah','Kalpitiya','Sigiriya','Dambulla','Polonnaruwa','Habarana','Nuwara Eliya','Ella','Bandarawela','Haputale','Hatton','Yala','Udawalawe','Tissamaharama','Kataragama','Matara','Ratnapura','Kurunegala','Batticaloa','Jaffna','Hambantota','Chilaw','Kalutara','Moratuwa','Kegalle','Badulla','Matale','Ampara','Monaragala','Katunayake','Panadura','Gampaha','Ambalangoda','Aluthgama']

const field='mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100'

const tripType = (name) => ({'Airport Transfer':'airport','Point to Point':'point_to_point','Private Driver':'driver_private','Custom Tour':'tailor_made','Tailor Made':'tailor_made'}[name] || 'point_to_point')

const isValidBookingEmail = (value) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(String(value || '').trim())

// Convert the selected/international phone number's ISO country code to a readable country name.
const getCountryNameFromPhone = (phone) => {
  if (!phone) return '';
  try {
    const parsed = parsePhoneNumber(phone);
    const countryCode = parsed?.country;
    return countryCode
      ? (new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || '')
      : '';
  } catch {
    return '';
  }
}

const getCountryNameFromCode = (countryCode) => {
  if (!countryCode) return '';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || '';
  } catch {
    return '';
  }
}


export default function BookingPage({ trip, vehicle, onBack, onConfirm }) {
const { currency, formatMoney } = useCurrency()

const [customer, setCustomer] = useState({
  name: trip?.name || trip?.customerName || '',
  email: trip?.email || '',
  phone: trip?.phone || trip?.whatsapp || '',
  country: getCountryNameFromPhone(trip?.phone) || trip?.country || 'Sri Lanka',
  notes: trip?.notes || ''
})

// Keep each Google Places result as one destination. Place names/addresses
// often contain commas (for example, "Bandaragama, Sri Lanka"), so never
// split a single formatted address on commas.
const initialDestinations = Array.isArray(trip?.destinationDetails) && trip.destinationDetails.length
  ? trip.destinationDetails.map((item) => item.name || item.address).filter(Boolean)
  : Array.isArray(trip?.destinations)
    ? trip.destinations
    : typeof trip?.destinations === 'string' && trip.destinations.trim()
      ? trip.destinations.split(/\s*(?:→|;|\n)\s*/).map((value) => value.trim()).filter(Boolean)
      : [trip?.dropoff || '']

const [stops, setStops] = useState(initialDestinations)

const [startDate,setStartDate]=useState(trip?.date || '')

const [endDate,setEndDate]=useState(trip?.endDate || '')

const [adults,setAdults]=useState(Number(trip?.adults ?? trip?.passengers ?? 1))

const [children,setChildren]=useState(Number(trip?.children || 0))

const [busy,setBusy]=useState(false); const [error,setError]=useState('')

const type=tripType(trip?.tripType); const custom=type==='tailor_made' || type==='custom_tour'; const privateDriver=type==='driver_private'; const airport=type==='airport'

const update=(k,v)=>setCustomer(s=>({...s,[k]:v}))

const duration=useMemo(()=>{if(!startDate||!endDate)return 1; return Math.max(1,Math.round((new Date(endDate)-new Date(startDate))/86400000)+1)},[startDate,endDate])

const addStop=(name)=>{if(stops.length===1&&!stops[0])setStops([name]);else if(!stops.includes(name))setStops(s=>[...s,name])}

async function submit(e){e.preventDefault();if(!isValidBookingEmail(customer.email)){setError('Please enter a valid email address (for example, name@example.com).');return;}
if (!customer.phone || !isValidPhoneNumber(customer.phone)) { setError('Please enter a valid phone number for the selected country.'); return; }
setBusy(true);setError('');try{

const destinations=stops.map(s=>s.trim()).filter(s=>Boolean(s)&&s!=='__custom__'); if((custom||privateDriver)&&!destinations.length)throw new Error('Please add at least one destination.')

const pickup=trip?.pickup || (airport?'Airport pickup': 'Sri Lanka')

const dropoff=custom ? (destinations[0] || null) : (destinations[0] || trip?.dropoff || pickup)
const pickupTime = String(trip?.time || '09:00').slice(0, 5)

if (custom && (!trip?.pickup || !trip?.pickupLocation)) {
  throw new Error('Please select a Tailor Made pickup location from Google Maps.')
}
if (custom && (!startDate || !endDate || endDate <= startDate)) {
  throw new Error('End Date must be at least one day after the Start Date.')
}

const body={trip_type:type,pickup_location:pickup,dropoff_location:dropoff,pickup_latitude:trip?.pickupLocation?.lat ?? null,pickup_longitude:trip?.pickupLocation?.lng ?? null,dropoff_latitude:custom ? null : (trip?.dropoffLocation?.lat ?? null),dropoff_longitude:custom ? null : (trip?.dropoffLocation?.lng ?? null),pickup_time:pickupTime,route_distance_km:trip?.routeDistanceKm ?? null,estimated_duration_minutes:trip?.routeDurationMinutes ?? null,destination_stops:destinations,destination_details:(trip?.destinationDetails || []).filter((item) => destinations.includes(item.name)).map((item) => ({name:item.name,address:item.address,place_id:item.place_id || item.placeId || null,latitude:item.latitude ?? item.location?.lat ?? null,longitude:item.longitude ?? item.location?.lng ?? null})),vehicle_category_id:vehicle?.vehicle_category_id||vehicle?.id||null,preferred_driver_id:trip?.preferredDriverId?Number(trip.preferredDriverId):null,start_date:startDate,end_date:endDate||null,travel_at:`${startDate} ${pickupTime}:00`,passengers:Number(adults+children),adults:Number(adults),children:Number(children),luggage:Number(trip?.luggage||0),flight_number:airport?(trip?.flight||null):null,special_requirements:[customer.notes,airport?`Airport: ${trip?.airportCode==='HRI'?'Mattala Rajapaksa International Airport (HRI)':'Colombo International Airport (CMB)'}; Direction: ${trip?.transferDirection==='destination_to_airport'?'Destination to airport':'Airport to destination'}`:null,`Tour duration: ${duration} day(s)`,`Vehicle: ${vehicle?.name||'To be confirmed'}`,`Adults: ${adults}; Children: ${children}`].filter(Boolean).join('\n'),name:customer.name,email:customer.email,phone:customer.phone,country:customer.country||null,currency,base_amount_lkr:vehicle?.price != null ? Number(String(vehicle.price).replace(/[^0-9.]/g,'')) : null}

const result=payload(await api.post('/bookings',body));onConfirm({...customer,destination_stops:destinations,destination_details:body.destination_details,reference_no:result?.reference_no||result?.booking?.reference_no})

}catch(err){setError(err.response?.data?.message||Object.values(err.response?.data?.errors||{}).flat().join(' ')||err.message||'Booking request failed. Please try again.')}finally{setBusy(false)}}

return <main className="min-h-screen overflow-x-hidden bg-[#fffdfa] px-3 pb-10 pt-4 sm:px-6 sm:pb-16 sm:pt-8">

<div className="mx-auto w-full min-w-0 max-w-5xl">

<button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#123B5D]"><ArrowLeft size={16}/> Back</button>

<div className="w-full min-w-0 overflow-hidden rounded-2xl border border-orange-400 bg-white shadow-xl sm:rounded-3xl">

<div className="bg-[#123B5D] px-4 py-4 text-center text-white sm:px-5 sm:py-5"><p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">THARAKA TRAVELS · Your journey, your way</p><h1 className="mt-1 text-xl font-extrabold sm:text-2xl">{custom?'Plan Your Custom Tour':privateDriver?'Book a Private Driver':airport?'Airport Transfer':'Point-to-Point Transfer'}</h1><p className="mt-1 text-sm text-slate-200">Complete your itinerary, vehicle, dates and contact details in one form.</p>{custom&&<p className="mx-auto mt-3 max-w-2xl rounded-lg border border-white/20 bg-white/10 p-3 text-xs text-white">Transport only: your booking includes vehicle, driver and itinerary support. Accommodation and hotel bookings are arranged by you.</p>}</div>

<form onSubmit={submit} className="min-w-0 space-y-5 p-3 sm:space-y-7 sm:p-8">





{/* Trip Summary */}
<section className="min-w-0 rounded-2xl border border-orange-200 bg-white p-3 shadow-sm sm:p-5">
  <div className="mb-4 flex items-center gap-2">
    <div className="rounded-lg bg-orange-100 p-2">
      <MapPin className="text-[#C9A227]" size={20} />
    </div>
    <div>
      <h2 className="text-lg font-extrabold text-[#123B5D]">
        Your Trip Summary
      </h2>
     
    </div>
  </div>

  <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">Service Type</p>
      <p className="mt-1 break-words font-bold text-[#123B5D] [overflow-wrap:anywhere]">
        {trip?.tripType || 'Point to Point'}
      </p>
    </div>

    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">Selected Vehicle</p>
      <p className="mt-1 break-words font-bold text-[#123B5D] [overflow-wrap:anywhere]">
        {vehicle?.name || 'To be confirmed'}
      </p>
      {vehicle?.capacity_label && (
        <p className="text-sm text-slate-500">
          {vehicle.capacity_label}
        </p>
      )}
    </div>

    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">Preferred Driver</p>
      <p className="mt-1 break-words font-bold text-[#123B5D] [overflow-wrap:anywhere]">{trip?.preferredDriverName || 'No preference — assign by THARAKA TRAVELS'}</p>
      <p className="mt-1 text-xs text-slate-500">Subject to availability confirmation</p>
    </div>

    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">Travel Dates</p>
      <p className="mt-1 break-words font-bold text-[#123B5D] [overflow-wrap:anywhere]">
        {startDate || 'Not selected'}
        {endDate ? ` – ${endDate}` : ''}
      </p>
      <p className="mt-1 break-words text-sm text-slate-500 [overflow-wrap:anywhere]">
        {duration} day{duration !== 1 ? 's' : ''}
      </p>
    </div>

    <div className="min-w-0 rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-semibold text-slate-500">Passengers</p>
      <p className="mt-1 break-words font-bold text-[#123B5D] [overflow-wrap:anywhere]">
        {adults + children} passengers
      </p>
      <p className="text-sm text-slate-500">
        {adults} adults · {children} children
      </p>
    </div>
  </div>

  <div className="mt-4 min-w-0 rounded-xl bg-orange-50 p-3 sm:p-4">
    <p className="text-xs font-semibold text-slate-500">Destinations</p>
    <div className="mt-2 min-w-0 space-y-2">
      {trip?.pickup && (
        <p className="min-w-0 break-words text-sm font-medium text-[#123B5D] [overflow-wrap:anywhere]">
          <span className="font-bold">Pickup:</span> {trip.pickup}
        </p>
      )}

      {stops.filter((stop) => stop && stop !== '__custom__').length > 0 ? (
        <div className="space-y-2">
          {stops.filter((stop) => stop && stop !== '__custom__').map((stop, index) => {
            const detail = trip?.destinationDetails?.find((item) =>
              (item.name || '').trim().toLocaleLowerCase() === stop.trim().toLocaleLowerCase()
            )
            return (
              <p key={`${stop}-${index}`} className="min-w-0 break-words text-sm font-medium leading-6 text-[#123B5D] [overflow-wrap:anywhere]">
                <span className="font-bold">Destination {index + 1}:</span>{' '}
                {detail?.address || stop}
              </p>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No destinations selected</p>
      )}
    </div>
  </div>

  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
    <span className="text-sm text-slate-500">Estimated price</span>
    <span className="max-w-full break-words text-right font-extrabold text-[#123B5D] [overflow-wrap:anywhere]">
      {vehicle?.price
        ? formatMoney(vehicle.price)
        : 'Request a quote'}
    </span>
  </div>
</section>



<section className="min-w-0">
  {/* Error Message */}
{error && (
  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
    {error}
  </div>
)}
  <div className="mb-4 min-w-0">
    <h2 className="text-lg font-extrabold text-[#123B5D]">
      3. Your Details
    </h2>
    <p className="text-sm text-slate-500">
      We’ll email your quote request to our team and contact you to confirm the itinerary.
    </p>
  </div>

  <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
    {[
      {
        key: "name",
        label: "Full Name *",
        type: "text",
        required: true,
      },
      {
        key: "email",
        label: "Email Address *",
        type: "email",
        required: true,
      },
    ].map((f) => (
      <label
        key={f.key}
        className="text-xs font-bold text-slate-700"
      >
        {f.label.replace(" *", "")} {f.required && <span className="text-rose-600">*</span>}
        <input
          required={f.required}
          inputMode={f.type === "email" ? "email" : undefined}
          autoComplete={f.type === "email" ? "email" : undefined}
          pattern={f.type === "email" ? "[^\\s@]+@[^\\s@]+\\.[A-Za-z]{2,}" : undefined}
          title={f.type === "email" ? "Enter a valid email address, such as name@example.com" : undefined}
          className={field}
          type={f.type}
          value={customer[f.key]}
          onChange={(e) => update(f.key, f.type === "email" ? e.target.value.trim() : e.target.value)}
          placeholder={f.label.replace(" *", "")}
        />
      </label>
    ))}

    <label className="block min-w-0 text-xs font-bold text-slate-700">
      WhatsApp / Phone Number
      <span className="ml-1 text-red-500">*</span> 
      <PhoneInput
        international
        defaultCountry="LK"
        countryCallingCodeEditable={false}
        value={customer.phone}
        required
        aria-label="International WhatsApp or phone number"
        onChange={(value) => {
          const phone = value || "";
          update("phone", phone);

          // When a complete international number is entered/pasted,
          // derive and save its country automatically.
          const detectedCountry = getCountryNameFromPhone(phone);
          if (detectedCountry) update("country", detectedCountry);
        }}
        onCountryChange={(countryCode) => {
          // Also save the country selected from the phone input's flag menu,
          // even before the customer finishes typing the number.
          const selectedCountry = getCountryNameFromCode(countryCode);
          if (selectedCountry) update("country", selectedCountry);
        }}
        placeholder="Enter phone number"
        className={`${field} phone-input`}
      />
    </label>
  </div>

  {/* Additional Comments / Requirements */}
  
  <label className="mt-4 block min-w-0 text-xs font-bold text-slate-700">
    Additional Comments / Requirements
    <textarea
      rows="3"
      className={field}
      placeholder="Special requests, pickup points, baby seats, luggage info, etc."
      value={customer.notes}
      onChange={(e) => update("notes", e.target.value)}
    />
  </label>
  
</section>


<div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row"><button type="button" onClick={onBack} className="flex-1 rounded-xl bg-slate-200 px-5 py-3 font-extrabold text-slate-800 hover:bg-slate-300">Back</button><button disabled={busy} type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C9A227] px-5 py-3 font-extrabold text-white shadow-lg hover:bg-orange-600 disabled:opacity-60">{busy?'Submitting request…':'Request Quote'} <Send size={17}/></button></div>

<p className="text-center text-xs text-slate-500">Your request will be saved as pending. THARAKA TRAVELS will contact you to confirm availability and pricing.</p>

</form>

</div>

</div>

</main>

}
