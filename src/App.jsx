
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import AdminApp from './admin/AdminApp'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'

import HeroSection from './components/home/HeroSection'
import RoutesSection from './components/home/RoutesSection'
import VehiclesSection from './components/home/VehiclesSection'
import WhyChooseSection from './components/home/WhyChooseSection'
import TourCategoriesSection from './components/home/TourCategoriesSection'
import HowItWorks from './components/home/HowItWorks'
import TourGallerySection from './components/home/TourGallerySection'
import ReviewsSection from './components/home/ReviewsSection'

import VehicleSelection from './pages/VehicleSelection'
import BookingPage from './pages/BookingPage'
import ConfirmationPage from './pages/ConfirmationPage'
import TourPackagesPage from './pages/TourPackagesPage'
import VehiclesPage from './pages/VehiclesPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import GalleryPage from './pages/GalleryPage'
import SeoManager from './components/seo/SeoManager';
import QuoteResponsePage from './pages/QuoteResponsePage';


// WhatsApp Floating Button


const floatingBadgeClass =
  "fixed bottom-3 z-[80] flex h-[58px] w-[58px] items-center justify-center rounded-full transition-transform duration-300 hover:-translate-y-1 hover:scale-105 sm:bottom-7 sm:h-[88px] sm:w-[88px]";

const floatingBadgeImageClass =
  "block h-full w-full object-contain";

function WhatsAppButton() {
  if (!import.meta.env.VITE_WHATSAPP_NUMBER) return null
  return (
    <a
      href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || ""}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with THARAKA TRAVELS on WhatsApp"
      title="Chat with us on WhatsApp"
      className={`${floatingBadgeClass} right-3 sm:right-7`}
    >
      <img
        src="/images/whatsapp-chat-badge.webp"
        alt="Chat with us on WhatsApp"
        className={floatingBadgeImageClass}
        loading="lazy"
        decoding="async"
      />
    </a>
  );
}

