export default function PageBanner({ eyebrow, title, description, image, position = 'center', children }) {
  return (
    <section className="relative isolate overflow-hidden bg-eme-navy px-5 py-16 text-white sm:py-20 lg:py-24">
      <div
        className="absolute inset-0 -z-10 bg-cover"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(7,31,49,.90) 0%, rgba(7,31,49,.67) 52%, rgba(7,31,49,.32) 100%), url(${image})`,
          backgroundPosition: position,
        }}
      />
      <div className="mx-auto max-w-7xl">
        {children}
        <p className="text-xs font-extrabold uppercase tracking-[.28em] text-orange-300">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">{description}</p>}
        <div className="mt-7 h-1 w-16 rounded-full bg-eme-orange" />
      </div>
    </section>
  )
}
