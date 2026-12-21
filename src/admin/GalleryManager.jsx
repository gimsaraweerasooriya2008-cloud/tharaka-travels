import { useCallback, useEffect, useState } from 'react'
import { ImagePlus, RefreshCw, Trash2, Pencil, X, UploadCloud, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import api, { payload } from './api'
import { imageUrl } from '../utils/media'
import AdminConfirmDialog from './AdminConfirmDialog'
import { validateImageFiles, friendlyUploadError } from './imageUpload'

export default function GalleryManager() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [files, setFiles] = useState([])
  const [visibility, setVisibility] = useState('-1')
  const [replacement, setReplacement] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const itemsPerPage = 12

  const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = items.slice(startIndex, startIndex + itemsPerPage)
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/admin/gallery')
      const data = payload(response)
      setItems(Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load gallery images.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  function openAdd() {
    setEditing(null)
    setFiles([])
    setReplacement(null)
    setVisibility('-1')
    setError('')
    setNotice('')
    setModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setFiles([])
    setReplacement(null)
    setVisibility(String(item.website_visibility ?? -1))
    setError('')
    setNotice('')
    setModal(true)
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      if (editing) {
        const body = new FormData()
        body.append('website_visibility', visibility)
        if (replacement) body.append('image', replacement)
        body.append('_method', 'PUT')
        await api.post(`/admin/gallery/${editing.id}`, body)
        setNotice('Gallery image updated successfully.')
      } else {
        if (!files.length) throw new Error('Please choose at least one image.')
        const body = new FormData()
        files.forEach(file => body.append('images[]', file))
        body.append('website_visibility', visibility)
        await api.post('/admin/gallery', body)
        setNotice(`${files.length} image${files.length === 1 ? '' : 's'} uploaded successfully.`)
      }

      setModal(false)
      setCurrentPage(1)
      await load()
    } catch (err) {
      const validation = err.response?.data?.errors
      setError(validation
        ? Object.values(validation).flat().join(' ')
        : (friendlyUploadError(err, err.message || 'Gallery save failed.')))
    } finally {
      setSaving(false)
    }
  }

  async function remove(item) {
    setPendingDelete(item)
  }

  async function confirmRemove() {
    if (!pendingDelete) return
    setDeleteBusy(true)
    setError('')
    setNotice('')
    try {
      await api.delete(`/admin/gallery/${pendingDelete.id}`)
      setNotice('Gallery image and its file deleted successfully.')
      setPendingDelete(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete this image.')
    } finally { setDeleteBusy(false) }
  }

  async function toggleVisibility(item) {
    const next = Number(item.website_visibility) === -1 ? 1 : -1
    const body = new FormData()
    body.append('website_visibility', String(next))
    body.append('_method', 'PUT')
    try {
      await api.post(`/admin/gallery/${item.id}`, body)
      await load()
      setNotice(next === -1 ? 'Image published on website.' : 'Image hidden from website.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update website visibility.')
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gallery</h2>
          <p className="mt-1 text-sm text-slate-500">Upload multiple photos, replace images, publish or hide them, and delete stored files.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="rounded-xl border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50" title="Refresh">
            <RefreshCw size={17} />
          </button>
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600">
            <ImagePlus size={17} /> Add Gallery Images
          </button>
        </div>
      </div>

      {error && <div className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      {notice && <div className="m-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}

      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400">Loading gallery images…</div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center">
          <ImagePlus size={38} className="mx-auto mb-3 text-slate-300" />
          <p className="font-semibold text-slate-700">No gallery images yet</p>
          <p className="mt-1 text-sm text-slate-500">Upload photos to show them in the website gallery.</p>
        </div>
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {paginatedItems.map(item => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img loading="lazy" decoding="async" src={imageUrl(item.image_url, 'generic')} alt="THARAKA TRAVELS gallery" className="h-52 w-full bg-slate-100 object-cover" />
              <div className="flex items-center justify-between gap-3 p-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${Number(item.website_visibility) === -1 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {Number(item.website_visibility) === -1 ? <Eye size={13} /> : <EyeOff size={13} />}
                  {Number(item.website_visibility) === -1 ? 'Published' : 'Hidden'}
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => toggleVisibility(item)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title="Toggle website visibility">
                    {Number(item.website_visibility) === -1 ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title="Edit image">
                    <Pencil size={15} />
                  </button>
                  <button type="button" onClick={() => remove(item)} className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50" title="Delete image and file">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-700">{startIndex + 1}</span>
            {' '}to{' '}
            <span className="font-semibold text-slate-700">{Math.min(startIndex + itemsPerPage, items.length)}</span>
            {' '}of{' '}
            <span className="font-semibold text-slate-700">{items.length}</span> images
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {pageNumbers.map(page => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-current={currentPage === page ? 'page' : undefined}
                className={`min-w-9 rounded-lg px-3 py-2 text-sm font-bold transition ${
                  currentPage === page
                    ? 'bg-orange-500 text-white'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">{editing ? 'Edit Gallery Image' : 'Add Gallery Images'}</h3>
                <p className="mt-1 text-sm text-slate-500">{editing ? 'Replace this image or change website visibility.' : 'You can select several images in one upload.'}</p>
              </div>
              <button type="button" onClick={() => setModal(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={19} /></button>
            </div>

            <form onSubmit={save} className="space-y-5 p-5">
              {!editing ? (
                <label className="block text-sm font-semibold text-slate-700">
                  Choose images
                  <span className="mt-2 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center hover:border-orange-400">
                    <UploadCloud size={28} className="mb-2 text-orange-500" />
                    <span className="font-bold text-slate-700">Click to select image files</span>
                    <span className="mt-1 text-xs font-normal text-slate-500">JPG, JPEG, PNG or WEBP · Maximum 5 MB each · Up to 20 images at a time</span>
                    <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={e => { const selected = Array.from(e.target.files || []); const issue = validateImageFiles(selected); if (issue) { setError(issue); e.target.value = ''; return } setError(''); setFiles(selected) }} className="mt-4 block w-full text-sm font-normal text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700" />
                  </span>
                  {files.length > 0 && <span className="mt-2 block text-xs font-semibold text-slate-600">{files.length} image{files.length === 1 ? '' : 's'} selected</span>}
                </label>
              ) : (
                <div className="space-y-3">
                  <img loading="lazy" decoding="async" src={imageUrl(editing.image_url, 'generic')} alt="Current gallery image" className="h-48 w-full rounded-xl bg-slate-100 object-cover" />
                  <label className="block text-sm font-semibold text-slate-700">
                    Replace image (optional)
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0] || null; const issue = validateImageFiles(file ? [file] : []); if (issue) { setError(issue); e.target.value = ''; return } setError(''); setReplacement(file) }} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700" />
                  </label>
                </div>
              )}

              <label className="block text-sm font-semibold text-slate-700">
                Website visibility
                <select value={visibility} onChange={e => setVisibility(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 font-normal outline-none focus:border-orange-500">
                  <option value="-1">Published</option>
                  <option value="1">Hidden</option>
                </select>
              </label>

              {error && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModal(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button>
                <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  {saving ? 'Saving…' : editing ? 'Save changes' : 'Upload images'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <AdminConfirmDialog open={Boolean(pendingDelete)} title="Delete gallery image?" message="This will permanently delete the selected gallery record and its stored image file." onCancel={() => setPendingDelete(null)} onConfirm={confirmRemove} busy={deleteBusy} />
    </section>
  )
}
