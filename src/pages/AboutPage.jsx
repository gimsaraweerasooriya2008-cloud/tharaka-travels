import { Link } from 'react-router-dom'
import { ShieldCheck, CarFront, MapPinned, HeartHandshake, ArrowRight } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import PageBanner from '../components/layout/PageBanner'
import bannerImage from '../assets/beach-lighthouse.webp'

const values = [
  { icon: ShieldCheck, title: 'Safe and dependable', text: 'We focus on comfortable vehicles, responsible driving and a dependable travel experience.' },
  { icon: CarFront, title: 'Transport made simple', text: 'From airport pickups to private drivers and custom routes, we help make getting around easier.' },
  { icon: MapPinned, title: 'Local journey knowledge', text: 'Explore Sri Lanka with practical route planning and local travel support.' },
  { icon: HeartHandshake, title: 'Personal service', text: 'Every journey starts with understanding your schedule, group and travel needs.' },
]

export default function AboutPage() {
  return <>
    <Header />
    <main className="min-h-screen bg-[#fffdfa]">
      <PageBanner eyebrow="About THARAKA TRAVELS" title="Your journey around Sri Lanka, made easier." description="THARAKA TRAVELS helps travellers plan comfortable transport across Sri Lanka, from airport transfers and point-to-point trips to private-driver journeys and custom tour routes." image={bannerImage} position="center 55%" />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-16">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-eme-orange">Who we are</p>
          <h2 className="mt-2 text-2xl font-extrabold text-eme-navy sm:text-3xl">Travel with confidence and flexibility</h2>
          <p className="mt-5 text-sm leading-7 text-slate-600">Whether you are arriving at the airport, travelling between cities or exploring several destinations over a few days, our transport-first service helps you organise the journey around your plans.</p>
          <p className="mt-4 text-sm leading-7 text-slate-600">Custom tour packages focus on transport, routes and day-by-day destinations. Accommodation and hotel bookings are arranged separately by the traveller.</p>
          <Link to="/contact" className="mt-7 inline-flex items-center gap-2 rounded-full bg-eme-orange px-5 py-3 text-xs font-extrabold text-white hover:bg-orange-600">Talk to our team <ArrowRight size={15} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-eme-orange"><Icon size={21} /></span><h3 className="mt-4 text-sm font-extrabold text-eme-navy">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{text}</p></article>)}
        </div>
      </section>
    </main>
    <Footer />
  </>
}
