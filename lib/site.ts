export const SITE_URL = 'https://recurtools.vercel.app'
export const SITE_NAME = 'RecurTools'
export const SITE_TAGLINE = 'Free tools for everyday tasks'
export const SITE_DESCRIPTION =
  'Free online tools for video, image, PDF, text and QR codes. No sign-up, no uploads: every file is processed privately in your browser.'

// TODO: Replace with a real, monitored contact address before launch.
// While this is null, the contact page shows a "coming soon" notice instead of an email.
export const CONTACT_EMAIL: string | null = null

// Ad slots render nothing until this is switched on and real ad code is added to <AdSlot />.
export const ADS_ENABLED = false

export function absoluteUrl(path = '/') {
  return `${SITE_URL}${path === '/' ? '' : path}`
}
