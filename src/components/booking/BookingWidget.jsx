
import { useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Users,
  Search,
  ArrowRight,
  Plus,
  X,
  MapPin,
} from "lucide-react";
import GooglePlacePicker, { resolveGooglePlace } from "./GooglePlacePicker";

import BookingLocationMap from "./BookingLocationMap";
import sriLankaTravelMap from "../../assets/sri_lanka_travel_map.webp";
// Place these 8 optimized WebP files inside: src/assets/
import airportTransferNormal from "../../assets/airport_transfer_normal.webp";
import airportTransferHover from "../../assets/airport_transfer_hover.webp";
import pointToPointNormal from "../../assets/point_to_point_normal.webp";
import pointToPointHover from "../../assets/point_to_point_hover.webp";
// import privateDriverNormal from "../../assets/private_driver_normal.webp";
// import privateDriverHover from "../../assets/private_driver_hover.webp";
import tailorMadeNormal from "../../assets/tailor_made_normal.webp";
import tailorMadeHover from "../../assets/tailor_made_hover.webp";

const tripTypes = [
  { name: "Airport Transfer", normal: airportTransferNormal, active: airportTransferHover },
  { name: "Point to Point", normal: pointToPointNormal, active: pointToPointHover },
  // { name: "Private Driver", normal: privateDriverNormal, active: privateDriverHover },
  { name: "Tailor Made", normal: tailorMadeNormal, active: tailorMadeHover },
];

const popular = [
  "Colombo",
  "Kandy",
  "Galle",
  "Negombo",
  "Anuradhapura",
  "Bentota",
  "Hikkaduwa",
  "Mirissa",
  "Unawatuna",
  "Sigiriya",
  "Dambulla",
  "Polonnaruwa",
  "Nuwara Eliya",
  "Ella",
  "Trincomalee",
  "Jaffna",
  "Kurunegala",
  "Katunayake",
  "Gampaha",
];

const fieldClass =
  "mt-1.5 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-eme-navy shadow-[0_2px_8px_rgba(15,35,60,0.04)] outline-none transition duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-eme-orange focus:ring-4 focus:ring-orange-100/80";

const localToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};


function MagnifierMap({ src, alt, imageClassName }) {
  const imageRef = useRef(null);
  const [lens, setLens] = useState(null);
  const lensSize = 160;
  const zoom = 2.6;

  const updateLens = (clientX, clientY, touch = false) => {
    const image = imageRef.current;
    if (!image) return;

    const rect = image.getBoundingClientRect();
    const focusX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const focusY = Math.max(0, Math.min(clientY - rect.top, rect.height));

    // On touch screens, keep the magnifier above the finger so the detail stays visible.
    const displayX = Math.max(lensSize / 2, Math.min(focusX, rect.width - lensSize / 2));
    const displayY = Math.max(
      lensSize / 2,
      Math.min(touch ? focusY - 78 : focusY, rect.height - lensSize / 2)
    );

    setLens({
      x: displayX,
      y: displayY,
      bgWidth: rect.width * zoom,
      bgHeight: rect.height * zoom,
      bgX: lensSize / 2 - focusX * zoom,
      bgY: lensSize / 2 - focusY * zoom,
    });
  };

  const handleMouseMove = (event) => {
    updateLens(event.clientX, event.clientY);
  };

  const handleTouch = (event) => {
    const touch = event.touches?.[0] || event.changedTouches?.[0];
    if (touch) {
      updateLens(touch.clientX, touch.clientY, true);
    }
  };

  return (
    <div
      className="group relative inline-block max-w-full overflow-hidden rounded-[28px] cursor-crosshair touch-pan-y"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseMove}
      onMouseLeave={() => setLens(null)}
      onTouchStart={handleTouch}
      onTouchMove={handleTouch}
      onTouchEnd={() => {}}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        className={imageClassName}
        loading="lazy"
        decoding="async"
        draggable="false"
      />

      {lens && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full border-[5px] border-white shadow-[0_5px_24px_rgba(0,0,0,0.35)] ring-1 ring-slate-500/40"
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${lens.x}px`,
            top: `${lens.y}px`,
            transform: "translate(-50%, -50%)",
            backgroundImage: `url("${src}")`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${lens.bgWidth}px ${lens.bgHeight}px`,
            backgroundPosition: `${lens.bgX}px ${lens.bgY}px`,
          }}
        />
      )}

      <span className="pointer-events-none absolute bottom-2 right-2 hidden rounded-full bg-eme-navy/75 px-2.5 py-1 text-[10px] font-semibold text-white shadow md:block">
        Hover to zoom
      </span>
      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-eme-navy/75 px-2.5 py-1 text-[10px] font-semibold text-white shadow md:hidden">
        Tap or drag to zoom
      </span>
    </div>
  );
}

