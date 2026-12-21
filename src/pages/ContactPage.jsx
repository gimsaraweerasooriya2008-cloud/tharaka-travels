import { useState } from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import api from '../admin/api'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import PageBanner from '../components/layout/PageBanner'
import bannerImage from '../assets/1.webp'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const emailInvalid = form.email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(form.email.trim())
  const phoneInvalid = form.phone.length > 0 && !isValidPhoneNumber(form.phone)

  async function submit(event) {
    event.preventDefault()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/
    if (!emailPattern.test(String(form.email || '').trim())) {
      setError('Please enter a valid email address with a top-level domain, e.g. name@example.com.')
      return
    }
    if (!form.phone || !isValidPhoneNumber(form.phone) || (form.phone.match(/\d/g) || []).length > 15) {
      setError('Please enter a valid international phone number with country code (maximum 15 digits including country code).')
      return
    }
    const normalizedPhone = form.phone
    setBusy(true); setSuccess(''); setError('')
    try {
      await api.post('/contact-enquiries', {
        ...form,
        email: String(form.email).trim(),
        phone: normalizedPhone,
      })
      setSuccess('Thank you. Your message has been sent to THARAKA TRAVELS.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch (err) {
      setError(err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(' ') : (err.response?.data?.message || 'Unable to send your message. Please try again.'))
    } finally { setBusy(false) }
  }

  const inputClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-eme-orange focus:ring-2 focus:ring-orange-100'
  return <>
    <Header />
    <main className="min-h-screen bg-[#fffdfa]">
      <PageBanner eyebrow="We are here to help" title="Let's plan your next journey." description="Tell us about your transfer or tour plans. Our team can help you plan the next step." image={bannerImage} position="center 52%" />
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[.75fr_1.25fr] lg:px-8 lg:py-14">
        <div className="rounded-2xl bg-[#123B5D] p-6 text-white sm:p-8">
          <h2 className="text-xl font-extrabold">Get in touch</h2>
          <p className="mt-3 text-sm leading-6 text-white/70">Send us your requirements and we will get back to you.</p>
          <div className="mt-8 grid gap-6 text-sm">
            <p className="flex items-start gap-3"><Phone size={18} className="mt-0.5 text-orange-300" /><span><strong className="block">Phone</strong><span className="mt-1 block text-white/70">{import.meta.env.VITE_CONTACT_PHONE || 'Contact details coming soon'}</span></span></p>
            <p className="flex items-start gap-3"><Mail size={18} className="mt-0.5 text-orange-300" /><span><strong className="block">Email</strong><span className="mt-1 block text-white/70">{import.meta.env.VITE_CONTACT_EMAIL || 'Email address coming soon'}</span></span></p>
            <p className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 text-orange-300" /><span><strong className="block">Location</strong><span className="mt-1 block text-white/70">{import.meta.env.VITE_CONTACT_LOCATION || 'Sri Lanka'}</span></span></p>
          </div>
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-extrabold text-eme-navy">Send us a message</h2>
          {success && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">Full name<input required value={form.name} onChange={(e) => change('name', e.target.value)} className={inputClass} autoComplete="name" /></label>
            <label className="text-xs font-bold text-slate-700">Email address<input required type="email" value={form.email} onChange={(e) => change('email', e.target.value)} aria-invalid={emailInvalid} aria-describedby={emailInvalid ? 'contact-email-error' : undefined} className={`${inputClass} ${emailInvalid ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-100' : ''}`} autoComplete="email" placeholder="name@example.com" />{emailInvalid && <span id="contact-email-error" role="alert" className="mt-1.5 block text-xs font-medium text-rose-600">Please enter a valid email address with a top-level domain, e.g. name@example.com.</span>}</label>
            <label className="text-xs font-bold text-slate-700">Phone number <span className="text-rose-600">*</span><PhoneInput international defaultCountry="LK" countryCallingCodeEditable={false} value={form.phone} onChange={(value) => change('phone', value || '')} required aria-label="International phone number" placeholder="Enter phone number" className={`phone-input mt-1.5 flex w-full items-center rounded-xl border bg-white px-4 py-3 text-sm ${phoneInvalid ? 'border-rose-500' : 'border-slate-200'}`} />{phoneInvalid && <span role="alert" className="mt-1.5 block text-xs font-medium text-rose-600">Please enter a valid phone number for the selected country (maximum 15 digits).</span>}</label>
            <label className="text-xs font-bold text-slate-700">Subject<input value={form.subject} onChange={(e) => change('subject', e.target.value)} className={inputClass} /></label>
          </div>
          <label className="mt-4 block text-xs font-bold text-slate-700">Message<textarea required rows={5} value={form.message} onChange={(e) => change('message', e.target.value)} className={inputClass} /></label>
          <button disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-full bg-eme-orange px-6 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Sending…' : 'Send message'} <Send size={15} /></button>
        </form>
      </section>
    </main>
    <Footer />
  </>
}
