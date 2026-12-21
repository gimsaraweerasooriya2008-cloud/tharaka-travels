import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Tags, ImagePlus } from 'lucide-react'
import api, { payload } from './api'
import { imageUrl } from '../utils/media'
import AdminConfirmDialog from './AdminConfirmDialog'
import { validateImageFiles, friendlyUploadError } from './imageUpload'

const empty = { name: '', is_active: true }
const rows = (response) => {
  const data = payload(response)
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  return []
}

export default function TourCategoriesManager() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(empty)
  const [selectedImage, setSelectedImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const response = await api.get('/admin/tour-categories')
      setItems(rows(response))
      setError('')
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load tour categories.')
    }
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!selectedImage) return undefined
    const objectUrl = URL.createObjectURL(selectedImage)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [selectedImage])

  const closeForm = () => {
    setOpen(false)
    setEditing(null)
    setForm(empty)
    setSelectedImage(null)
    setPreview('')
    setError('')
  }

  const startAdd = () => {
    setEditing(null)
    setForm(empty)
    setSelectedImage(null)
    setPreview('')
    setError('')
    setOpen(true)
  }

  const edit = (item) => {
    setEditing(item)
    setForm({ name: item.name || '', is_active: Boolean(item.is_active) })
    setSelectedImage(null)
    setPreview(item.image_url ? imageUrl(item.image_url, 'tour') : '')
    setError('')
    setOpen(true)
  }

  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')

    try {
      const body = new FormData()
      body.append('name', form.name.trim())
      body.append('is_active', form.is_active ? '1' : '0')

      if (selectedImage) body.append('image', selectedImage)

      if (editing) {
        // Laravel supports PUT for this endpoint; POST + _method is reliable for multipart forms.
        body.append('_method', 'PUT')
        await api.post(`/admin/tour-categories/${editing.id}`, body)
      } else {
        if (!selectedImage) {
          setError('Please upload a category image.')
          setBusy(false)
          return
        }
        await api.post('/admin/tour-categories', body)
      }

      closeForm()
      setNotice(`Category ${editing ? 'updated' : 'created'} successfully.`)
      await load()
    } catch (e) {
      setError(
        friendlyUploadError(e, Object.values(e.response?.data?.errors || {}).flat().join(' ') || 'Unable to save category.')
      )
    } finally {
      setBusy(false)
    }
  }

  const remove = (item) => setPendingDelete(item)

  const confirmRemove = async () => {
    if (!pendingDelete) return
    setDeleteBusy(true)
    setError('')
    setNotice('')
    try {
      await api.delete(`/admin/tour-categories/${pendingDelete.id}`)
      setPendingDelete(null)
      setNotice('Category deleted.')
      await load()
    } catch (e) {
      setError(e.response?.data?.message || 'Could not delete category.')
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className=" text-white">
       
        <button
          type="button"
          onClick={startAdd}
          className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold hover:bg-orange-600"
        >
          <Plus size={17} /> Add category
        </button>
      </div>

      {error && !open && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {notice && <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid h-40 place-items-center overflow-hidden bg-gradient-to-br from-[#123b5d] to-[#1b6387] text-white">
              {item.image_url
                ? <img loading="lazy" decoding="async" src={imageUrl(item.image_url, 'tour')} className="h-full w-full object-cover" alt={item.name} />
                : <Tags size={38} />}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900">{item.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">/{item.slug}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${item.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {item.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-xs text-slate-500">{item.packages_count || 0} packages</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => edit(item)} className="rounded-lg border p-2 text-slate-600 hover:bg-slate-50" aria-label="Edit category">
                    <Pencil size={15} />
                  </button>
                  <button type="button" onClick={() => remove(item)} className="rounded-lg border p-2 text-rose-600 hover:bg-rose-50" aria-label="Delete category">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <AdminConfirmDialog open={Boolean(pendingDelete)} title="Delete tour category?" message={`Delete "${pendingDelete?.name || "this category"}" and all packages and itinerary locations inside it? Existing bookings will be kept without their package link. This cannot be undone.`} onCancel={() => setPendingDelete(null)} onConfirm={confirmRemove} busy={deleteBusy} />

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/50 p-4">
          <form onSubmit={save} className="my-6 w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-800">
                {editing ? 'Edit' : 'Add'} tour category
              </h3>
              <button type="button" onClick={closeForm} aria-label="Close form">
                <X />
              </button>
            </div>

            <label className="block text-sm font-semibold text-slate-700">
              Category name
              <input
                required
                maxLength={150}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-[#123b5d] focus:ring-2 focus:ring-[#123b5d]/10"
                placeholder="e.g. Culture & Heritage"
              />
            </label>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Category image {editing && <span className="font-normal text-slate-500">(optional when editing)</span>}
              </label>
              <label className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-[#123b5d]">
                {preview ? (
                  <img loading="lazy" decoding="async" src={preview} alt="Category preview" className="max-h-56 w-full object-cover" />
                ) : (
                  <span className="flex flex-col items-center gap-2 p-6 text-slate-500">
                    <ImagePlus size={32} />
                    <span className="font-semibold">Choose an image to upload</span>
                    <span className="text-xs">JPG, PNG or WEBP · Maximum 5 MB</span>
                  </span>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required={!editing}
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null
                    const issue = validateImageFiles(file ? [file] : [])
                    if (issue) {
                      setError(issue)
                      event.target.value = ''
                      return
                    }
                    setError('')
                    setSelectedImage(file)
                    if (!file && editing?.image_url) setPreview(imageUrl(editing.image_url, 'tour'))
                  }}
                />
              </label>
              {selectedImage && (
                <p className="mt-2 text-xs text-slate-500">{selectedImage.name}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
              />
              Show on website
            </label>

            {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

            <button
              disabled={busy}
              className="w-full rounded-xl bg-[#123b5d] px-4 py-3 font-bold text-white transition hover:bg-[#0d2d47] disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save category'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
