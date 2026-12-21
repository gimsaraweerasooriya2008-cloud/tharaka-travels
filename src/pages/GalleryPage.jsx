import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, Camera, ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import api, { payload } from '../admin/api'
import { imageUrl } from '../utils/media'
import PageBanner from '../components/layout/PageBanner'
import heroBanner from '../assets/Sunset.webp'
import galleryOne from '../assets/gallery1.webp'
import galleryTwo from '../assets/gallery2.webp'
import galleryThree from '../assets/gallery3.webp'

const fallbackPhotos = [
  { id: 'fallback-1', image_url: galleryOne },
  { id: 'fallback-2', image_url: galleryTwo },
  { id: 'fallback-3', image_url: galleryThree },
]

export default function GalleryPage() {
  // Start empty so fallback images do not flash while the API gallery is loading.
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [visibleCount, setVisibleCount] = useState(12)

  useEffect(() => {
    let active = true

    api.get('/gallery')
      .then(response => {
        const data = payload(response)
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []

        if (active) {
          // Use fallback photos only after the API has finished and returned no photos.
          setPhotos(list.length ? list : fallbackPhotos)
        }
      })
      .catch(() => {
        if (active) setPhotos(fallbackPhotos)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const items = useMemo(() => photos.map((photo, index) => ({
    ...photo,
    src: photo.image_url === galleryOne || photo.image_url === galleryTwo || photo.image_url === galleryThree
      ? photo.image_url
      : imageUrl(photo.image_url, 'generic'),
    index,
  })), [photos])

  const openPhoto = (index) => setSelected(index)
  const closePhoto = () => setSelected(null)
  const showPrevious = () => setSelected(index => index === null ? null : (index - 1 + items.length) % items.length)
  const showNext = () => setSelected(index => index === null ? null : (index + 1) % items.length)

  useEffect(() => {
    if (selected === null) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePhoto()
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [selected, items.length])

  return (
    <main className="min-h-screen bg-[#fffdfa] pb-20">
      <PageBanner
        eyebrow="THARAKA TRAVELS · Moments of Sri Lanka"
        title="Explore the moments of Sri Lanka."
        description="Discover the places, people and experiences that make every journey unforgettable. A collection of memories from across the island."
        image={heroBanner}
        position="center 48%"
      />

      <section id="gallery-collection" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-10 sm:px-8 lg:px-8 lg:py-14">
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[.25em] text-eme-orange">
              <span className="h-px w-8 bg-eme-orange" /> The THARAKA travel journal
            </div>
            <h2 className="text-3xl font-extrabold leading-tight text-eme-navy sm:text-4xl">
              Explore our <span className="text-eme-orange">gallery</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
              A collection of landscapes, culture, wildlife and little moments from across the island.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Images size={17} className="text-eme-orange" />
            {loading ? 'Loading moments…' : `${items.length} ${items.length === 1 ? 'photo' : 'photos'}`}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" aria-label="Loading gallery">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="columns-2 gap-3 sm:columns-2 sm:gap-4 lg:columns-3 xl:columns-4">
            {items.slice(0, visibleCount).map((photo, index) => (
              <button
                key={photo.id ?? index}
                type="button"
                onClick={() => openPhoto(index)}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-slate-200 text-left shadow-sm outline-none transition duration-500 hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-orange-300/70 sm:mb-4"
                aria-label={`Open gallery photo ${index + 1}`}
              >
                <img
                  src={photo.src}
                  alt={`THARAKA TRAVELS Sri Lanka travel moment ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className={`w-full object-cover transition duration-700 group-hover:scale-[1.045] ${index % 5 === 0 ? 'aspect-[4/5]' : index % 4 === 0 ? 'aspect-[5/4]' : 'aspect-[3/4]'}`}
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071f31]/55 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <span className="pointer-events-none absolute bottom-4 left-4 flex translate-y-2 items-center gap-2 text-xs font-bold tracking-wide text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <Camera size={15} /> View moment
                </span>
              </button>
            ))}
          </div>
        )}

        {!loading && visibleCount < items.length && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => setVisibleCount(count => count + 12)}
              className="inline-flex items-center gap-3 rounded-full border border-eme-orange px-7 py-3.5 text-sm font-extrabold text-[#123B5D] transition hover:bg-[#123B5D] hover:text-white"
            >
              Load more photos <ArrowDown size={16} />
            </button>
          </div>
        )}
      </section>

      {selected !== null && items[selected] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06130f]/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
          onClick={closePhoto}
        >
          <button
            type="button"
            onClick={closePhoto}
            className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:bg-white/20"
            aria-label="Close image viewer"
          >
            <X size={22} />
          </button>
          <button
            type="button"
            onClick={event => { event.stopPropagation(); showPrevious() }}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:bg-white/20 sm:left-8"
            aria-label="Previous image"
          >
            <ChevronLeft size={24} />
          </button>
          <img loading="lazy" decoding="async"
            src={items[selected].src}
            alt={`Gallery photo ${selected + 1}`}
            onClick={event => event.stopPropagation()}
            className="max-h-[84vh] max-w-[88vw] rounded-xl object-contain shadow-2xl"
          />
          <button
            type="button"
            onClick={event => { event.stopPropagation(); showNext() }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:bg-white/20 sm:right-8"
            aria-label="Next image"
          >
            <ChevronRight size={24} />
          </button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs font-semibold tracking-widest text-white/70">
            {selected + 1} / {items.length}
          </div>
        </div>
      )}
    </main>
  )
}
