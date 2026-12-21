import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\\/+$/, '')
const DEFAULT_TITLE = 'THARAKA TRAVELS | Private Transfers & Tours in Sri Lanka'
const DEFAULT_DESCRIPTION = 'Explore Sri Lanka with THARAKA TRAVELS. Book private airport transfers, chauffeur-driven transport, point-to-point journeys and tailor-made tours.'

const pageSeo = [
  { match: (path) => path === '/', title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  { match: (path) => path === '/tours' || path.startsWith('/tours/'), title: 'Sri Lanka Tour Packages | THARAKA TRAVELS', description: 'Discover Sri Lanka tour packages, cultural heritage, hill-country escapes, beaches and nature journeys with THARAKA TRAVELS.' },
  { match: (path) => path === '/vehicles', title: 'Vehicles & Private Transport | THARAKA TRAVELS Sri Lanka', description: 'Explore comfortable vehicles for airport transfers, private drivers and point-to-point journeys across Sri Lanka.' },
  { match: (path) => path === '/about', title: 'About THARAKA TRAVELS | Sri Lanka Private Transport', description: 'Learn about THARAKA TRAVELS and our travel services across Sri Lanka.' },
  { match: (path) => path === '/contact', title: 'Contact THARAKA TRAVELS | Book Sri Lanka Transfers', description: 'Contact THARAKA TRAVELS to arrange airport transfers, private transport and tailor-made journeys in Sri Lanka.' },
  { match: (path) => path === '/gallery', title: 'Travel Gallery | Explore Sri Lanka with THARAKA TRAVELS', description: 'View travel destinations and experiences from THARAKA TRAVELS across beautiful Sri Lanka.' },
]

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

export default function SeoManager() {
  const location = useLocation()
  useEffect(() => {
    const path = location.pathname.replace(/\\/$/, '') || '/'
    const config = pageSeo.find((item) => item.match(path)) || { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION }
    document.title = config.title
    setMeta('name', 'description', config.description)
    setMeta('name', 'robots', path.startsWith('/admin') ? 'noindex, nofollow' : 'index, follow')
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', 'THARAKA TRAVELS')
    setMeta('property', 'og:title', config.title)
    setMeta('property', 'og:description', config.description)
    setMeta('property', 'og:image', `${SITE_URL}/tharaka-travels-logo.webp`)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', config.title)
    setMeta('name', 'twitter:description', config.description)
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (SITE_URL) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
      canonical.href = `${SITE_URL}${path === '/' ? '/' : path}`
    } else if (canonical) canonical.remove()
  }, [location.pathname, location.search])
  return null
}
