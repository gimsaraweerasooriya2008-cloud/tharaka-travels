import { useCallback, useEffect, useRef, useState } from 'react'

import { LayoutDashboard, Tags, CalendarDays, Users, CarFront, UserRound, Route, BriefcaseBusiness, MapPin, LogOut, Search, ArrowUpRight, Clock3, Menu, X, RefreshCw, AlertCircle, CircleDollarSign, ImagePlus, Eye, ChevronLeft, ChevronRight, Mail } from 'lucide-react'

import api, { payload } from './api'
import AdminConfirmDialog from './AdminConfirmDialog'
import { validateImageFiles, friendlyUploadError } from './imageUpload'
import TourPackagesManager from './TourPackagesManager'
import TourCategoriesManager from './TourCategoriesManager'
import GalleryManager from './GalleryManager'
import { imageCandidates } from '../utils/media'



const nav = [

  ['Dashboard', 'dashboard', LayoutDashboard], ['Bookings', 'bookings', CalendarDays], ['Customers', 'customers', Users],

  ['Vehicles', 'vehicles', CarFront], ['Drivers', 'drivers', UserRound], ['Gallery', 'gallery', ImagePlus], ['Destinations', 'destinations', MapPin], ['Enquiries', 'enquiries', Mail], ['Tour Categories', 'tour_categories', Tags], ['Tour Packages', 'tour_packages', BriefcaseBusiness], ['Settings', 'settings', CircleDollarSign],

]

const titleCase = (s='') => String(s).replaceAll('_',' ').replace(/\b\w/g, c => c.toUpperCase())

const money = n => new Intl.NumberFormat('en-LK',{style:'currency',currency:'LKR',maximumFractionDigits:0}).format(Number(n||0))

const date = v => v ? new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—'

const statusClass = s => ({pending:'bg-amber-100 text-amber-800',confirmed:'bg-emerald-100 text-emerald-800',completed:'bg-sky-100 text-sky-800',cancelled:'bg-rose-100 text-rose-800',quoted:'bg-violet-100 text-violet-800',rejected:'bg-rose-100 text-rose-800',driver_assigned:'bg-blue-100 text-blue-800',on_the_way:'bg-green-100 text-green-800'})[s] || 'bg-slate-100 text-slate-700'

const getBookingVehicleCategory = booking => {
  const category =
    booking?.vehicleCategory ||
    booking?.vehicle_category ||
    booking?.vehicle_category_detail ||
    booking?.vehicle?.category ||
    booking?.vehicle?.vehicleCategory ||
    null

  return {
    id:
      booking?.vehicle_category_id ??
      booking?.vehicleCategory?.id ??
      booking?.vehicle_category?.id ??
      category?.id ??
      null,
    name:
      category?.name ||
      booking?.vehicle_category_name ||
      booking?.vehicleCategoryName ||
      null,
  }
}

const getBookingTourInfo = booking => {
  const packageName =
    booking?.tourPackage?.name ||
    booking?.tour_package?.name ||
    booking?.package?.name ||
    null

  const packageId =
    booking?.tour_package_id ||
    booking?.tourPackage?.id ||
    booking?.tour_package?.id ||
    null

  const rawType =
    booking?.tour_type ||
    booking?.trip_type ||
    booking?.booking_type ||
    booking?.service_type ||
    null

  const isPackage = Boolean(packageName || packageId)

  return {
    isPackage,
    tourType: isPackage ? 'Package Tour' : (rawType ? titleCase(rawType) : 'Normal Booking'),
    packageName: packageName || (packageId ? `Package #${packageId}` : null),
  }
}



const getImageCandidates = (path, page = '') => imageCandidates(path, page)
const getImageUrl = (path, page = '') => getImageCandidates(path, page)[0] || ''



function Login({ onLogin }) {

  const [email,setEmail]=useState(import.meta.env.VITE_CONTACT_EMAIL || ''), [password,setPassword]=useState(''), [error,setError]=useState(''), [busy,setBusy]=useState(false)

  async function submit(e){e.preventDefault();setError('');setBusy(true);try{const r=await api.post('/auth/login',{email,password});const d=payload(r);if(!d?.token)throw new Error('Login response did not include an access token');localStorage.setItem('tharaka_admin_token',d.token);localStorage.setItem('tharaka_admin_user',JSON.stringify(d.user||{}));onLogin(d.user||{})}catch(err){setError(err.response?.data?.message || err.message || 'Unable to sign in. Check backend connection.')}finally{setBusy(false)}}

  return <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4"><div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2"><div className="hidden bg-[#092d49] p-10 text-white md:flex md:flex-col md:justify-between"><div><img src="/tharaka-travels-logo.webp" alt="THARAKA TRAVELS" className="h-auto w-[190px] object-contain" /><p className="mt-16 text-xs font-bold uppercase tracking-[.28em] text-orange-300">Admin portal</p><h1 className="mt-3 text-4xl font-bold leading-tight">Your travel operations, all in one place.</h1><p className="mt-4 text-sm leading-6 text-slate-300">Manage bookings, vehicles, drivers and customer enquiries securely.</p></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} THARAKA TRAVELS</p></div><form onSubmit={submit} className="p-8 sm:p-12"><div className="text-xs font-bold uppercase tracking-[.22em] text-orange-600">Welcome back</div><h2 className="mt-2 text-3xl font-bold text-slate-900">Admin login</h2><p className="mt-2 text-sm text-slate-500">Sign in to manage THARAKA TRAVELS.</p>{error&&<div className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}<label className="mt-7 block text-sm font-semibold text-slate-700">Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-100 focus:ring-2 focus:ring-orange-100"/><label className="mt-5 block text-sm font-semibold text-slate-700">Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"/><button disabled={busy} className="mt-7 w-full rounded-xl bg-orange-500 px-4 py-3 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:opacity-60">{busy?'Signing in…':'Sign in to dashboard'}</button><p className="mt-5 text-xs leading-5 text-slate-400">Use the administrator account configured in your Laravel database seeder. Change any default password before production.</p></form></div></div>

}



function Stat({label,value,icon:Icon,color,foot}){return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}><Icon size={23}/></div><ArrowUpRight size={17} className="text-slate-300"/></div><p className="mt-4 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-xs text-slate-400">{foot||'Live data from your backend'}</p></div>}

function Chart({items=[]}){const max=Math.max(1,...items.map(x=>Number(x.completed||0)+Number(x.pending||0)+Number(x.cancelled||0)));return <div className="flex h-48 items-end gap-2 border-b border-slate-100 px-1 pt-4 sm:gap-4">{items.map((m,i)=><div key={m.month||i} className="flex h-full flex-1 flex-col justify-end"><div className="flex h-full items-end justify-center gap-1">{[['completed','bg-[#123b5d]'],['pending','bg-orange-500'],['cancelled','bg-slate-300']].map(([k,c])=><div title={`${k}: ${m[k]||0}`} key={k} className={`w-full max-w-4 rounded-t ${c}`} style={{height:`${Math.max(3,Number(m[k]||0)/max*100)}%`}}/>)}</div><span className="mt-2 text-center text-[18px] text-slate-500 sm:text-xs">{m.month}</span></div>)}</div>}

