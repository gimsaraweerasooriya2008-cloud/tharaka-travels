import { useEffect, useRef, useState } from "react";
import { LoaderCircle, MapPin, Search } from "lucide-react";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-eme-navy outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-eme-orange focus:ring-4 focus:ring-orange-100";

async function getPlacesLibrary() {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!key) {
    throw new Error("Google Maps API key is missing. Please check VITE_GOOGLE_MAPS_API_KEY.");
  }

  if (!window.__emeGoogleMapsPromise) {
    window.__emeGoogleMapsPromise = new Promise((resolve, reject) => {
      if (window.google?.maps?.importLibrary) {
        resolve(window.google);
        return;
      }

      const callbackName = "__emeGoogleMapsReady";
      window[callbackName] = () => {
        delete window[callbackName];
        resolve(window.google);
      };

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
        key
      )}&loading=async&callback=${callbackName}&v=weekly`;
      script.async = true;
      script.defer = true;

      script.onerror = () => {
        delete window[callbackName];
        window.__emeGoogleMapsPromise = null;
        reject(new Error("Google Maps failed to load. Check your API key and Places API access."));
      };

      document.head.appendChild(script);
    });
  }

  const google = await window.__emeGoogleMapsPromise;
  return google.maps.importLibrary("places");
}

function toPlaceDetails(place, prediction, fallbackName = "") {
  const name = place.displayName || fallbackName || prediction?.text?.toString() || "";
  const address = place.formattedAddress || name;
  const location = place.location
    ? {
        lat: Number(place.location.lat()),
        lng: Number(place.location.lng()),
      }
    : null;

  if (!address || !place.id || !location ||
      !Number.isFinite(location.lat) || !Number.isFinite(location.lng)) {
    throw new Error("Google Maps did not return a complete address and map coordinates. Please select another suggestion.");
  }

  return {
    name,
    address,
    placeId: place.id || prediction?.placeId || null,
    location,
  };
}

// Used by the Popular Sri Lanka Destinations chips. Resolve the clicked
// destination against Google Places and return the same data as autocomplete.
export async function resolveGooglePlace(query) {
  const places = await getPlacesLibrary();
  const searchText = /sri\s*lanka/i.test(query) ? query : `${query}, Sri Lanka`;

  const response = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input: searchText,
    includedRegionCodes: ["lk"],
  });

  const predictions = (response.suggestions || [])
    .map((item) => item.placePrediction)
    .filter(Boolean);

  if (!predictions.length) {
    throw new Error(`Google Maps could not find "${query}". Please try searching manually.`);
  }

  // Prefer an exact/leading match to avoid choosing a similarly named place.
  const normalizedQuery = query.trim().toLowerCase();
  const prediction = predictions.find((item) => {
    const text = item.text.toString().toLowerCase();
    return text === normalizedQuery || text.startsWith(`${normalizedQuery},`);
  }) || predictions[0];

  const place = prediction.toPlace();
  await place.fetchFields({
    fields: ["id", "formattedAddress", "location", "displayName"],
  });

  return toPlaceDetails(place, prediction, query);
}

export default function GooglePlacePicker({
  value = "",
  onSelect,
  onTyping,
  label = "Pickup Location",
  placeholder,
  showLabelIcon = true,
  enableAutocomplete = true,
  preferName = false,
  required = true,
}) {
  const inputPlaceholder = placeholder ?? (label ? "Enter pickup location" : "Search a destination in Google Maps");
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selectedRef = useRef(false);
  const requestRef = useRef(0);

  useEffect(() => {
    if (value !== query) {
      // Parent-driven values are already chosen values (for example, a
      // Popular Destination chip or a Google result). Do not reopen the list.
      selectedRef.current = Boolean(value);
      requestRef.current += 1; // invalidate any autocomplete request in flight
      setQuery(value || "");
      setSuggestions([]);
      setLoading(false);
      setError("");
    }
    // Synchronize only when the parent value changes. The query is deliberately
    // omitted: typing updates both the local and parent value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!enableAutocomplete || query.trim().length < 3 || selectedRef.current) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const requestId = ++requestRef.current;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const places = await getPlacesLibrary();
        const response = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query.trim(),
          includedRegionCodes: ["lk"],
        });

        if (!cancelled && requestId === requestRef.current) {
          setSuggestions(
            (response.suggestions || [])
              .filter((item) => item.placePrediction)
              .slice(0, 7)
          );
        }
      } catch (err) {
        if (!cancelled && requestId === requestRef.current) {
          setSuggestions([]);
          setError(err.message || "Location search failed.");
        }
      } finally {
        if (!cancelled && requestId === requestRef.current) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, enableAutocomplete]);

  const choose = async (prediction) => {
    // Close immediately and invalidate pending autocomplete responses. This
    // prevents an older request from reopening the dropdown after selection.
    selectedRef.current = true;
    const selectionRequestId = ++requestRef.current;
    setSuggestions([]);
    setError("");
    setLoading(true);

    try {
      const place = prediction.toPlace();
      await place.fetchFields({
        fields: ["id", "formattedAddress", "location", "displayName"],
      });

      // Ignore this result if the customer has started typing a new query.
      if (selectionRequestId !== requestRef.current) return;

      const details = toPlaceDetails(place, prediction);
      const displayValue = preferName ? details.name : details.address;
      setQuery(displayValue);
      setSuggestions([]);
      onSelect?.(displayValue, details.location, details);
    } catch (err) {
      if (selectionRequestId === requestRef.current) {
        // Keep the list closed after a failed selection. The customer can edit
        // the input to trigger a fresh Google search.
        selectedRef.current = true;
        setError(err.message || "Could not select this Google Maps location.");
      }
    } finally {
      if (selectionRequestId === requestRef.current) setLoading(false);
    }
  };

  return (
    <label className="relative block text-xs font-semibold tracking-wide text-slate-600">
      {label ? (
        <span className="mb-1.5 block">
          {showLabelIcon && <MapPin size={13} className="mr-1 inline text-eme-orange" />}
          {label} <span className="text-rose-500">*</span>
        </span>
      ) : null}

      <div className="relative">
        <input
          className={`${label ? inputClass : inputClass.replace("mt-1.5 ", "")} pr-10`}
          required={required}
          autoComplete="off"
          value={query}
          placeholder={inputPlaceholder}
          aria-autocomplete="list"
          onChange={(event) => {
            const text = event.target.value;
            selectedRef.current = false;
            requestRef.current += 1; // cancel stale results from the previous query
            setQuery(text);
            setError("");
            setSuggestions([]);
            onTyping?.(text);
          }}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
          {loading ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />}
        </span>
      </div>

      {suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
          {suggestions.map((item, index) => (
            <button
              key={item.placePrediction?.placeId || index}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item.placePrediction)}
              className="flex w-full items-start gap-2 border-b border-slate-100 px-3 py-3 text-left text-sm text-slate-700 last:border-0 hover:bg-orange-50"
            >
              <MapPin size={15} className="mt-0.5 shrink-0 text-eme-orange" />
              <span>{item.placePrediction.text.toString()}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <span className="mt-1 block text-[11px] font-medium text-rose-600">{error}</span>
      )}
    </label>
  );
}

