import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, RefreshCw, Plus, Pencil, Trash2, Images, Eye, CalendarDays, MapPin, Moon, X, ChevronLeft, ChevronRight, Route, CheckCircle2, ImagePlus, Upload, FileSpreadsheet, Download } from 'lucide-react'
import api, { payload } from './api'
import { imageUrl } from '../utils/media'
import PackageLocationBuilder from './PackageLocationBuilder'
import AdminConfirmDialog from './AdminConfirmDialog'
import { validateImageFiles, friendlyUploadError } from './imageUpload'

const blankPackage = () => ({ name: '', category: 'cultural', tour_category_id: '', short_description: '', description: '', route_overview: '', highlights: '', inclusions: '', exclusions: '', duration_days: 1, price_from: '', sort_order: 0, is_active: '0', cover_image_file: null })
const titleCase = value => String(value || '').replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
const imageUrlLocal = (value) => imageUrl(value, 'tour')

const money = value => value === null || value === undefined || value === '' ? 'Price on request' : `LKR ${Number(value).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const readList = value => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : []

export default function TourPackagesManager() {
  const [packages, setPackages] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [packageModal, setPackageModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blankPackage())
  const [itineraryPackage, setItineraryPackage] = useState(null)
  const [viewingPackage, setViewingPackage] = useState(null)
  const [importModal, setImportModal] = useState(false)
  const [importCsv, setImportCsv] = useState(null)
  const [importImages, setImportImages] = useState([])
  const [importing, setImporting] = useState(false)
  const [locations, setLocations] = useState([])
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const pageSize = 8

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setPackages(readList(payload(await api.get('/admin/tour-packages')))) }
    catch (e) { setError(e.response?.data?.message || 'Could not load tour packages. Check the Laravel API connection.'); setPackages([]) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { const timer = window.setTimeout(() => { load() }, 0); return () => window.clearTimeout(timer) }, [load])
  useEffect(() => { api.get('/tour-categories').then(r => setCategories(readList(payload(r)))).catch(() => setCategories([])) }, [])

  const filtered = useMemo(() => packages.filter(item => `${item.name || ''} ${item.category || ''}`.toLowerCase().includes(search.toLowerCase())), [packages, search])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const shown = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const openCreate = () => { setEditing(null); setForm(blankPackage()); setError(''); setPackageModal(true) }
  const openEdit = item => {
    setEditing(item)
    setForm({ ...blankPackage(), ...item, tour_category_id: String(item.tour_category_id || ''), is_active: item.is_active ? '1' : '0', cover_image_file: null })
    setError(''); setPackageModal(true)
  }
  const savePackage = async event => {
    event.preventDefault(); const uploadIssue = validateImageFiles(form.cover_image_file instanceof File ? [form.cover_image_file] : []); if (uploadIssue) { setError(uploadIssue); return } setSaving(true); setError(''); setNotice('')
    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'cover_image_file') { if (value instanceof File) body.append(key, value) }
        else if (value !== null && value !== undefined && value !== '') body.append(key, String(value))
      })
      body.set('is_active', String(form.is_active === '1' || form.is_active === true ? 1 : 0))
      if (editing) { body.append('_method', 'PUT'); await api.post(`/admin/tour-packages/${editing.id}`, body) }
      else await api.post('/admin/tour-packages', body)
      setPackageModal(false); setNotice(`Tour package ${editing ? 'updated' : 'created'} successfully.`); await load()
    } catch (e) {
      const errors = e.response?.data?.errors
      setError(e.response?.status===413 ? friendlyUploadError(e) : errors ? Object.values(errors).flat().join(' ') : e.response?.data?.message || 'Could not save the tour package.')
    } finally { setSaving(false) }
  }
  const deletePackage = item => setPendingDelete(item)
  const confirmDeletePackage = async () => {
    if (!pendingDelete) return
    setDeleteBusy(true); setError(''); setNotice('')
    try { await api.delete(`/admin/tour-packages/${pendingDelete.id}`); setNotice('Tour package deleted.'); setPendingDelete(null); await load() }
    catch (e) { setError(e.response?.data?.message || 'Could not delete this tour package.') }
    finally { setDeleteBusy(false) }
  }
  const openItinerary = async item => {
    setError('')
    try {
      const result = payload(await api.get('/admin/package-locations', { params: { tour_package_id: item.id } }))
      const found = readList(result).sort((a,b) => Number(a.day_number || 1) - Number(b.day_number || 1) || Number(a.sort_order || 0) - Number(b.sort_order || 0))
      setLocations(found); setViewingPackage(item)
    } catch (e) { setError(e.response?.data?.message || 'Could not load this package itinerary.') }
  }
  const downloadImportTemplate = () => {
    const headers = [
      'package_name','category','duration_days','price_lkr','short_description','description',
      'route_overview','highlights','inclusions','exclusions','publish','sort_order','cover_image',
      'day_number','day_title','location_name','region','overnight_location','night_count',
      'location_short_description','location_details','location_images','location_sort_order'
    ]
    const example = [
      'Ella Adventure Tour','hill_country','3','150000','Explore Ella and its surroundings',
      'A three-day private tour in Ella.','Colombo -> Ella','Nine Arch Bridge; Little Adams Peak',
      'Private transport; Driver','Meals; Entrance tickets','1','0','ella-main.webp',
      '1','Arrival in Ella','Nine Arch Bridge','Ella','Ella','1','Visit the famous railway bridge',
      'Enjoy the scenic Nine Arch Bridge.','ella-bridge-1.webp;ella-bridge-2.webp','0'
    ]
    const csv = [headers, example].map(row => row.map(value => `"${String(value).replaceAll('"','""')}"`).join(',')).join('\r\n')
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'eme-travels-package-import-template.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const importPackages = async event => {
    event.preventDefault()
    if (!importCsv) {
      setError('Please select the completed Excel/CSV template.')
      return
    }
    setImporting(true)
    setError('')
    setNotice('')
    try {
      const body = new FormData()
      body.append('csv_file', importCsv)
      importImages.forEach(file => body.append('images[]', file))
      const response = await api.post('/admin/tour-packages/import', body)
      const result = payload(response) || {}
      const summary = `${result.packages_created || 0} created, ${result.packages_updated || 0} updated, ${result.locations_saved || 0} itinerary locations saved.`
      const warnings = Array.isArray(result.warnings) && result.warnings.length
        ? ` Warnings: ${result.warnings.slice(0, 3).join(' ')}`
        : ''
      setNotice(summary + warnings)
      setImportModal(false)
      setImportCsv(null)
      setImportImages([])
      await load()
    } catch (e) {
      const errors = e.response?.data?.errors
      setError(errors ? Object.values(errors).flat().join(' ') : e.response?.data?.message || 'Package import failed. Check the CSV headings and image filenames.')
    } finally {
      setImporting(false)
    }
  }

  const locationCount = item => Number(item.locations_count ?? item.locations?.length ?? 0)
  const days = [...new Set(locations.map(item => Number(item.day_number || 1)))].sort((a,b) => a-b)

  return <div className="space-y-5">
   

