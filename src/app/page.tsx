import Image from 'next/image';
import Link from 'next/link';
import HeroQuoteForm from '@/components/HeroQuoteForm';
import DeepCleanPrices from '@/components/DeepCleanPrices';
import Footer from '@/components/Footer';

const IMG = '/images/neatedge-curated';

const HOMES = [
  { href: '/services/deep-cleaning', name: 'Deep cleaning', text: 'Kitchens, bathrooms and the places a weekly clean misses.', img: `${IMG}/deep-cleaning.webp` },
  { href: '/services/end-of-tenancy-cleaning', name: 'End-of-tenancy cleaning', text: 'Move-out and move-in cleans, timed to your dates.', img: `${IMG}/end-of-tenancy.webp` },
  { href: '/residential', name: 'Home cleaning', text: 'Regular domestic cleaning for houses and flats.', img: `${IMG}/residential.webp` },
  { href: '/services/carpet-cleaning', name: 'Carpet cleaning', text: 'Send photos of the carpet and we will quote.', img: `${IMG}/detail-finishing.webp` },
];

const PROMISES = [
  { title: 'Free redo', text: 'If you are not happy with a clean, we come back and redo it at no charge.' },
  { title: 'Free site visits', text: 'We can look at the job before we price it.' },
  { title: 'Urgent jobs', text: 'Need it done soon? Call and ask.' },
  { title: 'Insured', text: 'Public liability cover up to £5 million.' },
];

const STEPS = [
  { title: 'Tell us the job', text: 'Use the form, call us or send photos.' },
  { title: 'Get your quote', text: 'We reply within 24 hours.' },
  { title: 'Pick a date', text: 'You confirm the price and the day.' },
  { title: 'We clean', text: 'If something is not right, we redo it free.' },
];

const h2 = 'font-cinzel !text-3xl sm:!text-4xl font-bold leading-tight';

export default function Home() {
  return (
    <>
      <section className="relative bg-brand-navy text-white">
        <Image src={`${IMG}/hero.webp`} alt="A clean white kitchen in a West London flat" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/80 to-brand-navy/40 lg:bg-gradient-to-r" />
        <div className="relative mx-auto grid max-w-container gap-8 px-4 py-10 sm:px-6 lg:min-h-[680px] lg:grid-cols-[1fr_420px] lg:items-center lg:py-12">
          <div>
            <h1 className="font-cinzel !text-4xl font-bold leading-tight text-white sm:!text-5xl lg:!text-6xl">
              Cleaning in West Drayton, Uxbridge and Hayes
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white">
              Homes, offices and end-of-tenancy cleans from a local, founder-led company.
            </p>
            <p className="mt-4 text-white">
              <strong>5.0 stars</strong> from 17 Google reviews
            </p>
          </div>
          <HeroQuoteForm />
        </div>
      </section>

      <section className="bg-brand-light/20 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-container">
          <h2 className={`${h2} text-brand-navy`}>Cleaning for your home</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOMES.map((s) => (
              <Link key={s.href} href={s.href} className="group block overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-lg">
                <div className="relative aspect-[4/3]">
                  <Image src={s.img} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-cinzel !text-lg font-bold text-brand-navy group-hover:underline">{s.name}</h3>
                  <p className="mt-1 text-sm">{s.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DeepCleanPrices />

      <section className="bg-brand-main px-4 py-14 text-white sm:px-6">
        <div className="mx-auto grid max-w-container items-center gap-8 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image src={`${IMG}/commercial.webp`} alt="A tidy office with wood-panelled walls and desks" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div>
            <h2 className={h2}>For businesses and landlords</h2>
            <p className="mt-4">
              Regular office cleaning, commercial spaces and turnaround cleans for letting agents, landlords and property managers.
            </p>
            <ul className="mt-6 space-y-3 text-lg font-semibold">
              <li><Link href="/services/office-cleaning" className="!text-white underline underline-offset-4">Office cleaning</Link></li>
              <li><Link href="/commercial" className="!text-white underline underline-offset-4">Commercial cleaning</Link></li>
              <li><Link href="/property-professionals" className="!text-white underline underline-offset-4">Property professionals</Link></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-container">
          <h2 className={`${h2} text-brand-navy`}>What you can count on</h2>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map((p) => (
              <div key={p.title} className="border-t-4 border-brand-gold pt-4">
                <dt className="font-cinzel text-xl font-bold text-brand-navy">{p.title}</dt>
                <dd className="mt-2">{p.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8">
            <a className="font-semibold underline" href="https://www.google.com/search?q=Neatedge+Cleaning+Ltd+reviews" target="_blank" rel="noopener noreferrer">
              Read our 17 reviews on Google
            </a>{' '}
            (rated 5.0, December 2026)
          </p>
        </div>
      </section>

      <section className="bg-grey-light px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-container">
          <h2 className={`${h2} text-brand-navy`}>How booking works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="font-cinzel text-4xl font-bold leading-none text-brand-navy">{i + 1}</span>
                <div>
                  <h3 className="font-cinzel !text-lg font-bold text-brand-navy">{s.title}</h3>
                  <p className="mt-1">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-brand-light/40 px-4 py-12 text-center sm:px-6">
        <h2 className={`${h2} text-brand-navy`}>Want a price for your clean?</h2>
        <p className="mt-2 text-brand-navy">
          We cover West Drayton, Uxbridge, Hayes, Hillingdon and Heathrow.{' '}
          <Link href="/areas" className="underline">See areas</Link>
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/contact?enquiry=estimate" className="rounded bg-brand-navy px-6 py-4 font-semibold !text-white">Get a free quote</Link>
          <a href="tel:07414451722" className="rounded border-2 border-brand-navy px-6 py-4 font-semibold">Call 07414 451722</a>
        </div>
      </section>

      <Footer />
    </>
  );
}
