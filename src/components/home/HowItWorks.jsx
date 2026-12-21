
import {
  Search,
  CarFront,
  ClipboardCheck,
  Palmtree,
} from 'lucide-react'

const steps = [
  {
    icon: Search,
    title: 'Search & Select',
    text: 'Enter your trip details',
  },
  {
    icon: CarFront,
    title: 'Choose Vehicle',
    text: 'Compare options & prices',
  },
  {
    icon: ClipboardCheck,
    title: 'Book & Confirm',
    text: 'Fill in your details',
  },
  {
    icon: Palmtree,
    title: 'Enjoy Your Trip',
    text: 'Travel with confidence',
  },
]

export default function HowItWorks() {
  return (
    <section className="w-full bg-orange-50 py-12 sm:py-14 lg:py-16">

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">

       {/* Section Heading - Same as Tour Categories */}
<div className="mb-9 max-w-2xl sm:mb-11">

  <div className="mb-3 flex items-center gap-3">
    <span className="h-[2px] w-8 bg-eme-orange" />

    <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-eme-navy">
      How It Works
    </p>
  </div>

  <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-eme-navy sm:text-4xl lg:text-[46px]">
    Easy  {' '} 
    <span className="text-eme-orange">
     Steps {' '}
    </span>
     Smooth Travel 
  </h2>

  <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
    Enjoy a hassle-free journey with THARAKA TRAVELS in just four easy steps.
  </p>

</div>

        {/* Steps */}
        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">

          {steps.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="relative flex items-center gap-3"
            >

              {/* Icon Circle */}
              <div className="group grid h-11 w-11 shrink-0 place-items-center rounded-full bg-eme-orange text-white shadow-md shadow-orange-500/20 transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-orange-500/30">
                <Icon size={18} strokeWidth={2} />
              </div>

              {/* Step Content */}
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-eme-navy sm:text-base">
                  {title}
                </h3>

                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {text}
                </p>
              </div>

              {/* Arrow Separator */}
              {i !== steps.length - 1 && (
                <span className="absolute -right-3 hidden text-xl font-bold text-slate-300 lg:block">
                  ›
                </span>
              )}

            </div>
          ))}

        </div>

      </div>
    </section>
  )
}
