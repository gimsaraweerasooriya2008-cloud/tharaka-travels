import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, ImagePlus, MapPin, Moon, CalendarDays, X, LoaderCircle } from 'lucide-react'
import api, { payload } from './api'
import { imageUrl } from '../utils/media'
import { validateImageFiles, friendlyUploadError } from './imageUpload'

const blankLocation = () => ({ id: null, name: '', region: '', short_description: '', details: '', latitude: '', longitude: '', sort_order: '', image_files: [], existingImages: [] })
const blankDay = (dayNumber) => ({ day_number: dayNumber, day_title: '', overnight_location: '', night_count: 0, locations: [blankLocation()] })
const readList = value => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : []
const imageUrlLocal = (value) => imageUrl(value, 'tour')


export default function PackageLocationBuilder({ tourPackage, onClose, onSaved }) {
  const [days, setDays] = useState([blankDay(1)])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [initialIds, setInitialIds] = useState([])

  useEffect(() => {
    let active = true
    async function loadItinerary() {
      setLoading(true); setError('')
      try {
        const response = payload(await api.get('/admin/package-locations', { params: { tour_package_id: tourPackage.id } }))
        const rows = readList(response).sort((a,b) => Number(a.day_number || 1) - Number(b.day_number || 1) || Number(a.sort_order || 0) - Number(b.sort_order || 0))
        if (!active) return
        setInitialIds(rows.map(row => row.id))
        const maxExisting = Math.max(1, ...rows.map(row => Number(row.day_number || 1)))
        const count = Math.max(Number(tourPackage.duration_days || 1), maxExisting)
        const built = Array.from({ length: count }, (_, index) => {
          const dayNumber = index + 1
          const dayRows = rows.filter(row => Number(row.day_number || 1) === dayNumber)
          if (!dayRows.length) return blankDay(dayNumber)
          const first = dayRows[0]
          return {
            day_number: dayNumber,
            day_title: first.day_title || '',
            overnight_location: first.overnight_location || '',
            night_count: Math.max(0, ...dayRows.map(row => Number(row.night_count || 0))),
            locations: dayRows.map(row => ({
              id: row.id, name: row.name || '', region: row.region || '', short_description: row.short_description || '', details: row.details || '',
              latitude: row.latitude ?? '', longitude: row.longitude ?? '', sort_order: row.sort_order ?? '', image_files: [],
              existingImages: row.image_urls?.length ? row.image_urls : (row.image_url ? [row.image_url] : []),
            })),
          }
        })
        setDays(built)
      } catch (e) {
        if (active) { setError(e.response?.data?.message || 'Could not load this package itinerary.'); setDays(Array.from({length: Math.max(1,Number(tourPackage.duration_days||1))},(_,i)=>blankDay(i+1))) }
      } finally { if (active) setLoading(false) }
    }
    loadItinerary()
    return () => { active = false }
  }, [tourPackage.id, tourPackage.duration_days])

  const updateDay = (dayIndex, patch) => setDays(current => current.map((day, index) => index === dayIndex ? { ...day, ...patch } : day))
  const changeDayCount = value => {
    const count = Math.max(1, Math.min(90, Number(value) || 1))
    setDays(current => Array.from({ length: count }, (_, index) => current.find(day => Number(day.day_number) === index + 1) || blankDay(index + 1)))
  }
  const updateLocation = (dayIndex, locationIndex, key, value) => setDays(current => current.map((day, dIndex) => dIndex !== dayIndex ? day : ({ ...day, locations: day.locations.map((location, lIndex) => lIndex === locationIndex ? { ...location, [key]: value } : location) })))
  const addLocation = dayIndex => setDays(current => current.map((day,index) => index === dayIndex ? { ...day, locations: [...day.locations, blankLocation()] } : day))
  const removeLocation = (dayIndex, locationIndex) => setDays(current => current.map((day,index) => index !== dayIndex ? day : ({ ...day, locations: day.locations.length > 1 ? day.locations.filter((_,i)=>i!==locationIndex) : [blankLocation()] })))
  const selectedCount = useMemo(() => days.reduce((sum,day)=>sum+day.locations.filter(location=>location.name.trim()).length,0), [days])

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const rows = days.flatMap(day => day.locations.filter(location => location.name.trim()).map(location => ({ day, location })))
      if (!rows.length) throw new Error('Add at least one location name before saving.')
      const currentIds = rows.map(({location})=>location.id).filter(Boolean)
      for (const { day, location } of rows) {
        const body = new FormData()
        body.append('tour_package_id', String(tourPackage.id))
        body.append('day_number', String(day.day_number))
        body.append('day_title', day.day_title || '')
        body.append('overnight_location', day.overnight_location || '')
        body.append('night_count', String(day.night_count || 0))
        body.append('name', location.name.trim())
        body.append('region', location.region || '')
        body.append('short_description', location.short_description || '')
        body.append('details', location.details || '')
        body.append('latitude', location.latitude === '' ? '' : String(location.latitude))
        body.append('longitude', location.longitude === '' ? '' : String(location.longitude))
        body.append('sort_order', location.sort_order === '' ? String(day.day_number) : String(location.sort_order))
        ;(location.image_files || []).forEach(file => body.append('image_files[]', file))
        if (location.id) { body.append('_method','PUT'); await api.post(`/admin/package-locations/${location.id}`, body) }
        else await api.post('/admin/package-locations', body)
      }
      const idsToDelete = initialIds.filter(id => !currentIds.includes(id))
      for (const id of idsToDelete) await api.delete(`/admin/package-locations/${id}`)
      onSaved?.()
    } catch (e) {
      const errors = e.response?.data?.errors
      setError(e.response?.status===413 ? friendlyUploadError(e) : errors ? Object.values(errors).flat().join(' ') : e.response?.data?.message || e.message || 'Could not save the itinerary.')
    } finally { setSaving(false) }
  }

  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5"><div className="max-h-[95vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-500">Day-by-day itinerary</p><h2 className="mt-1 text-xl font-extrabold text-[#123b5d]">{tourPackage.name}</h2><p className="mt-1 text-sm text-slate-500">Add several locations to each day, upload multiple photos and set overnight details.</p></div><button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button></div>
    {loading ? <div className="grid min-h-64 place-items-center text-sm text-slate-500"><span><LoaderCircle className="mx-auto mb-2 animate-spin"/>Loading saved itinerary…</span></div> : <form onSubmit={submit} className="max-h-[calc(95vh-84px)] space-y-5 overflow-y-auto p-4 sm:p-6">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Package</p><p className="mt-1 font-bold text-[#123b5d]">{tourPackage.name}</p></div><label className="text-sm font-semibold text-slate-700">Number of itinerary days<input type="number" min="1" max="90" value={days.length} onChange={e=>changeDayCount(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"/></label><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Locations in form</p><p className="mt-1 font-bold text-[#123b5d]">{selectedCount}</p><p className="mt-1 text-xs text-slate-500">Saved locations are loaded for editing, not duplicated.</p></div></div>
      {days.map((day,dayIndex)=><section key={day.day_number} className="overflow-hidden rounded-2xl border border-slate-200"><div className="flex flex-wrap items-center justify-between gap-3 bg-[#123b5d] px-4 py-3 text-white"><div className="flex items-center gap-2 font-bold"><CalendarDays size={18}/>Day {day.day_number}</div><label className="flex items-center gap-2 text-sm font-semibold"><Moon size={16}/>Overnight nights<input type="number" min="0" max="30" value={day.night_count} onChange={e=>updateDay(dayIndex,{night_count:Math.max(0,Number(e.target.value)||0)})} className="w-20 rounded-lg border border-white/30 bg-white px-2 py-2 text-slate-900"/></label></div>
        <div className="grid gap-3 border-b border-slate-100 bg-slate-50 p-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Day title / route<input value={day.day_title} onChange={e=>updateDay(dayIndex,{day_title:e.target.value})} placeholder="e.g. Dambulla to Sigiriya" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"/></label><label className="text-sm font-semibold text-slate-700">Overnight location<input value={day.overnight_location} onChange={e=>updateDay(dayIndex,{overnight_location:e.target.value})} placeholder="e.g. Sigiriya / Habarana" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal"/></label></div>
        <div className="space-y-4 p-4">{day.locations.map((location,locationIndex)=><article key={location.id || `${day.day_number}-${locationIndex}`} className="rounded-xl border border-slate-200 p-4"><div className="mb-4 flex items-center justify-between"><h3 className="flex items-center gap-2 font-bold text-slate-800"><MapPin size={17} className="text-orange-500"/>Location {locationIndex+1}</h3><button type="button" onClick={()=>removeLocation(dayIndex,locationIndex)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"><Trash2 size={14}/>Remove</button></div><div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Location name<input required value={location.name} onChange={e=>updateLocation(dayIndex,locationIndex,'name',e.target.value)} placeholder="e.g. Sigiriya Rock Fortress" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700">Region / city<input value={location.region} onChange={e=>updateLocation(dayIndex,locationIndex,'region',e.target.value)} placeholder="e.g. Sigiriya, Sri Lanka" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Short description<textarea rows="2" value={location.short_description} onChange={e=>updateLocation(dayIndex,locationIndex,'short_description',e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Full itinerary / details<textarea rows="4" value={location.details} onChange={e=>updateLocation(dayIndex,locationIndex,'details',e.target.value)} placeholder="Write the day's visit details and suggested activities." className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700">Map latitude<input type="number" step="any" value={location.latitude} onChange={e=>updateLocation(dayIndex,locationIndex,'latitude',e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700">Map longitude<input type="number" step="any" value={location.longitude} onChange={e=>updateLocation(dayIndex,locationIndex,'longitude',e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal"/></label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2"><span className="flex items-center gap-2"><ImagePlus size={16} className="text-orange-500"/>Add location photos (multiple)</span><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{const files=Array.from(e.target.files||[]);const issue=validateImageFiles(files);if(issue){setError(issue);e.target.value='';return}setError('');updateLocation(dayIndex,locationIndex,'image_files',files)}} className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700"/><span className="mt-1 block text-xs font-normal text-slate-500">JPG, PNG or WEBP, max 5 MB each. {location.image_files.length ? `${location.image_files.length} new photo(s) selected.` : ''}</span>{location.existingImages.length>0&&<div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{location.existingImages.map((image,index)=><div key={`${image}-${index}`} className="overflow-hidden rounded-lg border border-slate-200"><img loading="lazy" decoding="async" src={imageUrlLocal(image)} alt={`${location.name} saved ${index+1}`} className="h-24 w-full object-cover" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/images/tour-placeholder.svg'}}/><p className="truncate px-2 py-1 text-[18px] text-slate-500">Saved photo {index+1}</p></div>)}</div>}</label>
        </div></article>)}<button type="button" onClick={()=>addLocation(dayIndex)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-orange-300 px-4 py-3 text-sm font-bold text-orange-600 hover:bg-orange-50"><Plus size={17}/>Add another location to Day {day.day_number}</button></div>
      </section>)}
      {error&&<div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-100 bg-white pt-4"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button type="submit" disabled={saving} className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving itinerary…':'Save itinerary'}</button></div>
    </form>}
  </div></div>
}
