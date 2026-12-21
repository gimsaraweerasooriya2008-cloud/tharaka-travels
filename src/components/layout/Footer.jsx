
import { Link } from 'react-router-dom'
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  MessageCircle,
} from 'lucide-react'

// Social media links
const socialLinks = [
  {
    label: 'Facebook',
    href: import.meta.env.VITE_FACEBOOK_URL || '',
    icon: 'facebook',
  },
  {
    label: 'Instagram',
    href: import.meta.env.VITE_INSTAGRAM_URL || '',
    icon: 'instagram',
  },
  {
    label: 'YouTube',
    href: import.meta.env.VITE_YOUTUBE_URL || '',
    icon: 'youtube',
  },
]

// Custom social media SVG icons
function SocialIcon({ name }) {
  if (name === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
        <path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.2v3.2H10V21h3.4Z" />
      </svg>
    )
  }

  if (name === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M23.2 7a3 3 0 0 0-2.1-2.1C19.2 4.4 12 4.4 12 4.4s-7.2 0-9.1.5A3 3 0 0 0 .8 7 31 31 0 0 0 .3 12a31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <>
      

      {/* Main Footer */}
      <footer className="bg-[#123B5D] text-white">
        <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_.9fr_1fr] lg:px-8">

          {/* Company Details and Social Media */}
          <div>
            <Link
              to="/"
              className="inline-flex items-center"
              aria-label="THARAKA TRAVELS home"
            >
              <img
                src="/tharaka-travels-logo.webp"
                alt="THARAKA TRAVELS"
                className="h-auto w-[155px] object-contain"
                loading="lazy"
              />
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
              Your trusted transport partner in Sri Lanka. Explore more,
              travel comfortably, and make every journey memorable.
            </p>

            {/* Social Media Buttons */}
            <div
              className="mt-5 flex items-center gap-3"
              aria-label="Social media links"
            >
              {socialLinks.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href || undefined}
                  target={href ? '_blank' : undefined}
                  rel={href ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={href ? label : `${label} link not configured`}
                  aria-disabled={!href}
                  onClick={!href ? (event) => event.preventDefault() : undefined}
                  className={`grid h-10 w-10 place-items-center rounded-full border border-white/20 transition ${
                    href
                      ? 'text-white hover:border-[#C9A227] hover:bg-[#C9A227]'
                      : 'cursor-not-allowed text-white/40'
                  }`}
                >
                  <SocialIcon name={icon} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-extrabold">Quick Links</h3>

            <div className="mt-4 grid gap-3 text-sm text-white/70">
              <Link className="transition hover:text-orange-300" to="/">
                Home
              </Link>
              <Link className="transition hover:text-orange-300" to="/tours">
                Tour Packages
              </Link>
               <Link className="transition hover:text-orange-300" to="/gallery">
                Gallery
              </Link>
              <Link className="transition hover:text-orange-300" to="/about">
                About Us
              </Link>             
              <Link className="transition hover:text-orange-300" to="/contact">
                Contact Us
              </Link>
            </div>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-base font-extrabold">Contact Details</h3>

            <div className="mt-4 grid gap-3 text-sm text-white/70">
              {import.meta.env.VITE_CONTACT_PHONE && <a href={`tel:${import.meta.env.VITE_CONTACT_PHONE.replace(/\\s/g, '')}`} className="flex items-center gap-2 transition hover:text-[#C9A227]"><Phone size={15} />{import.meta.env.VITE_CONTACT_PHONE}</a>}
              {import.meta.env.VITE_CONTACT_EMAIL && <a href={`mailto:${import.meta.env.VITE_CONTACT_EMAIL}`} className="flex items-center gap-2 transition hover:text-[#C9A227]"><Mail size={15} />{import.meta.env.VITE_CONTACT_EMAIL}</a>}
              {import.meta.env.VITE_CONTACT_LOCATION && <p className="flex items-center gap-2"><MapPin size={15} />{import.meta.env.VITE_CONTACT_LOCATION}</p>}
            </div>
          </div>

          {/* Plan Your Journey */}
          <div>
            <h3 className="text-base font-extrabold">Plan Your Journey</h3>

            <p className="mt-3 text-sm leading-6 text-white/70">
              Need a transfer or a private driver for your Sri Lankan trip?
              Send us your requirements.
            </p>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#ed650f]"
            >
              <MessageCircle size={17} />
              Contact Us
            </Link>
          </div>
        </div>

        {/* Bottom Copyright Section */}
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <p>
              © {new Date().getFullYear()} THARAKA TRAVELS. All Rights Reserved.
            </p>

            <p>
              Designed &amp; built by{' '}
              <a
                href="https://dezigncafe.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white/80 underline underline-offset-4 transition hover:text-orange-300"
              >
                Dezign Cafe
              </a>.
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}
