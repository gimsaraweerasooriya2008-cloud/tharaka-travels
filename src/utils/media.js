const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '')

const backendBase = API_URL.replace(/\/api(?:\/v\d+)?\/?$/i, '').replace(/\/+$/, '')

export const imagePlaceholder = (type = 'tour') => {
  const safeType = ['tour', 'destination', 'vehicle', 'generic'].includes(type) ? type : 'generic'
  return `/images/${safeType}-placeholder.svg`
}

/**
 * Resolve image paths saved by Laravel Storage::disk('public').
 * Files are served through the API media endpoint, so the app does not
 * depend on public/storage symlinks (which can fail on Windows setups).
 */
export const imageUrl = (input, fallbackType = 'generic') => {
  if (!input || typeof input !== 'string') return imagePlaceholder(fallbackType)
  const value = input.trim()
  if (!value) return imagePlaceholder(fallbackType)
  if (/^data:image\//i.test(value)) return value

  // External image URLs should remain external. Convert this app's own
  // /storage URLs to the media endpoint instead.
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value)
      const marker = '/storage/'
      const storageIndex = parsed.pathname.indexOf(marker)
      if (storageIndex >= 0 && parsed.origin === new URL(backendBase).origin) {
        const storedPath = parsed.pathname.slice(storageIndex + marker.length)
        return `${API_URL}/media?path=${encodeURIComponent(storedPath)}`
      }
    } catch {
      return value
    }
    return value
  }

  let clean = value.replace(/^\/+/, '')
  clean = clean.replace(/^public\//i, '')
  clean = clean.replace(/^storage\/app\/public\//i, '')
  clean = clean.replace(/^app\/public\//i, '')
  clean = clean.replace(/^storage\//i, '')
  return `${API_URL}/media?path=${encodeURIComponent(clean)}`
}

export const imageCandidates = (input, page = '') => {
  if (!input || typeof input !== 'string') return []
  const value = input.trim()
  if (!value) return []
  if (/^https?:\/\//i.test(value) || /^data:image\//i.test(value)) return [imageUrl(value)]
  const clean = value.replace(/^\/+/, '').replace(/^public\//i, '').replace(/^storage\//i, '')
  const candidates = [clean]
  if (!clean.includes('/')) {
    const folders = {
      vehicles: ['vehicles'],
      destinations: ['destinations'],
      tour_packages: ['tour-packages'],
      package_locations: ['tour-locations'],
    }
    for (const folder of folders[page] || []) candidates.push(`${folder}/${clean}`)
  }
  return [...new Set(candidates)].map(path => `${API_URL}/media?path=${encodeURIComponent(path)}`)
}
