export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_IMAGE_LABEL = '5 MB'

export function validateImageFiles(files) {
  const list = Array.from(files || [])
  const oversized = list.find((file) => file.size > MAX_IMAGE_BYTES)
  if (oversized) return `“${oversized.name}” is larger than 5 MB. Please choose an image up to 5 MB.`
  const invalid = list.find((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
  if (invalid) return `“${invalid.name}” is not a supported image. Please choose JPG, PNG or WEBP.`
  return ''
}

export function friendlyUploadError(error, fallback = 'Image upload failed. Please try again.') {
  const status = error?.response?.status
  const message = String(error?.response?.data?.message || '')
  if (status === 413 || /post_max_size|upload_max_filesize|request entity too large/i.test(message)) {
    return 'The selected upload is too large for the server. Please choose JPG, PNG or WEBP images up to 5 MB each.'
  }
  return message || fallback
}
