
import { useState } from 'react'
import { Star, ExternalLink } from 'lucide-react'

// DEMO REVIEWS ONLY.
// Replace with genuine, verified customer reviews after registration.
const sampleReviews = [
  {
    name: 'Alex Morgan',
    date: 'August 12, 2025',
    title: 'A Wonderful Journey',
    text: 'Exploring Sri Lanka was an amazing experience. Travelling between destinations was convenient, and having private transport made it easier to enjoy the beautiful scenery along the way.',
    initials: 'AM',
  },
  {
    name: 'Sophie Williams',
    date: 'August 05, 2025',
    title: 'A Smooth and Comfortable',
    text: 'Arranging our airport transfer in advance made our arrival in Sri Lanka much easier. The journey to our hotel was comfortable, and it was a convenient way to start our holiday.',
    initials: 'SW',
  },
  {
    name: 'Daniel R',
    date: 'July 28, 2025',
    title: 'Great Service',
    text: 'We enjoyed exploring Sri Lanka. Private transport made travelling between places easier and more flexible.',
    initials: 'DR',
  },
  {
    name: 'Emma Thompson',
    date: 'July 19, 2025',
    title: 'Convenient Transport',
    text: 'Having our journeys arranged in advance helped us make the most of our holiday. We could travel between destinations without worrying about finding transport along the way.',
    initials: 'ET',
  },
  {
    name: 'Marco Bianchi',
    date: 'July 10, 2025',
    title: 'Beautiful Destinations',
    text: 'From beautiful coastal areas to scenic inland destinations, Sri Lanka has so much to offer. Having private transport made it easier to explore different places at our own pace.',
    initials: 'MB',
  },
  {
    name: 'Olivia Martin',
    date: 'June 24, 2025',
    title: 'Flexible Travel',
    text: 'We wanted to visit several destinations during our stay, and private transport was a convenient option. It allowed us to organise our travel around our own plans and schedule.',
    initials: 'OM',
  },
  {
    name: 'James Wilson',
    date: 'June 15, 2025',
    title: 'A Memorable Holiday',
    text: 'Our holiday included several journeys across the country, from city visits to beautiful tourist destinations. Having transport arranged for our itinerary made the trip more convenient.',
    initials: 'JW',
  },
  {
    name: 'Isabella Rossi',
    date: 'June 08, 2025',
    title: 'Comfortable Journeys',
    text: 'We loved discovering different parts of Sri Lanka during our trip. Private transport made it easier to move between destinations and enjoy more of what this beautiful country has to offer.',
    initials: 'IR',
  },
]

const tripAdvisorProfileUrl =
  import.meta.env.VITE_TRIPADVISOR_PROFILE_URL || ''

const INITIAL_REVIEWS = 6
const REVIEWS_PER_LOAD = 3
const REVIEW_TEXT_LIMIT = 120

// Limit review paragraph length
function truncateReviewText(text) {
  if (text.length <= REVIEW_TEXT_LIMIT) return text

  const shortened = text.slice(0, REVIEW_TEXT_LIMIT)
  const lastSpace = shortened.lastIndexOf(' ')

  return shortened.slice(0, lastSpace > 0 ? lastSpace : REVIEW_TEXT_LIMIT) + '...'
}

function ReviewCard({ review }) {
  return (
    <article className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_22px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-1 hover:border-emerald-300">

      {/* Star Rating */}
      <div className="mb-4 flex items-center justify-between">
        <div
          className="flex gap-1 text-[#00AA6C]"
          aria-label="5 out of 5 stars"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              size={15}
              fill="currentColor"
              strokeWidth={1.5}
            />
          ))}
        </div>
      </div>

      {/* Reviewer Details */}
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#dcefe7] to-[#b9d7ca] text-sm font-extrabold text-[#123B5D]">
          {review.initials}
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-extrabold text-[#123B5D]">
            {review.name}
          </h3>

          <p className="mt-0.5 text-[11px] text-slate-500">
            {review.date}
          </p>
        </div>
      </div>

      {/* Review Content */}
      <h4 className="mt-4 line-clamp-1 text-sm font-extrabold text-slate-900">
        {review.title}
      </h4>

      <p className="mt-2 min-h-[60px] text-xs leading-5 text-slate-600">
        {truncateReviewText(review.text)}
      </p>

    </article>
  )
}