<div className="flex flex-wrap gap-2">
  <button
    onClick={() => {
      setImportModal(true)
      setError('')
    }}
    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-eme-navy bg-eme-navy px-4 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-slate-800"
  >
    <FileSpreadsheet size={18} />
    Excel / CSV Import
  </button>

  <button
    onClick={openCreate}
    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-orange-600"
  >
    <Plus size={18} />
    Add Tour Package
  </button>
</div>



    {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
    {notice && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"><CheckCircle2 size={17}/>{notice}</div>}

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-lg font-bold text-slate-900">Manage packages</h3><p className="mt-1 text-sm text-slate-500">Package details and itinerary are managed together here.</p></div><div className="flex flex-wrap gap-2"><label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search packages…" className="w-44 py-2 text-sm outline-none"/></label><button onClick={load} className="rounded-xl border border-slate-200 px-3 text-slate-600 hover:bg-slate-50" title="Refresh"><RefreshCw size={17}/></button></div></div>
      {loading ? <div className="p-12 text-center text-sm text-slate-400">Loading tour packages…</div> : <>
        <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">{shown.map(item => <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="relative h-44 bg-slate-100">{(item.cover_image || item.locations?.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || item.locations?.find(loc => loc.image_url)?.image_url) ? <img loading="lazy" decoding="async" src={imageUrlLocal(item.cover_image || item.locations?.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || item.locations?.find(loc => loc.image_url)?.image_url)} alt={item.name} className="h-full w-full object-cover" onError={e => { e.currentTarget.onerror=null; e.currentTarget.src='/images/tour-placeholder.svg' }}/> : <img loading="lazy" decoding="async" src="/images/tour-placeholder.svg" alt="Tour package image placeholder" className="h-full w-full object-cover" />}<span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#123b5d]">{(() => { const category = categories.find(value => Array.isArray(value) ? value[0] === item.category : String(value?.slug ?? value?.category ?? value?.id ?? '') === String(item.category ?? '')); return (Array.isArray(category) ? category[1] : category?.name ?? category?.title) || titleCase(typeof item.category === 'object' ? item.category?.name : item.category); })()}</span><span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${item.is_active?'bg-emerald-100 text-emerald-700':'bg-slate-100 text-slate-600'}`}>{item.is_active?'Published':'Draft'}</span></div>
          <div className="p-4"><h4 className="text-lg font-extrabold text-slate-900">{item.name}</h4><p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{item.short_description || 'Add a short package introduction.'}</p><div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3"><div><p className="text-[13px] uppercase text-slate-400">Duration</p><p className="mt-1 text-sm font-bold text-[#123b5d]">{item.duration_days || 1} days</p></div><div><p className="text-[13px] uppercase text-slate-400">Locations</p><p className="mt-1 text-sm font-bold text-[#123b5d]">{locationCount(item)}</p></div><div><p className="text-[13px] uppercase text-slate-400">Starting price</p><p className="mt-1 text-sm font-bold text-[#123b5d]">{money(item.price_from)}</p></div></div><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => openItinerary(item)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#123b5d] px-3 py-2.5 text-sm font-bold text-white hover:bg-[#0d2e49]"><Eye size={16}/> View itinerary</button><button onClick={() => setItineraryPackage(item)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 py-2.5 text-sm font-bold text-white hover:bg-orange-600"><CalendarDays size={16}/> Manage days</button></div><div className="mt-2 flex gap-2"><button onClick={() => openEdit(item)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Pencil size={15}/> Edit package</button><button onClick={() => deletePackage(item)} className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50" title="Delete package"><Trash2 size={15}/></button></div></div>
        </article>)}{!shown.length && <div className="col-span-full rounded-xl border border-dashed border-slate-200 p-12 text-center"><Route className="mx-auto text-slate-300" size={30}/><p className="mt-3 font-bold text-slate-700">No tour packages found</p><p className="mt-1 text-sm text-slate-500">Add a package to start building day-wise locations.</p></div>}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4"><p className="text-sm text-slate-500">Showing {filtered.length ? (currentPage-1)*pageSize+1 : 0}–{Math.min(currentPage*pageSize,filtered.length)} of {filtered.length} packages</p><div className="flex items-center gap-2"><button disabled={currentPage<=1} onClick={()=>setPage(p=>Math.max(1,p-1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronLeft size={17}/></button><span className="px-2 text-sm font-semibold text-slate-600">Page {currentPage} of {pageCount}</span><button disabled={currentPage>=pageCount} onClick={()=>setPage(p=>Math.min(pageCount,p+1))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronRight size={17}/></button></div></div>
      </>}</section>

    {importModal && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5" onClick={() => !importing && setImportModal(false)}>
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-500">Bulk package uploader</p><h3 className="mt-1 text-2xl font-extrabold text-[#123b5d]">Import packages from Excel</h3><p className="mt-2 text-sm leading-6 text-slate-500">Download the template, fill it in Excel, save it as CSV UTF-8, then upload the CSV together with its photos.</p></div>
          <button type="button" onClick={() => setImportModal(false)} disabled={importing} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button>
        </div>
        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold text-[#123b5d]">Step 1 – Download the Excel template</p><p className="mt-1 text-xs text-slate-600">Open the downloaded CSV in Excel and enter one row per itinerary location.</p></div><button type="button" onClick={downloadImportTemplate} className="inline-flex items-center gap-2 rounded-lg bg-[#123b5d] px-3 py-2 text-sm font-bold text-white"><Download size={16}/> Download template</button></div>
        </div>
        <form onSubmit={importPackages} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Step 2 – Upload completed Excel CSV file<input required type="file" accept=".csv,text/csv" onChange={e => setImportCsv(e.target.files?.[0] || null)} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700"/><span className="mt-1 block text-xs font-normal text-slate-500">In Excel choose File → Save As → CSV UTF-8 (Comma delimited).</span></label>
          <label className="block text-sm font-semibold text-slate-700">Step 3 – Select package photos<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => (() => { const selected = Array.from(e.target.files || []); const issue = validateImageFiles(selected); if (issue) { setError(issue); e.target.value = ''; return } setError(''); setImportImages(selected) })()} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700"/><span className="mt-1 block text-xs font-normal text-slate-500">Select all images together. Their filenames must exactly match the names entered in the CSV.</span></label>
          {importImages.length > 0 && <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{importImages.length} image file(s) selected: {importImages.slice(0, 6).map(file => file.name).join(', ')}{importImages.length > 6 ? ` and ${importImages.length - 6} more` : ''}</div>}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800"><strong>Image matching:</strong> Put the cover filename in <code>cover_image</code>, and itinerary photo filenames in <code>location_images</code> separated by semicolons. Example: <code>ella-1.webp;ella-2.webp</code>. A package can use multiple rows to add multiple days and locations.</div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={() => setImportModal(false)} disabled={importing} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button disabled={importing || !importCsv} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Upload size={16}/>{importing ? 'Importing…' : 'Import packages'}</button></div>
        </form>
      </div>
    </div>}

    <AdminConfirmDialog open={Boolean(pendingDelete)} title="Delete tour package?" message={`Delete “${pendingDelete?.name || 'this package'}” and its itinerary locations and photos? This cannot be undone.`} onCancel={() => setPendingDelete(null)} onConfirm={confirmDeletePackage} busy={deleteBusy} />

    {packageModal && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5"><div className="max-h-[94vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-500">Package setup</p><h3 className="mt-1 text-xl font-extrabold text-[#123b5d]">{editing?'Edit tour package':'Add tour package'}</h3><p className="mt-1 text-sm text-slate-500">Set the package price and marketing content before adding its itinerary.</p></div><button onClick={()=>setPackageModal(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button></div><form onSubmit={savePackage} className="max-h-[calc(94vh-90px)] space-y-5 overflow-y-auto p-6"><div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Package name<input required value={form.name||''} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Cultural Highlights Tour" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Tour category<select required value={form.tour_category_id||''} onChange={e=>{const selected=categories.find(c=>String(c.id)===e.target.value);setForm(f=>({...f,tour_category_id:e.target.value,category:selected?.slug||'cultural'}))}} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 font-normal"><option value="">Select a category</option>{categories.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="text-sm font-semibold text-slate-700">Duration (days)<input required type="number" min="1" max="90" value={form.duration_days||1} onChange={e=>setForm(f=>({...f,duration_days:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Starting price (LKR)<input type="number" min="0" step="0.01" value={form.price_from??''} onChange={e=>setForm(f=>({...f,price_from:e.target.value}))} placeholder="Leave blank for enquiry" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Website visibility<select value={String(form.is_active)} onChange={e=>setForm(f=>({...f,is_active:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 font-normal"><option value="0">Draft / hidden</option><option value="1">Published</option></select></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Short description<textarea rows="2" value={form.short_description||''} onChange={e=>setForm(f=>({...f,short_description:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Package overview / highlights<textarea rows="4" value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Overview and highlights shown on the package detail page" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Route overview<textarea rows="2" value={form.route_overview||''} onChange={e=>setForm(f=>({...f,route_overview:e.target.value}))} placeholder="Colombo → Dambulla → Sigiriya → Kandy" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Highlights<textarea rows="2" value={form.highlights||''} onChange={e=>setForm(f=>({...f,highlights:e.target.value}))} placeholder="Sigiriya • Dambulla • Kandy" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Inclusions (only confirmed items)<textarea rows="3" value={form.inclusions||''} onChange={e=>setForm(f=>({...f,inclusions:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Exclusions (only confirmed items)<textarea rows="3" value={form.exclusions||''} onChange={e=>setForm(f=>({...f,exclusions:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700">Display order<input type="number" min="0" value={form.sort_order??0} onChange={e=>setForm(f=>({...f,sort_order:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal"/></label>
      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Cover image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0]||null;const issue=validateImageFiles(file?[file]:[]);if(issue){setError(issue);e.target.value='';return}setError('');setForm(f=>({...f,cover_image_file:file}))}} className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-3 font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700"/>{form.cover_image_file instanceof File ? <img loading="lazy" decoding="async" src={URL.createObjectURL(form.cover_image_file)} alt="Cover preview" className="mt-3 h-40 w-full rounded-xl object-cover" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/images/tour-placeholder.svg"}}/> : editing?.cover_image && <img loading="lazy" decoding="async" src={imageUrlLocal(editing.cover_image)} alt="Current cover" className="mt-3 h-40 w-full rounded-xl object-cover" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/images/tour-placeholder.svg"}}/>}</label>
      </div><div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-100 bg-white pt-4"><button type="button" onClick={()=>setPackageModal(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button disabled={saving} className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Save package'}</button></div></form></div></div>}

    {itineraryPackage && <PackageLocationBuilder key={itineraryPackage.id} tourPackage={itineraryPackage} onClose={()=>setItineraryPackage(null)} onSaved={async()=>{const item=itineraryPackage;setItineraryPackage(null);setNotice(`Itinerary saved for ${item.name}.`);await load()}}/>}

    {viewingPackage && <div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5" onClick={()=>setViewingPackage(null)}><div className="max-h-[94vh] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-500">Package detail preview</p><h3 className="mt-1 text-2xl font-extrabold text-[#123b5d]">{viewingPackage.name}</h3><p className="mt-1 text-sm text-slate-500">{viewingPackage.duration_days} days · {money(viewingPackage.price_from)} · {locations.length} locations</p></div><button onClick={()=>setViewingPackage(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button></div><div className="max-h-[calc(94vh-90px)] space-y-6 overflow-y-auto p-5 sm:p-7">
      {(viewingPackage.cover_image || locations.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || locations.find(loc => loc.image_url)?.image_url) && <img loading="lazy" decoding="async" src={imageUrlLocal(viewingPackage.cover_image || locations.find(loc => loc.image_urls?.length || loc.image_url)?.image_urls?.[0] || locations.find(loc => loc.image_url)?.image_url)} alt={viewingPackage.name} className="h-56 w-full rounded-2xl object-cover sm:h-72" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/images/tour-placeholder.svg"}}/>}
      {viewingPackage.description && <p className="whitespace-pre-line text-sm leading-7 text-slate-600">{viewingPackage.description}</p>}
      {viewingPackage.route_overview && <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Route overview</p><p className="mt-2 font-semibold text-[#123b5d]">{viewingPackage.route_overview}</p></div>}
      {days.length ? days.map(dayNumber => { const dayLocations=locations.filter(loc=>Number(loc.day_number||1)===dayNumber); const nights=Math.max(0,...dayLocations.map(loc=>Number(loc.night_count||0))); return <section key={dayNumber} className="overflow-hidden rounded-2xl border border-slate-200"><div className="flex flex-wrap items-center justify-between gap-3 bg-[#123b5d] px-5 py-4 text-white"><div><h4 className="font-bold">Day {dayNumber}{dayLocations[0]?.day_title ? ` — ${dayLocations[0].day_title}` : ''}</h4><p className="mt-1 text-xs text-blue-100">{dayLocations.length} location{dayLocations.length===1?'':'s'}{dayLocations[0]?.overnight_location ? ` · Overnight: ${dayLocations[0].overnight_location}` : ''}</p></div><span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><Moon size={13} className="mr-1 inline"/>{nights} night{nights===1?'':'s'}</span></div><div className="grid gap-4 p-4 md:grid-cols-2">{dayLocations.map(loc=>{const imgs=loc.image_urls?.length?loc.image_urls:(loc.image_url?[loc.image_url]:[]);return <article key={loc.id} className="overflow-hidden rounded-xl border border-slate-200">{imgs.length?<div className="grid grid-cols-2 gap-1 bg-slate-100 p-1">{imgs.slice(0,4).map((img,i)=><img loading="lazy" decoding="async" key={img+i} src={imageUrlLocal(img)} alt={`${loc.name} ${i+1}`} className={`h-28 w-full object-cover ${i===0?'col-span-2 h-48':''}`} onError={e=>{e.currentTarget.style.display='none'}}/>)}</div>:<div className="grid h-32 place-items-center bg-slate-100 text-sm text-slate-400"><ImagePlus size={20}/>No images uploaded</div>}<div className="p-4"><h5 className="font-bold text-slate-900">{loc.name}</h5><p className="mt-1 text-xs text-slate-500"><MapPin size={13} className="mr-1 inline"/>{loc.region||'Region not set'}</p>{loc.short_description&&<p className="mt-3 text-sm font-semibold text-slate-700">{loc.short_description}</p>}{loc.details&&<p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{loc.details}</p>}</div></article>})}</div></section>}) : <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center"><CalendarDays className="mx-auto text-slate-300" size={30}/><p className="mt-2 font-bold text-slate-700">No itinerary added yet</p><p className="mt-1 text-sm text-slate-500">Use Manage days to add day-wise locations and photos.</p><button onClick={()=>{const item=viewingPackage;setViewingPackage(null);setItineraryPackage(item)}} className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white">Manage itinerary</button></div>}
    </div></div></div>}
  </div>
}