export default function BookingWidget({ onSearch }) {
  const [trip, setTrip] = useState("Airport Transfer");
  const [hoveredTrip, setHoveredTrip] = useState("");
  const [stops, setStops] = useState([]);
  const [stopDetails, setStopDetails] = useState({});
  const [resolvingPopular, setResolvingPopular] = useState("");
  const [newLocationQuery, setNewLocationQuery] = useState("");
  const [duplicateLocationError, setDuplicateLocationError] = useState("");


  const [form, setForm] = useState({
    pickup: "",
    dropoff: "",
    endDate: "",
    adults: "2",
    children: "0",
    pickupLocation: null,
    dropoffLocation: null,
    date: "",
    time: "",
    passengers: "2",
    luggage: "2",
    flight: "",
    airportCode: "CMB",
    transferDirection: "airport_to_destination",
    notes: "",
  });

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };


  const tour = trip === "Private Driver" || trip === "Tailor Made";

  const minimumEndDate = useMemo(() => {
    if (!form.date) return localToday();
    const [year, month, day] = form.date.split("-").map(Number);
    const nextDay = new Date(year, month - 1, day + 1);
    return `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, "0")}-${String(nextDay.getDate()).padStart(2, "0")}`;
  }, [form.date]);

  const duration = useMemo(() => {
    if (!form.date || !form.endDate) return 0;

    return Math.max(
      1,
      Math.round((new Date(form.endDate) - new Date(form.date)) / 86400000) + 1,
    );
  }, [form.date, form.endDate]);

  // Popular destination buttons also resolve through Google Places so every
  // destination has a formatted address, Place ID and coordinates.
  const addStop = async (name) => {
    if (resolvingPopular) return;

    const alreadyAdded = stops.some(
      (value) => value.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase()
    );
    if (alreadyAdded) return;

    setResolvingPopular(name);
    try {
      const details = await resolveGooglePlace(name);

      const duplicatePlace = Object.values(stopDetails).some(
        (item) => item?.placeId && item.placeId === details.placeId
      );
      if (duplicatePlace) {
        setDuplicateLocationError("This location has already been added.");
        return;
      }
      setDuplicateLocationError("");

      const targetIndex = stops.length;
      setStops((old) => [...old, details.name]);
      setStopDetails((old) => ({
        ...old,
        [targetIndex]: details,
      }));
    } catch (error) {
      window.alert(
        error?.message || `Could not find ${name} in Google Maps. Please search and select it manually.`
      );
    } finally {
      setResolvingPopular("");
    }
  };

  const submit = (e) => {
    e.preventDefault();

    const enteredStops = stops
      .map((value, index) => ({ value: value.trim(), index }))
      .filter((item) => item.value);

    const unresolvedStop = enteredStops.find(({ index }) => {
      const details = stopDetails[index];
      return !details?.address || !details?.placeId ||
        !Number.isFinite(details?.location?.lat) ||
        !Number.isFinite(details?.location?.lng);
    });

    if (trip === "Tailor Made" && unresolvedStop) {
      window.alert(
        `Please select destination ${unresolvedStop.index + 1} from the Google Maps suggestions so we can save its full address and map location.`
      );
      return;
    }

    const destinations = [...new Map(enteredStops
      .map(({ value, index }) => ({
        name: stopDetails[index]?.name || value,
        address: stopDetails[index]?.address || value,
        place_id: stopDetails[index]?.placeId || null,
        latitude: stopDetails[index]?.location?.lat ?? null,
        longitude: stopDetails[index]?.location?.lng ?? null,
      }))
      .map((item) => [item.place_id || item.name.toLocaleLowerCase(), item])).values()];

    if (trip === "Tailor Made" && (!form.pickup.trim() || !form.pickupLocation)) {
      window.alert("Please select a pickup location from the Google Maps suggestions.");
      return;
    }

    if (trip === "Tailor Made" && !destinations.length) {
      window.alert("Please add at least one destination to your Tailor Made itinerary.");
      return;
    }

    if (tour && form.date && form.endDate && form.endDate <= form.date) {
      window.alert("End Date must be at least one day after the Start Date.");
      return;
    }
    if (trip === "Tailor Made" && (!form.date || !form.endDate || form.endDate <= form.date)) {
      window.alert("Please select an End Date at least one day after the Start Date.");
      return;
    }

    onSearch({
      ...form,
      destinations: destinations.map((item) => item.name).join(", "),
      destinationDetails: trip === "Tailor Made" ? destinations : [],
      dropoff: trip === "Tailor Made" ? "" : (tour ? destinations[0]?.name || "" : form.dropoff),
      adults: String(Number(form.adults || 1)),
      children: String(Number(form.children || 0)),
      passengers: String(Number(form.adults || 1) + Number(form.children || 0)),
      tripType: trip,
      durationDays: duration,
    });
  };

  return (
    <form
      onSubmit={submit}
      className="relative rounded-[24px] border-2 border-orange-300 bg-white p-4 shadow-[0_18px_55px_rgba(7,31,49,0.13),0_0_0_2px_rgba(249,115,22,0.12)] sm:p-6 lg:p-7"
    >
      {/* Trip type image menu */}
      <div className="mx-auto -mx-1.5 mb-5 grid w-[calc(100%+12px)] max-w-[900px] grid-cols-3 items-start gap-1 sm:mx-auto sm:w-full sm:gap-3 lg:gap-4">
        {tripTypes.map(({ name, normal, active }) => {
          const selected = trip === name;
          const highlighted = selected || hoveredTrip === name;

          return (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-pressed={selected}
              onMouseEnter={() => setHoveredTrip(name)}
              onMouseLeave={() => setHoveredTrip("")}
              onFocus={() => setHoveredTrip(name)}
              onBlur={() => setHoveredTrip("")}
              onClick={() => {
                setTrip(name);
                setStops([]);
                setStopDetails({});
                setNewLocationQuery("");
                setResolvingPopular("");
              }}
              className={`group relative flex w-full min-w-0 flex-col items-center rounded-[22px] outline-none transition duration-200 focus-visible:ring-4 focus-visible:ring-orange-200 ${
                selected ? "z-20" : "z-0"
              }`}
            >
              <img loading="lazy" decoding="async"
                src={highlighted ? active : normal}
                alt={name}
                draggable="false"
                className={`block h-auto w-[110%] max-w-none select-none object-contain transition duration-200 sm:w-full sm:max-w-full ${
                  highlighted
                    ? "drop-shadow-[0_8px_12px_rgba(249,115,22,0.20)]"
                    : "group-hover:-translate-y-0.5"
                }`}
              />
              {highlighted && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[10px] left-1/2 z-30 h-0 w-0 -translate-x-1/2 border-x-[9px] border-t-[15px] border-x-transparent border-t-orange-500 drop-shadow-[0_2px_2px_rgba(249,115,22,0.18)] sm:-bottom-[9px] sm:border-x-[13px] sm:border-t-[20px]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-sm font-extrabold tracking-tight text-eme-navy sm:text-base">Plan your journey</p><p className="mt-0.5 text-[11px] text-slate-400">Enter your trip details to find the right vehicle</p></div><span className="hidden rounded-full bg-orange-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600 sm:inline-flex">Easy booking</span></div> */}

      {!tour ? (
        <>
          {/* Booking fields on the left, Google Map on the right */}
          <BookingLocationMap form={form} update={update} trip={trip}>
            {/* Transfer Booking Fields */}
            <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold tracking-wide text-slate-500">
                <CalendarDays
                  size={12}
                  className="mr-1 inline text-eme-orange"
                />
                Pickup Date <span className="ml-1 text-rose-500">*</span>
                <input
                  className={fieldClass}
                  required
                  type="date"
                  min={localToday()}
                  value={form.date}
                  onChange={(e) => update("date", e.target.value)}
                />
              </label>

              <label className="block text-xs font-semibold tracking-wide text-slate-500">
                <Clock3 size={12} className="mr-1 inline text-eme-orange" />
                Pickup Time <span className="ml-1 text-rose-500">*</span>
                <input
                  className={fieldClass}
                  required
                  type="time"
                  value={form.time}
                  onChange={(e) => update("time", e.target.value)}
                />
              </label>

              <label className={`${trip === "Point to Point" ? "sm:col-span-2 " : ""}block text-xs font-semibold tracking-wide text-slate-500`}>
                <Users size={12} className="mr-1 inline text-eme-orange" />
                Adults <span className="ml-1 text-rose-500">*</span>
                <input
                  className={fieldClass}
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={form.adults}
                  onChange={(e) => {
                    update("adults", e.target.value);
                    update("passengers", String(Number(e.target.value || 0) + Number(form.children || 0)));
                  }}
                />
              </label>

              <label className={`${trip === "Point to Point" ? "sm:col-span-2 " : ""}block text-xs font-semibold tracking-wide text-slate-500`}>
                <Users size={12} className="mr-1 inline text-eme-orange" />
                Children
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  max="100"
                  value={form.children}
                  onChange={(e) => {
                    update("children", e.target.value);
                    update("passengers", String(Number(form.adults || 0) + Number(e.target.value || 0)));
                  }}
                />
              </label>

              {trip === "Airport Transfer" && (
                <label className="block text-xs font-semibold tracking-wide text-slate-500">
                  Flight Number
                  <input
                    className={fieldClass}
                    placeholder="Enter flight number (e.g. UL 101)"
                    value={form.flight}
                    onChange={(e) => update("flight", e.target.value)}
                  />
                </label>
              )}

            </div>

            <button
              type="submit"
              className="mt-3 flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-eme-orange px-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(249,115,22,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-[0_12px_24px_rgba(249,115,22,0.28)]"
            >
              <Search size={17} />
              Search Vehicles
              <ArrowRight size={16} />
            </button>
          </BookingLocationMap>
        </>
      ) : (
        /* Private Driver / Tailor Made */
       <section className="mt-3 w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-5">
       
          <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch lg:gap-6">
            {/* LEFT SIDE - BOOKING FORM */}
            <div className="w-full min-w-0 space-y-3 sm:space-y-4">
              <div>
                <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  {trip === "Tailor Made" && (
                    <div className="min-w-0">
                      <GooglePlacePicker
                        value={form.pickup}
                        label="Pickup Location"
                        onSelect={(address, location) => {
                          update("pickup", address);
                          update("pickupLocation", location);
                        }}
                        onTyping={(value) => {
                          update("pickup", value);
                          update("pickupLocation", null);
                        }}
                      />
                    </div>
                  )}

                  <label className="block min-w-0 text-xs font-semibold tracking-wide text-slate-500">
                    <CalendarDays size={12} className="mr-1 inline text-eme-orange" />
                    Start Date <span className="text-rose-500">*</span>
                    <input
                      className={fieldClass}
                      required
                      type="date"
                      min={localToday()}
                      value={form.date}
                      onChange={(e) => {
                        const nextStart = e.target.value;
                        const [year, month, day] = nextStart.split("-").map(Number);
                        const nextDay = new Date(year, month - 1, day + 1);
                        const minEnd = `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, "0")}-${String(nextDay.getDate()).padStart(2, "0")}`;
                        setForm((prev) => ({
                          ...prev,
                          date: nextStart,
                          endDate: prev.endDate && prev.endDate < minEnd ? "" : prev.endDate,
                        }));
                      }}
                    />
                  </label>

                  <label className="block min-w-0 text-xs font-semibold tracking-wide text-slate-500">
                    <CalendarDays size={12} className="mr-1 inline text-eme-orange" />
                    End Date <span className="text-rose-500">*</span>
                    <input
                      className={fieldClass}
                      required
                      type="date"
                      min={minimumEndDate}
                      value={form.endDate}
                      onChange={(e) => update("endDate", e.target.value)}
                    />
                  </label>

                  <label className="block min-w-0 text-xs font-semibold tracking-wide text-slate-500">
                    <Clock3 size={12} className="mr-1 inline text-eme-orange" />
                    Pickup Time <span className="text-rose-500">*</span>
                    <input
                      className={fieldClass}
                      required
                      type="time"
                      value={form.time}
                      onChange={(e) => update("time", e.target.value)}
                    />
                  </label>

                  <label className="block min-w-0 text-xs font-semibold tracking-wide text-slate-500">
                    <Users size={12} className="mr-1 inline text-eme-orange" />
                    Adults <span className="text-rose-500">*</span>
                    <input
                      className={fieldClass}
                      required
                      type="number"
                      min="1"
                      max="100"
                      value={form.adults}
                      onChange={(e) => update("adults", e.target.value)}
                    />
                  </label>

                  <label className="block min-w-0 text-xs font-semibold tracking-wide text-slate-500">
                    <Users size={12} className="mr-1 inline text-eme-orange" />
                    Children
                    <input
                      className={fieldClass}
                      type="number"
                      min="0"
                      max="100"
                      value={form.children}
                      onChange={(e) => update("children", e.target.value)}
                    />
                  </label>
                </div>
              </div>

              {/* POPULAR DESTINATIONS - SELECT ON THE LEFT */}
              {trip === "Tailor Made" && (
                <div className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3">
                  <div className="mb-2">
                    <h4 className="text-xs font-extrabold text-eme-navy">Selected Your Destinations</h4>
                    
                  </div>
                  <div className="flex min-w-0 flex-wrap gap-1.5 sm:gap-2">
                    {popular.map((place) => (
                      <button
                        key={place}
                        type="button"
                        onClick={() => addStop(place)}
                        disabled={Boolean(resolvingPopular) || stops.some((value) => value.trim().toLocaleLowerCase() === place.toLocaleLowerCase())}
                        className={`max-w-full rounded-lg border px-2 py-1.5 text-[10px] font-semibold leading-tight transition disabled:cursor-not-allowed disabled:opacity-60 sm:px-2.5 sm:text-[11px] ${
                          stops.some((value) => value.trim().toLocaleLowerCase() === place.toLocaleLowerCase())
                            ? "border-orange-400 bg-orange-50 text-orange-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:bg-orange-50"
                        }`}
                      >
                        {resolvingPopular === place ? "Finding..." : place}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ADD A NEW LOCATION - GOOGLE SEARCH IS KEPT SEPARATE FROM SELECTED ITEMS */}
              <div className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3">
                <div className="mb-2">
                  <h4 className="text-xs font-extrabold text-eme-navy">Add New Location</h4>
                  
                </div>
                <GooglePlacePicker
                  key="tailor-made-add-location"
                  value={newLocationQuery}
                  label={null}
                  required={false}
                  enableAutocomplete={true}
                  preferName={true}
                  placeholder="Type a location to search Google Maps..."
                  onTyping={(text) => {
                    setNewLocationQuery(text);
                    setDuplicateLocationError("");
                  }}
                  onSelect={(name, location, placeDetails) => {
                    const duplicate = Object.values(stopDetails).some(
                      (item) => item?.placeId === placeDetails?.placeId
                    ) || stops.some(
                      (item) => item.trim().toLowerCase() === name.trim().toLowerCase()
                    );

                    if (duplicate) {
                      setDuplicateLocationError("This location has already been added. Please choose a different location.");
                      setNewLocationQuery("");
                      return;
                    }

                    setDuplicateLocationError("");
                    const targetIndex = stops.length;
                    setStops((old) => [...old, name]);
                    setStopDetails((old) => ({
                      ...old,
                      [targetIndex]: { ...placeDetails, name, location },
                    }));
                    setNewLocationQuery("");
                  }}
                />
                {duplicateLocationError && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="mt-2 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-rose-700"
                  >
                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-100 text-[10px] font-extrabold text-rose-700">!</span>
                    <span>{duplicateLocationError}</span>
                  </div>
                )}
              </div>

              {/* SELECTED DESTINATIONS - DISPLAY ONLY, NO GOOGLE DROPDOWN HERE */}
              <div className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3">
                

                {stops.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
                    Select a popular destination.
                  </p>
                ) : (
                  <div className="min-w-0 space-y-2.5">
                    {stops.map((stop, i) => (
                      <div className="grid min-w-0 grid-cols-[28px_minmax(0,1fr)_32px] items-center gap-1.5 sm:gap-2" key={`${stopDetails[i]?.placeId || stop}-${i}`}>
                        <span className="flex h-8 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-[11px] font-extrabold text-white">
                          {i + 1}
                        </span>

                        <div className="flex min-h-10 min-w-0 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-eme-navy">
                          <span className="min-w-0 break-words">{stop}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setStops((old) => old.filter((_, j) => j !== i));
                            setStopDetails((old) => {
                              const next = {};
                              Object.entries(old).forEach(([key, value]) => {
                                const index = Number(key);
                                if (index < i) next[index] = value;
                                if (index > i) next[index - 1] = value;
                              });
                              return next;
                            });
                          }}
                          className="flex h-9 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                          aria-label={`Remove destination ${i + 1}`}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-eme-orange px-3 py-3 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(249,115,22,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-orange-600 sm:min-h-[50px] sm:px-4 sm:text-sm"
              >
                <Search size={17} />
                Search Vehicles
                <ArrowRight size={16} />
              </button>
            </div>

            {/* RIGHT SIDE - SRI LANKA MAP WITH HOVER MAGNIFIER */}
            <div className="w-full min-w-0">
              <div className="flex min-h-[320px] w-full min-w-0 items-center justify-center overflow-hidden rounded-[28px]  sm:min-h-[420px] sm:p-3 md:min-h-[520px] md:p-4 lg:h-full lg:min-h-[700px]  xl:min-h-[760px] xl:p-4">
                <MagnifierMap
                  src={sriLankaTravelMap}
                  alt="Sri Lanka travel map. Hover over the map to magnify place names, icons and routes."
                  imageClassName="block h-auto max-h-[300px] w-full max-w-[320px] select-none !rounded-[28px] object-contain sm:max-h-[400px] sm:max-w-[380px] md:max-h-[500px] md:max-w-[460px] lg:h-auto lg:max-h-[900px] lg:w-full lg:max-w-[500px] xl:h-full xl:max-h-[740px] xl:max-w-[540px]"
                />
              </div>
            </div>
          </div>

          {/* TOUR DURATION */}
          {duration > 0 && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50 p-3">
              <div>
                <p className="text-[13px] text-slate-600">Tour Duration</p>
                <p className="text-lg font-extrabold text-slate-900">
                  {duration} Day{duration !== 1 ? "s" : ""}
                </p>
              </div>
              <p className="text-right text-xs font-bold text-slate-700">
                {stops.filter(Boolean).length} destination
                {stops.filter(Boolean).length !== 1 ? "s" : ""}
                <br />
                {Number(form.adults) + Number(form.children)} passengers
              </p>
            </div>
          )}
        </section>
      )}

    </form>
  );
}
