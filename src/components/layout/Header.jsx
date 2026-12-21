
import { useState } from 'react'
import { useCurrency } from '../../context/CurrencyContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  Phone,
  Mail,
  CalendarCheck,
} from 'lucide-react'

const links = [
  ['Home', '/'],
  ['Tour Packages', '/tours'],
  ['Gallery', '/gallery'],
  ['About Us', '/about'],
  ['Contact Us', '/contact'],
]

const phoneNumber = import.meta.env.VITE_CONTACT_PHONE || ''
const emailAddress = import.meta.env.VITE_CONTACT_EMAIL || ''

export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { currency, setCurrency } = useCurrency()

  const handleBookingClick = (event) => {
    setOpen(false)

    if (location.pathname === '/') {
      event.preventDefault()

      if (location.hash !== '#booking') {
        navigate('/#booking')
      }

      window.setTimeout(() => {
        document.getElementById('booking')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 120)
    }
  }

  return (
    <header className="sticky top-0 z-[90] bg-white shadow-[0_4px_20px_rgba(18,59,93,0.05)]">

      {/* Orange Top Contact Bar */}
      <div className="bg-eme-orange text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-2 sm:flex-row lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {phoneNumber && <a
              href={`tel:${phoneNumber.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 text-xs font-semibold transition hover:text-eme-navy"
            >
              <Phone size={14} />
              {phoneNumber}
            </a>}

            {emailAddress && <a
              href={`mailto:${emailAddress}`}
              className="inline-flex items-center gap-2 text-xs font-semibold transition hover:text-eme-navy"
            >
              <Mail size={14} />
              {emailAddress}
            </a>}
          </div>

          <p className="hidden text-[11px] font-semibold tracking-wide text-white/90 sm:block">
            Explore More Everywhere
          </p>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-3.5 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex min-w-0 shrink items-center"
          aria-label="THARAKA TRAVELS home"
        >
          <img
            src="/tharaka-travels-logo.webp"
            alt="THARAKA TRAVELS"
            className="h-auto w-[125px] object-contain sm:w-[155px] lg:w-[180px]"
            fetchPriority="high"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {links.map(([label, href]) => (
            <Link
              key={label}
              to={href}
              className={`whitespace-nowrap text-[17px] font-bold tracking-wide transition-colors duration-200 hover:text-eme-orange ${
                location.pathname === href
                  ? 'text-eme-orange'
                  : 'text-slate-700'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">

          {/* Currency Selector */}
          <label className="flex items-center rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-eme-navy sm:px-2.5 sm:text-sm">
            <span className="sr-only">Display currency</span>
            <select
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              aria-label="Select display currency"
              className="max-w-[58px] cursor-pointer bg-transparent outline-none sm:max-w-none"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="LKR">LKR</option>
            </select>
          </label>

          {/* Desktop Booking Button */}
          <Link
            to="/#booking"
            onClick={handleBookingClick}
            className="hidden items-center gap-2 whitespace-nowrap rounded-lg bg-eme-orange px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-600 lg:inline-flex"
          >
            Book Now
            <CalendarCheck size={15} />
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="rounded-lg p-2 text-eme-navy transition hover:bg-orange-50 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <nav className="relative z-[91] border-t border-slate-100 bg-white px-5 py-4 pb-8 shadow-lg lg:hidden">

          {/* Navigation Links */}
          <div className="grid gap-2">
            {links.map(([label, href]) => (
              <Link
                key={label}
                to={href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-4 py-3 text-base font-semibold transition hover:bg-orange-50 hover:text-eme-orange ${
                  location.pathname === href
                    ? 'bg-orange-50 text-eme-orange'
                    : 'text-slate-700'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Dropdown Booking Button */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <Link
              to="/#booking"
              onClick={handleBookingClick}
              className="inline-flex w-fit min-w-[130px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-eme-orange px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-orange-600 sm:px-4 sm:text-sm"
            >
              Book Now
              <CalendarCheck size={15} className="shrink-0" />
            </Link>
          </div>

        </nav>
      )}

    </header>
  )
}
