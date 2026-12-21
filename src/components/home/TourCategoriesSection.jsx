
import { useEffect, useMemo, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import api, { payload } from '../../admin/api'
import { imageUrl } from '../../utils/media'

const readList = (response) => {
  const data = payload(response)

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.data?.data)) return data.data.data

  return []
}

const fallbackImages = [
  'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1000&q=85',
]

const getCategoryImage = (item, index) => {
  const candidate =
    item.image_url ||
    item.image ||
    item.cover_image ||
    item.thumbnail ||
    item.photo

  return candidate
    ? imageUrl(candidate, 'tour')
    : fallbackImages[index % fallbackImages.length]
}

export default function TourCategoriesSection() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  // Scroll animation
  const sectionRef = useRef(null)

  const isInView = useInView(sectionRef, {
    once: false,
    amount: 0.15,
  })

  useEffect(() => {
    let active = true

    api
      .get('/tour-categories')
      .then((response) => {
        if (!active) return

        const categories = readList(response).filter(
          (item) =>
            item.is_active !== false &&
            item.is_active !== 0 &&
            item.is_active !== '0'
        )

        setItems(categories)
      })
      .catch((error) => {
        console.error(
          'Failed to load tour categories:',
          error.response?.data || error.message
        )

        if (active) setItems([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(
    () =>
      items.map((item, index) => ({
        ...item,
        _carouselImage: getCategoryImage(item, index),
      })),
    [items]
  )

  if (!loading && !categories.length) return null

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 xl:px-10">

        {/* Section heading */}
        <div className="mb-9 flex flex-col gap-5 sm:mb-11 lg:flex-row lg:items-end lg:justify-between">

          <div className="max-w-2xl">

            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-eme-orange" />

              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-eme-navy">
                Discover Our Experiences
              </p>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-eme-navy sm:text-4xl lg:text-[46px]">
              Explore{' '}
              <span className="text-eme-orange">
                Sri Lanka
              </span>{' '}
              Your Way
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Explore Sri Lanka’s beauty and culture with your own private driver.
            </p>

          </div>

          <Link
            to="/tours"
            className="inline-flex w-fit items-center gap-3 text-sm font-bold text-eme-navy transition hover:text-eme-orange"
          >
            Explore All Tours

            <span className="grid h-9 w-9 place-items-center rounded-full bg-eme-navy text-white transition group-hover:bg-eme-orange">
              <ArrowUpRight size={17} />
            </span>
          </Link>

        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-[340px] animate-pulse rounded-2xl bg-white"
              />
            ))}
          </div>
        )}

        {/* Tour category cards */}
        {!loading && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {categories.map((item, index) => (
              <motion.div
                key={item.id ?? item.slug ?? item.name}
                initial={{
                  opacity: 0,
                  y: 60,
                  scale: 0.96,
                }}
                animate={
                  isInView
                    ? {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }
                    : {
                        opacity: 0,
                        y: 60,
                        scale: 0.96,
                      }
                }
                transition={{
                  duration: 0.7,
                  delay: index * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  to={`/tours?category=${encodeURIComponent(
                    item.slug || item.id || item.name
                  )}`}
                  className="group relative block h-[320px] overflow-hidden rounded-2xl bg-slate-200 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:h-[360px]"
                >

                  {/* Full Card Background Image */}
                  <img
                    src={item._carouselImage}
                    alt={item.name || 'Tour category'}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src =
                        fallbackImages[index % fallbackImages.length]
                    }}
                  />

                  {/* Dark Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102b49]/95 via-[#102b49]/20 to-[#102b49]/10 transition-opacity duration-300 group-hover:from-[#102b49]/95" />

                  {/* Category Badge */}
                  <div className="absolute left-4 top-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-eme-navy shadow-sm backdrop-blur">
                      <MapPin size={12} className="text-eme-orange" />
                      Sri Lanka
                    </span>
                  </div>

                  {/* Card Number */}
                  <span className="absolute right-4 top-4 text-3xl font-black text-white/50">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Content Over Image */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">

                    <h3 className="text-xl font-extrabold leading-snug text-white sm:text-2xl">
                      {item.name}
                    </h3>

                    {item.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/85">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-white/30 pt-4">

                      <span className="text-xs font-bold text-white">
                        Explore Category
                      </span>

                      <span className="grid h-9 w-9 place-items-center rounded-full bg-eme-orange text-white transition-transform duration-300 group-hover:translate-x-1">
                        <ArrowUpRight size={17} />
                      </span>

                    </div>

                  </div>

                </Link>
              </motion.div>
            ))}

          </div>
        )}

      </div>
    </section>
  )
}