export default function ReviewsSection() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_REVIEWS)

  const visibleReviews = sampleReviews.slice(0, visibleCount)

  const remainingReviews = Math.max(
    sampleReviews.length - visibleCount,
    0
  )

  const hasMoreReviews = remainingReviews > 0
  const canShowLess = visibleCount > INITIAL_REVIEWS

  const handleLoadMore = () => {
    setVisibleCount((current) =>
      Math.min(current + REVIEWS_PER_LOAD, sampleReviews.length)
    )
  }

  const handleShowLess = () => {
    setVisibleCount(INITIAL_REVIEWS)
  }

  return (
    <section className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        {/* Section Heading */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-4xl lg:text-5xl">
            Journeys{' '}
            <span className="text-[#00AA6C]">
              Worth Sharing
            </span>
          </h2>

          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Discover What Travellers Love About Exploring Sri Lanka With Us
          </p>
        </div>

        {/* Tripadvisor Heading */}
        <div className="mb-6 flex justify-center">
          <div className="flex items-center gap-2 text-sm font-bold text-[#123B5D]">
            <span className="text-lg font-black text-[#00AA6C]">
              ★ Tripadvisor
            </span>

            <span className="text-slate-300">|</span>

            <span>Traveller Reviews</span>
          </div>
        </div>

        {/* Review Cards */}
        <div
          className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          aria-live="polite"
        >
          {visibleReviews.map((review, index) => (
            <ReviewCard
              key={`${review.name}-${index}`}
              review={review}
            />
          ))}
        </div>

        {/* Load More / Show Less */}
        {(hasMoreReviews || canShowLess) && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">

            {hasMoreReviews && (
              <button
                type="button"
                onClick={handleLoadMore}
                className="inline-flex items-center justify-center rounded-xl bg-[#1B2434] px-8 py-3.5 text-xs font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#123B5D]"
              >
                Load More Reviews ({remainingReviews} remaining)
              </button>
            )}

            {canShowLess && (
              <button
                type="button"
                onClick={handleShowLess}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-8 py-3.5 text-xs font-extrabold text-[#123B5D] shadow-sm transition hover:border-[#00AA6C] hover:text-[#00AA6C]"
              >
                Show Less Reviews
              </button>
            )}

          </div>
        )}

        {/* Tripadvisor Link Section */}
        <div className="relative mt-14 overflow-hidden rounded-2xl bg-[#123B5D] px-6 py-10 text-center shadow-[0_12px_30px_rgba(18,59,93,0.18)] sm:px-10 sm:py-12">

          {/* Decorative Circles */}
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-white/5" />

          <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-white/5" />

          <div className="relative z-10 mx-auto max-w-2xl">

            {/* Tripadvisor Branding */}
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">
                ★ Tripadvisor
              </span>
            </div>

            {/* CTA Heading */}
            <h3 className="text-xl font-extrabold text-white sm:text-2xl">
              Read More Reviews on Tripadvisor
            </h3>

            {/* Description */}
            <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-white/75 sm:text-sm">
              Discover more traveller experiences and see why visitors love
              exploring beautiful Sri Lanka with THARAKA TRAVELS.
            </p>

            {/* Tripadvisor Profile Button */}
            {tripAdvisorProfileUrl ? (
              <a
                href={tripAdvisorProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-xs font-extrabold text-[#123B5D] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#00AA6C] hover:text-white"
              >
                <ExternalLink size={15} />
                View All Tripadvisor Reviews
              </a>
            ) : (
              <span className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-xs font-extrabold text-[#123B5D] shadow-lg">
                <ExternalLink size={15} />
                Tripadvisor Profile Coming Soon
              </span>
            )}

          </div>
        </div>

      </div>
    </section>
  )
}