function Dashboard({setPage}) {

 const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('')

 const load=useCallback(async()=>{setLoading(true);setError('');try{setData(payload(await api.get('/admin/dashboard')))}catch(e){setError(e.response?.data?.message||'Could not load dashboard data. Check API and database setup.')}finally{setLoading(false)}},[])

 useEffect(()=>{load()},[load])

 const s=data?.summary||{}, recent=data?.recent_bookings||[], schedule=data?.today_schedule||[]

 return <div className="space-y-6">{error&&<div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><AlertCircle size={18}/><div className="flex-1">{error}<p className="mt-1 text-xs">Make sure Laravel is running and you are signed in with a valid admin account.</p></div><button onClick={load} className="font-bold underline">Retry</button></div>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Total Bookings" value={loading?'…':s.total_bookings??0} icon={CalendarDays} color="bg-orange-100 text-orange-600" foot={`${s.pending_bookings||0} pending bookings`}/><Stat label="Total Customers" value={loading?'…':s.total_customers??0} icon={Users} color="bg-blue-100 text-blue-600" foot="Unique customer emails"/><Stat label="Active Vehicles" value={loading?'…':s.active_vehicles??0} icon={CarFront} color="bg-emerald-100 text-emerald-600" foot={`${s.total_vehicles||0} vehicles total`}/><Stat label="Total Revenue" value={loading?'…':money(s.total_revenue)} icon={CircleDollarSign} color="bg-amber-100 text-amber-600" foot={`${s.confirmed_bookings||0} confirmed bookings`}/></div><div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]"><section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Booking overview</h3><p className="mt-1 text-xs text-slate-500">Monthly bookings by status · {new Date().getFullYear()}</p></div><button onClick={load} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50" title="Refresh"><RefreshCw size={16}/></button></div><div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#123b5d]"/>Completed</span><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-orange-500"/>Pending</span><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-slate-300"/>Cancelled</span></div>{loading?<div className="grid h-48 place-items-center text-sm text-slate-400">Loading chart…</div>:<Chart items={data?.monthly_overview||[]}/>}</section><section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Booking status</h3><span className="text-xs text-slate-400">All time</span></div><div className="mt-5 space-y-4">{(data?.booking_status||[]).slice(0,5).map(x=><div key={x.status}><div className="mb-1.5 flex justify-between text-sm"><span className="text-slate-600">{titleCase(x.status)}</span><span className="font-semibold text-slate-800">{x.count} <span className="font-normal text-slate-400">({x.percentage}%)</span></span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-[#123b5d]" style={{width:`${Math.min(100,x.percentage||0)}%`}}/></div></div>)}{!loading&&!data?.booking_status?.length&&<p className="text-sm text-slate-400">No booking data yet.</p>}</div></section></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Vehicles',s.total_vehicles||0,CarFront,'vehicles'],['Drivers',s.total_drivers||0,UserRound,'drivers']].map(([label,value,Icon,key])=><button key={key} onClick={()=>setPage(key)} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="rounded-xl bg-slate-100 p-3 text-[#123b5d]"><Icon size={21}/></div><div><p className="text-2xl font-extrabold text-slate-900">{value}</p><p className="text-sm text-slate-500">{label}</p></div><ArrowUpRight className="ml-auto text-slate-300" size={18}/></button>)}</div></div>

}




function BookingDescriptionEditor({ value, onChange }) {
  const editorRef = useRef(null)

  useEffect(() => {
    const editor = editorRef.current
    if (editor && editor.innerHTML !== (value || '')) {
      editor.innerHTML = value || ''
    }
  }, [value])

  const runCommand = (command, argument = null) => {
    const editor = editorRef.current
    if (!editor) return
    editor.focus()
    if (command === 'createLink') {
      const url = window.prompt('Enter link URL (https://...)')
      if (!url) return
      const safeUrl = /^(https?:\/\/|mailto:)/i.test(url.trim()) ? url.trim() : `https://${url.trim()}`
      document.execCommand(command, false, safeUrl)
    } else {
      document.execCommand(command, false, argument)
    }
    onChange(editor.innerHTML)
    editor.focus()
  }

  const tools = [
    ['bold', 'B', 'Bold'],
    ['italic', 'I', 'Italic'],
    ['underline', 'U', 'Underline'],
    ['insertUnorderedList', '• List', 'Bulleted list'],
    ['insertOrderedList', '1. List', 'Numbered list'],
    ['formatBlock', 'Quote', 'Block quote', 'blockquote'],
    ['createLink', 'Link', 'Insert link'],
    ['unlink', 'Unlink', 'Remove link'],
    ['removeFormat', 'Clear', 'Clear formatting'],
  ]

  return (
    <div className="mt-1.5 overflow-hidden rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
        {tools.map(([command, label, title, argument]) => (
          <button
            key={command}
            type="button"
            title={title}
            aria-label={title}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(command, argument || null)}
            className="h-8 min-w-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:border-orange-300 hover:bg-orange-50"
            style={{
              fontWeight: command === 'bold' ? 800 : undefined,
              fontStyle: command === 'italic' ? 'italic' : undefined,
              textDecoration: command === 'underline' ? 'underline' : undefined,
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onBlur={(event) => onChange(event.currentTarget.innerHTML)}
        className="min-h-32 p-3 text-sm font-normal leading-6 text-slate-700 outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-orange-300 [&_blockquote]:pl-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
        data-placeholder="Add a customer-facing trip description..."
      />
    </div>
  )
}

function ResourcePage({page}) {

 const [resourceTab,setResourceTab]=useState('vehicles')
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[search,setSearch]=useState(''),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[form,setForm]=useState({}),[saving,setSaving]=useState(false),[imagePreview,setImagePreview]=useState(null),[vehicleCategories,setVehicleCategories]=useState([]),[categoriesLoading,setCategoriesLoading]=useState(false),[bookingVehicles,setBookingVehicles]=useState([]),[bookingDrivers,setBookingDrivers]=useState([]),[bookingAvailabilityLoading,setBookingAvailabilityLoading]=useState(false),[selectedBooking,setSelectedBooking]=useState(null),[currentPage,setCurrentPage]=useState(1),[currencyRate,setCurrencyRate]=useState('332.65'),[euroCurrencyRate,setEuroCurrencyRate]=useState('365.00'),[rateSaving,setRateSaving]=useState(false),[pendingDelete,setPendingDelete]=useState(null),[deleteBusy,setDeleteBusy]=useState(false)

 const config={

 bookings:{canDelete:true,title:'Bookings',endpoint:'/admin/bookings',fields:[['reference_no','Reference'],['contact.name','Customer'],['tourPackage.name','Tour package'],['pickup_location','Pickup'],['dropoff_location','Drop-off'],['route_distance_km','Distance (km)'],['estimated_duration_minutes','Est. time (min)'],['adults','Adults'],['children','Children'],['travel_at','Travel date'],['preferred_driver.name','Preferred driver'],['driver.name','Assigned driver'],['quoted_amount','Quote'],['status','Status']],form:[['status','Status','select','pending|quoted|confirmed|driver_assigned|on_the_way|completed|cancelled|rejected'],['quoted_amount','Quoted amount','number'],['currency','Quote currency','select','LKR|USD|EUR'],['admin_description','Customer-facing description','richtext'],['vehicle_id','Available vehicle (customer-selected category)','vehicle_select'],['driver_id','Available driver for travel dates','driver_select']],canAdd:false,canDelete:true},

 customers:{canAdd:false,canEdit:true,canDelete:true,title:'Customers',endpoint:'/admin/customers',fields:[['name','Name'],['email','Email'],['phone','Phone'],['country','Country'],['bookings_count','Bookings'],['last_booking_at','Last booking']],form:[['name','Name','text'],['email','Email','email'],['phone','Phone','text'],['country','Country','text']]},

 vehicles:{canDelete:true,title:'Vehicles',endpoint:'/admin/vehicles',fields:[['name','Vehicle'],['category.name','Category'],['passenger_capacity','Passengers'],['luggage_capacity','Suitcases'],['ac_type','A/C'],['full_insurance','Full insurance'],['eco_type','Eco'],['registration_no','Registration'],['status','Status'],['image_url','Image'],['bookings_count','Bookings']],form:[['name','Vehicle name','text'],['vehicle_category_id','Vehicle category','vehicle_category'],['passenger_capacity','Passenger capacity','number'],['luggage_capacity','Suitcase capacity (e.g. 8+ or 2-3)','text'],['ac_type','Air conditioning','select','dual|standard|none'],['full_insurance','Full insurance','select','1|0'],['eco_type','Eco type','select','hybrid|petrol|diesel|electric|none'],['registration_no','Registration number','text'],['fuel_type','Fuel type','text'],['transmission','Transmission','text'],['partner_flag','Partner vehicle','select','1|0'],['status','Status','select','available|on_trip|maintenance|inactive'],['description','Description','textarea'],['image','Vehicle image','file']]},

 vehicle_categories:{canDelete:true,title:'Vehicle Categories',endpoint:'/admin/vehicle-categories',fields:[['name','Category'],['passenger_capacity','Passengers'],['luggage_capacity','Suitcases'],['is_active','Status']],form:[['name','Category name','text'],['description','Description','textarea'],['passenger_capacity','Passenger capacity','number'],['luggage_capacity','Luggage capacity','number'],['is_active','Active','select','1|0']]},
      drivers:{canDelete:true,title:'Drivers',endpoint:'/admin/drivers',fields:[['name','Driver'],['phone','Phone'],['license_no','Licence'],['status','Status'],['bookings_count','Bookings']],form:[['name','Driver name','text'],['phone','Phone','text'],['license_no','Licence number','text'],['status','Status','select','available|on_trip|off_duty|inactive'],['notes','Internal notes','textarea']]},

 routes:{canDelete:true,title:'Routes & Pricing',endpoint:'/admin/routes',fields:[['pickup_name','Pickup'],['dropoff_name','Drop-off'],['distance_km','Distance (km)'],['is_active','Active']],form:[['pickup_name','Pickup location','text'],['dropoff_name','Drop-off location','text'],['distance_km','Distance (km)','number']]},

 services:{canDelete:true,title:'Services',endpoint:'/admin/services',fields:[['name','Service'],['slug','Slug'],['description','Description'],['is_active','Active'],['bookings_count','Bookings']],form:[['name','Service name','text'],['slug','Slug','text'],['description','Description','textarea'],['is_active','Active (1 or 0)','number']]},

 reviews:{canDelete:false,title:'Reviews',endpoint:'/admin/reviews',fields:[['customer_name','Customer'],['rating','Rating'],['comment','Review'],['status','Status']],form:[['customer_name','Customer name','text'],['rating','Rating (1-5)','number'],['comment','Review','textarea'],['status','Status','select','pending|published|hidden']]},

 enquiries:{canDelete:false,title:'Enquiries',endpoint:'/admin/enquiries',fields:[['name','Name'],['email','Email'],['subject','Subject'],['status','Status']],form:[['name','Name','text'],['email','Email','email'],['subject','Subject','text'],['message','Message','textarea'],['status','Status','select','new|contacted|closed']]},

 reports:{title:'Reports',endpoint:'/admin/reports',fields:[]},settings:{title:'Settings',endpoint:'/admin/settings',fields:[]},payments:{canDelete:false,title:'Payments',endpoint:'/admin/payments',fields:[['id','ID'],['booking_id','Booking'],['amount','Amount'],['status','Status']]},destinations:{canDelete:true,title:'Destinations',endpoint:'/admin/destinations',fields:[['name','Destination'],['description','Description'],['image_url','Image'],['is_active','Website visibility']],form:[['name','Destination name','text'],['description','Description','textarea'],['image','Destination image','file'],['is_active','Show on website (1 or 0)','number']]},
tour_packages:{canDelete:true,title:'Tour Packages',endpoint:'/admin/tour-packages',fields:[['name','Package'],['category','Category'],['duration_days','Days'],['price_from','Starting price'],['locations_count','Locations'],['is_active','Website visibility'],['cover_image','Cover image']],form:[['name','Package name','text'],['category','Package category','select','cultural|hill_country|beach|nature_tours'],['short_description','Short description','textarea'],['description','Full description','textarea'],['duration_days','Duration (days)','number'],['price_from','Starting price (LKR)','number'],['sort_order','Display order','number'],['is_active','Publish on website','select','1|0'],['cover_image_file','Cover image','file']]},

 }

 const resourceKey=page==='vehicles'?resourceTab:page
 const cfg=config[resourceKey]||config.bookings


 const load=useCallback(async()=>{setLoading(true);setError('');try{const r=await api.get(cfg.endpoint,{params:search?{search}:{}});const d=payload(r);if(Array.isArray(d))setRows(d);else if(Array.isArray(d?.data))setRows(d.data);else if(d&&typeof d==='object'&&cfg.fields.length===0)setRows([d]);else setRows([])}catch(e){setError(e.response?.data?.message||`Unable to load ${cfg.title.toLowerCase()}. Check that this Laravel API endpoint exists.`);setRows([])}finally{setLoading(false)}},[cfg.endpoint,cfg.title,cfg.fields.length,search])

 useEffect(()=>{const t=setTimeout(load,250);return()=>clearTimeout(t)},[load])

  useEffect(() => {
    if (page !== 'settings') return
    let active = true
    api.get('/admin/settings').then((response) => {
      if (!active) return
      const data = payload(response)
      const rows = Array.isArray(data) ? data : []
      const rate = rows.find((item) => item.key === 'usd_lkr_rate')?.value
      const euroRate = rows.find((item) => item.key === 'eur_lkr_rate')?.value
      if (rate) setCurrencyRate(String(rate))
      if (euroRate) setEuroCurrencyRate(String(euroRate))
    }).catch(() => {})
    return () => { active = false }
  }, [page])

  async function saveCurrencyRate() {
    const rate = Number(currencyRate)
    const euroRate = Number(euroCurrencyRate)
    if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(euroRate) || euroRate <= 0) {
      setError('Enter valid USD and EUR exchange rates to LKR.')
      return
    }
    setRateSaving(true)
    setError('')
    setNotice('')
    try {
      await api.put('/admin/settings', {
        settings: [
          { key: 'usd_lkr_rate', value: rate.toFixed(4) },
          { key: 'eur_lkr_rate', value: euroRate.toFixed(4) },
        ],
      })
      setCurrencyRate(rate.toFixed(4))
      setEuroCurrencyRate(euroRate.toFixed(4))
      setNotice('USD and EUR exchange rates saved. New bookings will use these rates.')
    } catch (error) {
      setError(error.response?.data?.message || 'Unable to save the exchange rate.')
    } finally {
      setRateSaving(false)
    }
  }


 useEffect(()=>{if(page!=='vehicles')return;let mounted=true;setCategoriesLoading(true);api.get('/admin/vehicle-categories').then(r=>{if(!mounted)return;const d=payload(r);setVehicleCategories(Array.isArray(d)?d:Array.isArray(d?.data)?d.data:[])}).catch(()=>{if(mounted)setVehicleCategories([])}).finally(()=>{if(mounted)setCategoriesLoading(false)});return()=>{mounted=false}},[page])

  useEffect(()=>{if(page!=='bookings')return;let mounted=true;Promise.all([api.get('/admin/vehicles',{params:{per_page:100}}),api.get('/admin/drivers',{params:{per_page:100}})]).then(([vr,dr])=>{if(!mounted)return;const vd=payload(vr),dd=payload(dr);setBookingVehicles(Array.isArray(vd)?vd:(Array.isArray(vd?.data)?vd.data:[]));setBookingDrivers(Array.isArray(dd)?dd:(Array.isArray(dd?.data)?dd.data:[]))}).catch(()=>{if(mounted){setBookingVehicles([]);setBookingDrivers([])}});return()=>{mounted=false}},[page])


 const val=(obj,path)=>path.split('.').reduce((o,k)=>o?.[k],obj)
  const pageSize = 6
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  useEffect(() => { setCurrentPage(1) }, [search, page])

 function openCreate(){setEditing(null);setForm({image:null});setError('');setNotice('');setModal(true)}

 async function openEdit(row){
   setError('');setNotice('');
   setEditing(row);
   const next={};
   (cfg.form||[]).forEach(([key])=>{if(['image','cover_image_file','image_file'].includes(key)) return; next[key]=(['air_conditioning','partner_flag','full_insurance'].includes(key))?(row[key]?'1':'0'):(row[key]??'')});
   next.image=null;next.cover_image_file=null;next.image_file=null;

   if(page==='bookings'){
     next.status=row.status||'pending';
     next.quoted_amount=row.quoted_amount??'';
     next.currency=row.currency || 'LKR';
     next.admin_notes=row.admin_notes??'';

     // Resolve the saved assignment from flat API fields or relationship objects.
     const currentVehicleId = row.vehicle_id ?? row.vehicle?.id ?? row.assigned_vehicle_id ?? row.assignedVehicle?.id ?? row.assigned_vehicle?.id ?? '';
     // A customer-selected preferred driver is also shown as the current choice
      // until an administrator assigns a different driver.
      const currentDriverId = row.driver_id ?? row.assigned_driver_id ?? row.driver?.id ??
        row.assignedDriver?.id ?? row.assigned_driver?.id ??
        row.preferred_driver_id ?? row.preferredDriver?.id ?? row.preferred_driver?.id ?? '';
     next.vehicle_id = currentVehicleId === '' || currentVehicleId === null ? '' : String(currentVehicleId);
     next.driver_id = currentDriverId === '' || currentDriverId === null ? '' : String(currentDriverId);

     setBookingAvailabilityLoading(true);
     try {
       const [vr,dr]=await Promise.all([
         // Include all vehicles marked Available, regardless of category.
         api.get('/admin/vehicles',{params:{status:'available',per_page:100}}),
         api.get('/admin/drivers',{params:{per_page:100}})
       ]);
       const vd=payload(vr),dd=payload(dr);
       const allVehicles = Array.isArray(vd) ? vd : (Array.isArray(vd?.data) ? vd.data : []);
       const availableVehicles = allVehicles.filter(vehicle =>
         String(vehicle.status || '').toLowerCase() === 'available'
       );
       const availableDrivers = Array.isArray(dd) ? dd : (Array.isArray(dd?.data) ? dd.data : []);

       const currentVehicle = row.vehicle || row.assignedVehicle || row.assigned_vehicle || (currentVehicleId ? {
         id: currentVehicleId,
         name: row.vehicle_name || row.assigned_vehicle_name || `Currently assigned vehicle #${currentVehicleId}`,
         registration_no: '',
         vehicleCategory: row.vehicleCategory || row.vehicle_category || null,
         vehicle_category: row.vehicle_category || row.vehicleCategory || null,
       } : null);
       const currentDriver = row.driver || row.assignedDriver || row.assigned_driver || row.preferredDriver || row.preferred_driver || (currentDriverId ? {
         id: currentDriverId,
         name: row.driver_name || row.assigned_driver_name || `Currently assigned driver #${currentDriverId}`,
         phone: ''
       } : null);

       const mergedVehicles = currentVehicle
         ? [currentVehicle, ...availableVehicles.filter(v => String(v.id) !== String(currentVehicleId))]
         : availableVehicles;
       const mergedDrivers = currentDriver
         ? [currentDriver, ...availableDrivers.filter(d => String(d.id) !== String(currentDriverId))]
         : availableDrivers;

       setBookingVehicles(mergedVehicles.filter((v,index,list)=>list.findIndex(item=>String(item.id)===String(v.id))===index));
       setBookingDrivers(mergedDrivers.filter((d,index,list)=>list.findIndex(item=>String(item.id)===String(d.id))===index));
     } catch (availabilityError) {
       setBookingVehicles(row.vehicle ? [row.vehicle] : []);
       setBookingDrivers(currentDriver
         ? [currentDriver, ...bookingDrivers.filter(d => String(d.id) !== String(currentDriverId))]
         : bookingDrivers);
       setError(availabilityError.response?.data?.message||'Could not check vehicle and driver availability for these travel dates.');
     } finally {
       setBookingAvailabilityLoading(false);
     }
   }
   setForm(next);
   setModal(true);
 }

 async function save(e){

  e.preventDefault();setSaving(true);setError('');

  try{

    const usesUpload = ['vehicles','destinations','tour_packages'].includes(resourceKey);

    let body;

    if (usesUpload) {

      body = new FormData();

      Object.entries(form).forEach(([key, value]) => {

        if (['image', 'cover_image_file', 'image_file'].includes(key)) {
          if (value instanceof File) body.append(key, value);
        } else if (value !== '' && value !== null && value !== undefined) {

          body.append(key, String(value));

        }

      });

      // For an edit without a new file, don't send an empty image field.

    } else {

      body = {...form};

      Object.keys(body).forEach(k=>{if(body[k]===''){if(page==='bookings'&&['vehicle_id','driver_id','quoted_amount'].includes(k))body[k]=null;else delete body[k]}});

    }

    if (editing) {

      if (usesUpload) {

        body.append('_method', 'PUT');

        await api.post(`${cfg.endpoint}/${editing.id}`, body, {});

      } else {

        await api.put(`${cfg.endpoint}/${editing.id}`, body);

      }

    } else {

      await api.post(cfg.endpoint, body, usesUpload?{}:undefined);

    }

    setModal(false);setNotice(`${cfg.title.replace(/s$/,'')} ${editing?'updated':'added'} successfully.`);await load()

  }catch(e){

    const errors=e.response?.data?.errors;

    setError(e.response?.status===413 ? friendlyUploadError(e) : errors?Object.values(errors).flat().join(' '):(e.response?.data?.message||'Save failed. Confirm the Laravel CRUD endpoint is implemented.'))

  }finally{setSaving(false)}

}

 async function remove(row){if(!cfg.canDelete)return;if(!row?.id){setError('This record cannot be deleted from this list because it has no individual record ID.');return;}setPendingDelete(row)}
 async function confirmRemove(){if(!pendingDelete?.id)return;setDeleteBusy(true);setError('');setNotice('');try{await api.delete(`${cfg.endpoint}/${pendingDelete.id}`);setNotice('Record deleted successfully.');setPendingDelete(null);await load()}catch(e){setError(e.response?.data?.message||'Delete failed. Please check the related API DELETE endpoint.')}finally{setDeleteBusy(false)}}

 return <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"><div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-xl font-bold text-slate-900">{cfg.title}</h2><p className="mt-1 text-sm text-slate-500">{page === 'customers' ? 'Edit customer details across their bookings, or delete a customer together with all associated bookings.' : `Manage your ${cfg.title.toLowerCase()} records.`}</p>{page==='vehicles'&&<div className="mt-4 inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-1"><button type="button" onClick={()=>{setResourceTab('vehicles');setSearch('');setCurrentPage(1);setError('');setNotice('')}} className={`rounded-lg px-4 py-2 text-sm font-bold transition ${resourceTab==='vehicles'?'bg-[#123b5d] text-white shadow-sm':'text-slate-600 hover:bg-white'}`}>Vehicle List</button><button type="button" onClick={()=>{setResourceTab('vehicle_categories');setSearch('');setCurrentPage(1);setError('');setNotice('')}} className={`rounded-lg px-4 py-2 text-sm font-bold transition ${resourceTab==='vehicle_categories'?'bg-[#123b5d] text-white shadow-sm':'text-slate-600 hover:bg-white'}`}>Vehicle Category List</button></div>}</div><div className="flex flex-wrap gap-2"><div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3"><Search size={17} className="text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search records…" className="w-44 py-2 text-sm outline-none"/></div><button onClick={load} className="rounded-xl border border-slate-200 px-3 text-slate-600 hover:bg-slate-50" title="Refresh"><RefreshCw size={17}/></button>{cfg.form&&cfg.canAdd!==false&&<button onClick={openCreate} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600">+ Add {cfg.title.replace(/s$/,'')}</button>}</div></div>{error&&<div className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}{notice&&<div className="m-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}{loading?<div className="p-12 text-center text-sm text-slate-400">Loading records…</div>:page==='settings' ? (
    <div className="max-w-2xl p-5 sm:p-8">
      <div className="rounded-2xl border border-slate-200 p-5">
        <h3 className="text-lg font-extrabold text-[#123b5d]">Website currency settings</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">Set the LKR value for one unit of USD and EUR. Website prices are stored in LKR and converted for international visitors.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold text-slate-700">
            1 USD = LKR
            <input type="number" min="0.0001" step="0.0001" value={currencyRate} onChange={(event)=>setCurrencyRate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-bold text-[#123b5d] outline-none focus:border-orange-400" />
          </label>
          <label className="block text-sm font-bold text-slate-700">
            1 EUR = LKR
            <input type="number" min="0.0001" step="0.0001" value={euroCurrencyRate} onChange={(event)=>setEuroCurrencyRate(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-bold text-[#123b5d] outline-none focus:border-orange-400" />
          </label>
        </div>
        <div className="mt-3 grid gap-1 text-xs text-slate-500 sm:grid-cols-2"><p>LKR 30,000 = USD {(30000 / (Number(currencyRate) || 1)).toFixed(2)}</p><p>LKR 30,000 = EUR {(30000 / (Number(euroCurrencyRate) || 1)).toFixed(2)}</p></div>
        <button type="button" disabled={rateSaving} onClick={saveCurrencyRate} className="mt-5 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-orange-600 disabled:opacity-50">{rateSaving ? 'Saving…' : 'Save exchange rate'}</button>
      </div>
    </div>
  ) : cfg.fields.length===0?<div className="p-8"><pre className="overflow-auto rounded-xl bg-slate-50 p-4 text-xs text-slate-600">{JSON.stringify(rows[0]||{message:'No report data returned yet.'},null,2)}</pre></div>: page==='bookings' ? (
  <div className="p-4 sm:p-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-slate-500">Showing {rows.length ? (currentPage-1)*pageSize+1 : 0}–{Math.min(currentPage*pageSize, rows.length)} of {rows.length} bookings</p>
      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">Booking cards</span>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {pageRows.map(row => (
        <article key={row.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/80 p-4">
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Booking reference</p><h3 className="mt-1 break-all text-base font-extrabold text-[#123b5d]">{row.reference_no || `THARAKA-${row.id}`}</h3><p className="mt-1 truncate text-[15px] font-bold text-slate-800">{row.contact?.name || row.customer?.name || 'Guest customer'}</p></div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass(row.status)}`}>{titleCase(row.status || 'pending')}</span>
              {(row.tour_package_id || row.tourPackage?.id || row.tour_package?.id || row.tourPackage?.name || row.tour_package?.name) ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-emerald-800">PACKAGE BOOKING</span>
              ) : (
                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-slate-600">NORMAL BOOKING</span>
              )}
            </div>
          </div>
          <div className="space-y-3 p-4">
            <div className="grid grid-cols-2 gap-3"><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Pickup</p><p className="mt-1 line-clamp-2 text-xs font-medium text-slate-600">{row.pickup_location || '—'}</p></div><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Drop-off</p><p className="mt-1 line-clamp-2 text-xs font-medium text-slate-600">{row.dropoff_location || '—'}</p></div></div>
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Travel date</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">{date(row.travel_at)}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Tour type</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">{getBookingTourInfo(row).tourType}</p>
                {getBookingTourInfo(row).packageName && (
                  <p className="mt-1 break-words text-[11px] font-medium text-slate-500">
                    {getBookingTourInfo(row).packageName}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"><div><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Distance / time</p><p className="mt-1 text-xs font-semibold text-slate-600">{row.route_distance_km ? `${row.route_distance_km} km` : '—'} / {row.estimated_duration_minutes ? `${row.estimated_duration_minutes} min` : '—'}</p></div><div className="text-right"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Quote</p><p className="mt-1 text-xs font-extrabold text-[#123b5d]">{row.quoted_amount ? `${row.currency || 'LKR'} ${Number(row.quoted_amount).toLocaleString(row.currency === 'USD' ? 'en-US' : row.currency === 'EUR' ? 'de-DE' : 'en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Not quoted'}</p></div></div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 p-3"><button onClick={()=>setSelectedBooking(row)} className="inline-flex items-center gap-2 rounded-lg bg-[#123b5d] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b2c47]"><Eye size={15}/> View</button><div className="flex gap-2">{cfg.canEdit!==false && <button onClick={()=>openEdit(row)} className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Edit</button>}{cfg.canDelete && <button onClick={()=>remove(row)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50">Delete</button>}</div></div>
        </article>
      ))}
      {rows.length===0 && <div className="col-span-full rounded-xl border border-dashed border-slate-200 py-14 text-center text-sm text-slate-400">No bookings found.</div>}
    </div>
    {rows.length > pageSize && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><p className="text-xs text-slate-500">Page {currentPage} of {totalPages}</p><div className="flex items-center gap-2"><button disabled={currentPage===1} onClick={()=>setCurrentPage(p=>Math.max(1,p-1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-40"><ChevronLeft size={15}/> Previous</button>{Array.from({length:totalPages},(_,i)=>i+1).map(n=><button key={n} onClick={()=>setCurrentPage(n)} className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold ${currentPage===n?'bg-orange-500 text-white':'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{n}</button>)}<button disabled={currentPage===totalPages} onClick={()=>setCurrentPage(p=>Math.min(totalPages,p+1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-40">Next <ChevronRight size={15}/></button></div></div>}
  </div>
) : (
  <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{cfg.fields.map(([,label])=><th key={label} className="px-5 py-3 font-semibold">{label}</th>)}<th className="px-5 py-3 font-semibold">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row,i)=><tr key={row.id||row.email||i} className="hover:bg-slate-50/70">{cfg.fields.map(([key])=>{let v=val(row,key);if(['image_url','image','cover_image'].includes(key))v=row.image_url||row.cover_image||row.image||row.image_path||row.photo_url||row.photo||null;if(['created_at','updated_at','travel_at','start_date','end_date','date'].includes(key))v=date(v);if(key==='duration_days')v=Number(v||0) ? `${Number(v)} day${Number(v)===1?'':'s'}` : '—';if(key==='is_active')v=v?'Active':'Inactive';if(key==='full_insurance')v=v?'Full':'—';if(key==='ac_type')v=titleCase(v);if(key==='eco_type')v=titleCase(v);if(key==='category')v=titleCase(v);if((key==='quoted_amount'||key==='price_from'||key==='amount')&&v!=null&&v!=='')v=`${row.currency || 'LKR'} ${Number(v).toLocaleString(row.currency === 'USD' ? 'en-US' : row.currency === 'EUR' ? 'de-DE' : 'en-LK',{minimumFractionDigits:2,maximumFractionDigits:2})}`;if(key==='status')return <td key={key} className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(v)}`}>{titleCase(v)}</span></td>;return <td key={key} className="max-w-xs px-5 py-4 text-slate-600">{(['image_url','image','cover_image'].includes(key) && v) ? <div className="flex items-center gap-3"><button type="button" onClick={() => setImagePreview({ url: getImageUrl(v, page), name: row.name || 'Image' })} className="shrink-0" title="View full image"><img src={getImageUrl(v, page)} alt={`${row.name || 'Record'} image`} loading="lazy" onError={(event) => { const img = event.currentTarget; const candidates = getImageCandidates(v, page); const next = Number(img.dataset.fallbackIndex || 0) + 1; if (next < candidates.length) { img.dataset.fallbackIndex = String(next); img.src = candidates[next]; } else { img.onerror = null; img.src = '/images/generic-placeholder.svg'; } }} className="h-14 w-20 rounded-lg border border-slate-200 bg-slate-100 object-contain hover:ring-2 hover:ring-orange-400"/></button>{page !== 'vehicles' && <span className="max-w-[180px] truncate text-xs text-slate-500">{String(v).split('/').pop()}</span>}</div> : v==null || v==='' ? '—' : String(v)}</td>})}<td className="px-5 py-4"><div className="flex gap-2">{cfg.canEdit!==false && <button onClick={()=>openEdit(row)} className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">Edit</button>}{cfg.canDelete && <button onClick={()=>remove(row)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50">Delete</button>}</div></td></tr>)}{rows.length===0&&<tr><td colSpan={cfg.fields.length+1} className="px-5 py-12 text-center text-slate-400">No records found.</td></tr>}</tbody></table></div>
)}


 {selectedBooking && page==='bookings' && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4" onClick={()=>setSelectedBooking(null)}>
    <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={e=>e.stopPropagation()}>
      <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white p-5"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-orange-600">Booking details</p><h3 className="mt-1 text-xl font-extrabold text-[#123b5d]">{selectedBooking.reference_no || `THARAKA-${selectedBooking.id}`}</h3><p className="mt-1 text-sm text-slate-500">Full customer and journey information</p></div><button onClick={()=>setSelectedBooking(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button></header>
      <div className="space-y-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"><div><p className="text-xs text-slate-500">Booking status</p><span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusClass(selectedBooking.status)}`}>{titleCase(selectedBooking.status || 'pending')}</span></div><div className="text-right"><p className="text-xs text-slate-500">Quoted amount</p><p className="mt-1 text-xl font-extrabold text-[#123b5d]">{selectedBooking.quoted_amount ? `${selectedBooking.currency || 'LKR'} ${Number(selectedBooking.quoted_amount).toLocaleString(selectedBooking.currency === 'USD' ? 'en-US' : 'en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Not quoted'}</p></div></div>
        <div><h4 className="mb-3 text-sm font-bold text-slate-800">Customer information</h4><div className="grid gap-3 sm:grid-cols-2">{[['Name',selectedBooking.contact?.name || selectedBooking.customer?.name],['Email',selectedBooking.contact?.email || selectedBooking.customer?.email],['Phone',selectedBooking.contact?.phone || selectedBooking.customer?.phone],['Country',selectedBooking.contact?.country || selectedBooking.customer?.country]].map(([label,value])=><div key={label} className="rounded-xl border border-slate-100 p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-normal text-slate-700">{value || '—'}</p></div>)}</div></div>
        <div>
          <h4 className="mb-3 text-sm font-bold text-slate-800">Journey details</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['Pickup', selectedBooking.pickup_location],
              ...(['tailor_made', 'custom_tour'].includes(selectedBooking.trip_type) ? [] : [['Drop-off', selectedBooking.dropoff_location]]),
              [['tailor_made', 'custom_tour'].includes(selectedBooking.trip_type) ? 'Start date' : 'Travel date', selectedBooking.start_date
                ? new Date(`${String(selectedBooking.start_date).slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB')
                : (selectedBooking.travel_at ? String(selectedBooking.travel_at).slice(0, 10) : '—')],
              ...(selectedBooking.end_date ? [['End date', new Date(`${String(selectedBooking.end_date).slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB')]] : []),
              ['Pickup time', selectedBooking.pickup_time
                ? String(selectedBooking.pickup_time).slice(0, 5)
                : (selectedBooking.travel_at ? String(selectedBooking.travel_at).slice(11, 16) : '—')],
              ['Distance', selectedBooking.route_distance_km ? `${selectedBooking.route_distance_km} km` : '—'],
              ['Estimated duration', selectedBooking.estimated_duration_minutes ? `${selectedBooking.estimated_duration_minutes} minutes` : '—'],
              ['Passengers', selectedBooking.passengers ?? selectedBooking.passenger_count],
              ['Flight number', selectedBooking.flight_number],
              ['Tour type', getBookingTourInfo(selectedBooking).tourType],
              ['Package name', getBookingTourInfo(selectedBooking).packageName || '—'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-100 p-3">
                <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-1 break-words text-sm font-normal text-slate-700">{value ?? '—'}</p>
              </div>
            ))}
          </div>

          {['tailor_made', 'custom_tour'].includes(selectedBooking.trip_type) && (
            <div className="mt-3 rounded-xl border border-slate-100 p-3">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-slate-400">Destination stops</p>
              {Array.isArray(selectedBooking.destination_stops) && selectedBooking.destination_stops.length > 0 ? (
                <ol className="space-y-2">
                  {selectedBooking.destination_stops.map((stop, index) => (
                    <li key={`${index}-${stop}`} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-700">{index + 1}</span>
                      <span className="break-words">{stop}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-slate-500">No destinations saved.</p>
              )}
            </div>
          )}
        </div>
        <div><h4 className="mb-3 text-sm font-bold text-slate-800">Vehicle & driver</h4><div className="grid gap-3 sm:grid-cols-2">{[['Vehicle',selectedBooking.vehicle?.name || selectedBooking.vehicleCategory?.name || selectedBooking.vehicle_category?.name],['Preferred driver',selectedBooking.preferred_driver?.name || selectedBooking.preferredDriver?.name],['Assigned driver',selectedBooking.driver?.name],['Booking created',date(selectedBooking.created_at)]].map(([label,value])=><div key={label} className="rounded-xl border border-slate-100 p-3"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-normal text-slate-700">{value || '—'}</p></div>)}</div></div>
        {selectedBooking.admin_description && <div><h4 className="mb-2 text-sm font-extrabold text-slate-800">Description sent to customer</h4><div className="rounded-xl border border-orange-100 bg-orange-50/50 p-4 text-sm leading-6 text-slate-700" dangerouslySetInnerHTML={{__html:selectedBooking.admin_description}} /></div>}
        {(() => {
  const customerDescription = String(selectedBooking.special_requirements || '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !/^(Airport:|Direction:|Tour duration:|Vehicle:|Adults:|Children:|Tour package:)/i.test(line))
    .join('\n');

  return customerDescription ? (
    <div>
      <h4 className="mb-2 text-sm font-extrabold text-slate-800">
        Customer Description
      </h4>
      <div className="rounded-xl border-2 border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-slate-700 whitespace-pre-wrap">
        {customerDescription}
      </div>
    </div>
  ) : null;
})()}
        {selectedBooking.admin_notes && <div><h4 className="mb-2 text-sm font-extrabold text-slate-800">Private admin notes</h4><div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 whitespace-pre-wrap">{selectedBooking.admin_notes}</div></div>}
      </div>
      <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-5"><button onClick={()=>setSelectedBooking(null)} className="rounded-xl border border-slate-200 px-5 py-3 text-base font-bold text-slate-600">Close</button><button onClick={()=>{const row=selectedBooking;setSelectedBooking(null);openEdit(row)}} className="rounded-xl bg-orange-500 px-6 py-3 text-base font-extrabold text-white hover:bg-orange-600">Edit booking</button>{cfg.canDelete && <button onClick={()=>{const row=selectedBooking;setSelectedBooking(null);remove(row)}} className="rounded-xl border border-rose-200 px-5 py-3 text-base font-bold text-rose-600 hover:bg-rose-50">Delete booking</button>}</footer>
    </section>
  </div>
 )}

 {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
 <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
  <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h3 className="text-lg font-bold text-slate-900">{editing?'Edit':'Add'} {cfg.title.replace(/s$/,'')}</h3></div><button onClick={()=>setModal(false)} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100">✕</button></div><form onSubmit={save} className="space-y-4 p-5"><div className="grid gap-4 sm:grid-cols-2">{(cfg.form||[]).map(([key,label,type,options])=><label key={key} className={`block text-[13px] font-semibold text-slate-700 ${type==='textarea'?'sm:col-span-2':''}`}>{label}{(type==='select'||type==='vehicle_category'||type==='vehicle_select'||type==='driver_select')?<><select required={['status','name','phone','pickup_name','dropoff_name','tour_package_id','category','vehicle_category_id','currency'].includes(key)} value={form[key]??''} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-orange-500"><option value="">{type==='vehicle_category'?(categoriesLoading?'Loading categories…':'Select vehicle category…'):type==='vehicle_select'?(getBookingVehicleCategory(editing).name ? `${getBookingVehicleCategory(editing).name} — Select vehicle` : 'Select vehicle…'):type==='driver_select'?'Select driver…':'Select…'}</option>{type==='vehicle_category'?vehicleCategories.map(category=><option key={category.id} value={category.id}>{category.name}{category.capacity?` · ${category.capacity} passengers`:''}{category.is_active===false?' (Inactive)':''}</option>):type==='vehicle_select'?bookingVehicles.filter((v,index,list)=>list.findIndex(item=>String(item.id)===String(v.id))===index).map(v=><option key={v.id} value={String(v.id)}>{v.vehicleCategory?.name || v.vehicle_category?.name || v.category?.name || v.vehicle_category_name || v.category_name || 'Category not assigned'}{v.registration_no?` · ${v.registration_no}`:''}{String(v.id)===String(form.vehicle_id)?' (Currently assigned)':''}</option>):type==='driver_select'?bookingDrivers.filter((d,index,list)=>list.findIndex(item=>String(item.id)===String(d.id))===index).map(d=><option key={d.id} value={String(d.id)}>{d.name}{d.phone?` · ${d.phone}`:''}{String(d.id)===String(form.driver_id)?' (Currently assigned)':''}</option>):(options.split('|').map(o=>[o,titleCase(o)])).map(([o,label])=><option key={o} value={o}>{label}</option>)}</select>{page==='bookings'&&key==='driver_id'&&<p className="mt-1 text-[11px] font-normal text-slate-500"></p>}{page==='bookings'&&bookingAvailabilityLoading&&(key==='vehicle_id'||key==='driver_id')&&<p className="mt-1 text-[11px] text-orange-600">Checking availability for booking dates…</p>}</>:type==='richtext'?<BookingDescriptionEditor value={form[key]||''} onChange={(html)=>setForm(f=>({...f,[key]:html}))}/>:type==='textarea'?<textarea value={form[key]??''} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-orange-500"/>:type==='file'?<div className="mt-1.5 space-y-3"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];const issue=file?validateImageFiles([file]):'';if(issue){setError(issue);e.target.value='';return;}setError('');if(file)setForm(f=>({...f,[key]:file}))}} className="block w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-700"/>{form[key] instanceof File?<img loading="lazy" decoding="async" src={URL.createObjectURL(form[key])} alt="Selected upload preview" className="h-36 w-full rounded-xl object-cover"/>:(editing?.image_url||editing?.cover_image||editing?.image||editing?.image_path||editing?.photo_url||editing?.photo)?<img loading="lazy" decoding="async" src={getImageUrl(editing.image_url||editing.cover_image||editing.image||editing.image_path||editing.photo_url||editing.photo, page)} alt="Current image" className="h-36 w-full rounded-xl object-cover"/>:<p className="text-xs font-normal text-slate-500">Choose JPG, PNG or WEBP (max 5 MB).</p>}</div>:<input required={['name','phone','pickup_name','dropoff_name'].includes(key)&&!editing} type={type||'text'} step={type==='number'?'any':undefined} value={form[key]??''} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-orange-500"/>}</label>)}</div>{error&&<div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}<div className="flex justify-end gap-3 border-t border-slate-100 pt-4"><button type="button" onClick={()=>setModal(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button disabled={saving} className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving?'Saving…':'Save changes'}</button></div></form></div></div>}
<AdminConfirmDialog open={Boolean(pendingDelete)} title={page === "customers" ? "Delete customer and bookings?" : "Delete this record?"} message={page === "customers" ? `This permanently deletes ${pendingDelete?.bookings_count || 0} associated booking(s), including their contact details, notes, status history and payments. This cannot be undone.` : `Delete this ${cfg.title.toLowerCase().replace(/s$/,"")} record? This cannot be undone.`} onCancel={() => setPendingDelete(null)} onConfirm={confirmRemove} busy={deleteBusy} />
{imagePreview && (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4" onClick={() => setImagePreview(null)}>
    <div className="relative max-h-[92vh] w-full max-w-4xl rounded-2xl bg-white p-3 shadow-2xl" onClick={event => event.stopPropagation()}>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h3 className="truncate text-sm font-bold text-slate-800">{imagePreview.name}</h3>
        <button type="button" onClick={() => setImagePreview(null)} className="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Close ✕</button>
      </div>
      <img loading="lazy" decoding="async" src={imagePreview.url} alt={imagePreview.name} className="mx-auto max-h-[78vh] w-full rounded-xl object-contain" />
      <a href={imagePreview.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-orange-600 hover:underline">Open image in new tab</a>
    </div>
  </div>
)}
 </section>

}



export default function AdminApp(){

 const [token,setToken]=useState(()=>localStorage.getItem('tharaka_admin_token')), [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('tharaka_admin_user')||'{}')}catch{return {}}}),[page,setPage]=useState('dashboard'),[mobile,setMobile]=useState(false)

 async function logout(){try{await api.post('/auth/logout')}catch { /* logout locally even if the API is unavailable */ }localStorage.removeItem('tharaka_admin_token');localStorage.removeItem('tharaka_admin_user');setToken(null)}

 useEffect(()=>{if(token)api.get('/auth/me').then(r=>{const u=payload(r);if(u){setUser(u);localStorage.setItem('tharaka_admin_user',JSON.stringify(u))}}).catch(e=>{if(e.response?.status===401||e.response?.status===403)logout()})},[])

 if(!token)return <Login onLogin={u=>{setUser(u);setToken(localStorage.getItem('tharaka_admin_token'))}}/>

 const active=nav.find(n=>n[1]===page)||nav[0], displayName=user?.name||user?.email||'Admin User'

 return <div className="min-h-screen bg-[#f5f7fb] text-slate-800"><aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#082d49] text-white transition-transform lg:translate-x-0 ${mobile?'translate-x-0':'-translate-x-full'}`}><div className="flex h-20 items-center justify-between border-b border-white/10 px-6"><img src="/tharaka-travels-logo.webp" alt="THARAKA TRAVELS" className="h-auto w-[155px] object-contain" /><button onClick={()=>setMobile(false)} className="lg:hidden"><X/></button></div><nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">{nav.map(([label,key,Icon])=><button key={key} onClick={()=>{setPage(key);setMobile(false)}} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${page===key?'bg-orange-500 text-white shadow-lg shadow-orange-950/20':'text-slate-200 hover:bg-white/10 hover:text-white'}`}><Icon size={18}/>{label}</button>)}</nav></aside>{mobile&&<button aria-label="Close menu" onClick={()=>setMobile(false)} className="fixed inset-0 z-30 bg-black/30 lg:hidden"/>}<main className="min-h-screen lg:pl-64"><header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7"><div className="flex min-w-0 items-center gap-3"><button onClick={()=>setMobile(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"><Menu size={20}/></button>
 <img src="/tharaka-travels-logo.webp" alt="THARAKA TRAVELS" className="h-auto w-[112px] object-contain sm:hidden" /></div><div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-bold">{displayName}</p><p className="text-xs text-slate-500">{user?.role?.name||user?.role||'Administrator'}</p></div><button onClick={logout} title="Log out" className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"><LogOut size={16}/><span className="hidden sm:inline">Logout</span></button></div></header><div className="mx-auto max-w-[1800px] p-4 sm:p-7"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-[.2em] text-orange-600">THARAKA TRAVELS / Admin</div><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{active[0]}</h1><p className="mt-1 text-sm text-slate-500">{page==='dashboard'?'Here’s what’s happening with your travel business.':`Manage your ${active[0].toLowerCase()} and keep operations running smoothly.`}</p></div><div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600"><CalendarDays size={15} className="mr-2 inline text-orange-500"/>{new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</div></div>{page==='dashboard'?<Dashboard setPage={setPage}/>:page==='tour_categories'?<TourCategoriesManager/>:page==='tour_packages'?<TourPackagesManager/>:page==='gallery'?<GalleryManager/>:<ResourcePage page={page}/>}<footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400"><span>© {new Date().getFullYear()} THARAKA TRAVELS. All rights reserved.</span><span>Admin Portal · React + Tailwind CSS + Laravel API</span></footer></div></main></div>

}