function TripadvisorButton() {
  const profileUrl = import.meta.env.VITE_TRIPADVISOR_PROFILE_URL
  if (!profileUrl) return null
  return (
    <a href={profileUrl} target="_blank" rel="noopener noreferrer"
      aria-label="Find THARAKA TRAVELS on TripAdvisor"
      title="Find us on TripAdvisor"
      className={`${floatingBadgeClass} left-3 sm:left-7`}>
      <img src="/tripadvisor-find-us.webp" alt="Find us on TripAdvisor"
        className={floatingBadgeImageClass} loading="lazy" decoding="async" />
    </a>
  )
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#booking') {
      const timer = window.setTimeout(() => {
        document.getElementById('booking')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 180)

      return () => window.clearTimeout(timer)
    }
  }, [location.pathname, location.hash])

  const validPages = [
    'home',
    'vehicles',
    'booking',
    'confirmation',
  ]

  const pageFromHistory = () => {
    const candidate = window.history.state?.emePage
    return validPages.includes(candidate) ? candidate : 'home'
  }

  const [page, setPage] = useState(pageFromHistory)
  const [trip, setTrip] = useState(null)
  const [vehicle, setVehicle] = useState(null)
  const [customer, setCustomer] = useState(null)
  const [reference, setReference] = useState('')


  // Browser Back / Forward Navigation
  useEffect(() => {
    if (!window.history.state?.emePage) {
      window.history.replaceState(
        {
          ...(window.history.state || {}),
          emePage: 'home',
        },
        '',
        window.location.href
      )
    }

    const handlePopState = (event) => {
      const nextPage = validPages.includes(
        event.state?.emePage
      )
        ? event.state.emePage
        : 'home'

      setPage(nextPage)

      if (nextPage === 'home') {
        setVehicle(null)
        setCustomer(null)
        setReference('')
      }

      window.scrollTo({
        top: 0,
        behavior: 'auto',
      })
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])


  // Page Navigation
  const navigate = (nextPage, { replace = false } = {}) => {
    if (!validPages.includes(nextPage)) {
      nextPage = 'home'
    }

    const state = {
      ...(window.history.state || {}),
      emePage: nextPage,
    }

    if (replace) {
      window.history.replaceState(
        state,
        '',
        window.location.href
      )
    } else if (
      window.history.state?.emePage !== nextPage
    ) {
      window.history.pushState(
        state,
        '',
        window.location.href
      )
    }

    setPage(nextPage)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }


  // Search Vehicles
  const searchVehicles = (details) => {
    setTrip(details)
    setVehicle(null)
    setCustomer(null)
    setReference('')

    navigate('vehicles')
  }


  // Select Vehicle
  const chooseVehicle = (selected) => {
    setVehicle(selected)
    navigate('booking')
  }


  // Confirm Booking
  const confirmBooking = (details) => {
    setCustomer(details)
    if (Array.isArray(details.destination_stops) && details.destination_stops.length > 0) {
      setTrip((current) => ({
        ...current,
        destination_stops: details.destination_stops,
        destination_details: details.destination_details || [],
        destinationDetails: details.destination_details || [],
        destinations: details.destination_stops,
        dropoff: details.destination_stops[0],
      }))
    }

    setReference(
      details.reference_no ||
      `THARAKA-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`
    )

    navigate('confirmation')
  }


  // Return Home
  const home = () => {
    setTrip(null)
    setVehicle(null)
    setCustomer(null)
    setReference('')

    navigate('home', { replace: true })
  }

  const backToVehicles = () => navigate('vehicles')


  // Customer quotation response page (email CONFIRM / DECLINE links).
  if (location.pathname.startsWith('/quote-response/')) {
    return <QuoteResponsePage />
  }

  // Admin Page
  if (location.pathname.startsWith('/admin')) {
    return (
      <>
        <SeoManager />
        <AdminApp />
      </>
    )
  }


  // Tour Packages Page
  if (location.pathname.startsWith('/tours')) {
    return (
      <>
        <SeoManager />
        <TourPackagesPage />
        <WhatsAppButton />
        <TripadvisorButton />
      </>
    )
  }


  // Vehicles Page
  if (location.pathname === '/vehicles') {
    return (
      <>
        <SeoManager />
        <VehiclesPage />
        <WhatsAppButton />
        <TripadvisorButton />
      </>
    )
  }


  // About Page
  if (location.pathname === '/about') {
    return (
      <>
        <SeoManager />
        <AboutPage />
        <WhatsAppButton />
        <TripadvisorButton />
      </>
    )
  }


  // Contact Page
  if (location.pathname === '/contact') {
    return (
      <>
        <SeoManager />
        <ContactPage />
        <WhatsAppButton />
        <TripadvisorButton />
      </>
    )
  }


  // Gallery Page
  if (location.pathname === '/gallery') {
    return (
      <>
        <SeoManager />
        <Header />
        <GalleryPage />
        <Footer />
        <WhatsAppButton />
        <TripadvisorButton />
      </>
    )
  }


  // Main Website
  return (
    <>
      <SeoManager />
      <Header />

      {page === 'home' && (
        <>
          <HeroSection onSearch={searchVehicles} />

          <VehiclesSection onChoose={chooseVehicle} />

          <WhyChooseSection />

          <TourCategoriesSection />

          <ReviewsSection />

          <HowItWorks />

          <TourGallerySection />
        </>
      )}

      {page === 'vehicles' && (
        <VehicleSelection
          trip={trip}
          onBack={home}
          onSelect={chooseVehicle}
        />
      )}

      {page === 'booking' && (
        <BookingPage
          trip={trip}
          vehicle={vehicle}
          onBack={backToVehicles}
          onConfirm={confirmBooking}
        />
      )}

      {page === 'confirmation' && (
        <ConfirmationPage
          trip={trip}
          vehicle={vehicle}
          customer={customer}
          reference={reference}
          onHome={home}
        />
      )}

      <Footer />

      <WhatsAppButton />
      <TripadvisorButton />
    </>
  )
}
