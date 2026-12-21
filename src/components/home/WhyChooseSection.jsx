import {
  ShieldCheck,
  CarFront,
  BadgeDollarSign,
  Headset,
} from 'lucide-react'

import { motion } from 'framer-motion'
import whyChooseBg from '../../assets/why-choose-bg.webp'

const benefits = [
  {
    icon: ShieldCheck,
    title: 'Trusted Local Drivers',
    text: 'Experienced, professional and friendly drivers.',
  },
  {
    icon: CarFront,
    title: 'Reliable Vehicles',
    text: 'Clean, comfortable and well-maintained.',
  },
  {
    icon: BadgeDollarSign,
    title: 'Transparent Pricing',
    text: 'No hidden charges. Clear quotes from the start.',
  },
  {
    icon: Headset,
    title: '24/7 Support',
    text: 'We are always here to assist you.',
  },
]

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 55,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

export default function WhyChooseSection() {
  return (
    <section
      id="why-us"
      className="relative isolate my-8 overflow-hidden bg-eme-navy"
    >
      {/* Background */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage: `url('${whyChooseBg}')`,
        }}
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061c2d]/95 via-[#09263c]/85 to-[#102b40]/65" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061b2b]/45 via-transparent to-[#061b2b]/10" />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8 xl:grid-cols-[0.95fr_1.05fr] xl:gap-14">
          {/* LEFT CONTENT */}
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-[3px] w-12 rounded-full bg-eme-orange" />
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-eme-orange sm:text-base">
                Why Choose THARAKA TRAVELS
              </p>
            </div>

            <h2 className="max-w-[650px] text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[42px] xl:text-[54px]">
              Your Trusted Transport Partner in{' '}
              <span className="relative inline-block whitespace-nowrap text-eme-orange">
                Sri Lanka
                <span className="absolute -bottom-2 left-0 h-[5px] w-full -rotate-2 rounded-full bg-eme-orange" />
              </span>
            </h2>

            <p className="mt-8 max-w-[620px] text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              Reliable, comfortable and personalized transport solutions
              for a hassle-free journey across Sri Lanka.
            </p>
          </div>

          {/* RIGHT FEATURE CARDS */}
          <motion.div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:gap-5"
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: false,
              amount: 0.2,
            }}
            transition={{
              staggerChildren: 0.18,
            }}
          >
            {benefits.map(({ icon: Icon, title, text }) => (
              <motion.div
                key={title}
                variants={cardVariants}
                className="group flex min-h-[140px] items-start gap-3 rounded-[22px] border border-white/20 bg-white/[0.10] p-4 shadow-xl shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-eme-orange/60 hover:bg-white/[0.16] xl:min-h-[165px] xl:gap-5 xl:rounded-[26px] xl:p-6"
              >
                {/* Icon */}
                <div className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[18px] border border-white/30 bg-white/[0.16] text-eme-orange shadow-inner transition-all duration-300 group-hover:border-eme-orange/50 group-hover:bg-eme-orange group-hover:text-white xl:h-[66px] xl:w-[66px] xl:rounded-[22px]">
                  <Icon size={25} strokeWidth={2} className="xl:hidden" />
                  <Icon size={30} strokeWidth={2} className="hidden xl:block" />
                </div>

                {/* Content */}
                <div className="min-w-0 pt-1">
                  <h3 className="text-[15px] font-extrabold leading-snug text-white xl:text-lg">
                    {title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.5] text-white/75 xl:text-base xl:leading-[1.55]">
                    {text}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
