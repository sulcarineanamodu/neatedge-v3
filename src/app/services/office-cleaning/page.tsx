import Image from 'next/image';
import Footer from '@/components/Footer';

const included = [
  { title: 'Desks & Shared Workspaces', desc: 'Desks, meeting tables and shared surfaces wiped down. Personal items and paperwork left as you leave them.' },
  { title: 'Washrooms', desc: 'Toilets, sinks and fittings cleaned and sanitised. Hand towels and soap restocked where we agree to supply them.' },
  { title: 'Kitchens & Breakout Areas', desc: 'Worktops, sinks and appliance fronts cleaned, and staff kitchen floors kept hygienic.' },
  { title: 'Floors', desc: 'Hard floors mopped and carpets vacuumed. Deeper carpet care can be added depending on flooring type.' },
  { title: 'Bins', desc: 'Bins emptied and liners replaced, following your building’s waste arrangements.' },
  { title: 'Reception & Common Areas', desc: 'Reception, waiting areas, hallways and interior glass kept presentable for staff and visitors.' },
];

const frequencies = [
  { title: 'Daily', desc: 'Weekday cleans for busy offices with shared facilities.' },
  { title: 'Several visits a week', desc: 'Two or three visits for offices with steady use.' },
  { title: 'Weekly', desc: 'A regular clean for smaller or lighter-use offices.' },
  { title: 'Fortnightly or monthly', desc: 'For low-traffic spaces that still need regular upkeep.' },
];

const steps = [
  { title: 'Share your details', desc: 'Tell us your office postcode, how often you’d like cleaning and when we can access the premises.' },
  { title: 'We confirm the details', desc: 'We check your postcode is in our area, then confirm the premises, frequency, access arrangements and cleaning scope with you.' },
  { title: 'Site survey if useful', desc: 'For larger offices, unusual layouts or specific access arrangements, we may suggest a site survey before confirming your quote.' },
  { title: 'Your quote', desc: 'We send a quote for a regular schedule built around your premises, team and working hours.' },
];

const quoteFactors = [
  { title: 'Premises size and layout', desc: 'Floor area, number of rooms and how the space is used.' },
  { title: 'Frequency', desc: 'How often you need cleaning and how long each visit takes.' },
  { title: 'Shared facilities', desc: 'Number of washrooms, kitchens and breakout areas.' },
  { title: 'Access and timing', desc: 'Your cleaning window, key-holding or alarm arrangements, and any building rules.' },
];

const faqs = [
  { q: 'Do you cover my office?', a: 'We clean offices in Hayes, West Drayton, Uxbridge and the business areas around Heathrow. Send your postcode with your enquiry and we’ll confirm whether we cover your premises.' },
  { q: 'Can you clean outside working hours?', a: 'Yes. Many offices prefer an early-morning or evening clean, and weekend cleans are also available. We confirm access and your preferred times during quoting.' },
  { q: 'Can you clean while we’re working?', a: 'Yes. Some offices prefer cleaning during the day. We work discreetly around your team.' },
  { q: 'How often should our office be cleaned?', a: 'It depends on how many people use the space and your shared facilities. Busy offices usually suit daily or several visits a week. Smaller offices often suit weekly. If you’re not sure, choose “Not sure yet” and we’ll talk it through.' },
  { q: 'Do you supply cleaning products?', a: 'Yes. We provide cleaning supplies, or can use yours if you prefer. We agree this as part of your quote.' },
  { q: 'What about sensitive areas?', a: 'We respect confidentiality. Server rooms, executive offices and other sensitive areas are handled as agreed with you.' },
];

export default function OfficeCleaningPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="relative w-full min-h-[80vh] flex items-center justify-center overflow-hidden py-20">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/neatedge-curated/commercial.webp"
            alt="Recurring office cleaning"
            fill
            className="object-cover"
            priority
            quality={85}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/85 via-brand-navy/70 to-brand-navy/40"></div>
        </div>

        <div className="relative z-10 w-full px-md sm:px-lg md:px-xl">
          <div className="max-w-4xl mx-auto text-white">
            <h1 className="font-cinzel font-bold mb-lg sm:mb-xl leading-tight text-white" style={{ fontSize: 'clamp(2rem, 5vw, 3.75rem)' }}>
              Recurring Office Cleaning in Heathrow, Hayes, West Drayton &amp; Uxbridge
            </h1>
            <p className="font-manrope text-base sm:text-lg md:text-xl mb-md sm:mb-lg max-w-3xl text-grey-light leading-relaxed">
              Keep your office clean with a regular schedule built around your premises, team and working hours. Neatedge Cleaning serves offices in Hayes, West Drayton, Uxbridge and around Heathrow. Share your postcode, preferred frequency and cleaning window, and we’ll confirm availability and discuss your quote.
            </p>
            <div className="flex flex-col xs:flex-row gap-md sm:gap-lg">
              <a href="/contact?enquiry=office-cleaning-quote" className="inline-block text-center bg-brand-gold text-brand-navy font-semibold px-6 py-3 rounded hover:bg-yellow-400 transition-colors">Request an Office Cleaning Quote</a>
              <a href="/contact?enquiry=office-cleaning-survey" className="inline-block text-center border-2 border-brand-gold text-brand-gold font-semibold px-6 py-3 rounded hover:bg-brand-gold hover:text-brand-navy transition-colors">Book a Free Site Survey</a>
            </div>
            <p className="mt-md text-sm text-grey-light">
              Prefer to talk? Call <a href="tel:07414451722" className="underline font-semibold text-white">07414 451722</a>
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-around gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">Insured</p>
            <p className="text-gray-700">Public Liability Cover</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">Early, late or weekend</p>
            <p className="text-gray-700">Cleaning windows</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">Discreet</p>
            <p className="text-gray-700">Professional Service</p>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-4">What’s Included in a Regular Office Clean</h2>
          <p className="text-gray-700 mb-10 max-w-3xl">Every office is different, so we agree the exact scope with you when we quote. A regular clean typically covers:</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {included.map((item) => (
              <div key={item.title} className="bg-white p-6 rounded border border-gray-200">
                <h3 className="font-bold text-[#001F3F] mb-2 text-lg">{item.title}</h3>
                <p className="text-gray-700 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-700 mt-8 max-w-3xl">Extras such as interior windows and glass partitions, carpet cleaning or periodic deep cleans can be added and are agreed during quoting.</p>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-4">Cleaning Frequencies and Windows</h2>
          <p className="text-gray-700 mb-10 max-w-3xl">Choose a schedule that suits how your office is used. We can clean early in the morning before staff arrive, in the evening after you close, at weekends or during working hours. We confirm access and your preferred times during quoting.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {frequencies.map((f) => (
              <div key={f.title} className="bg-brand-navy text-white p-6 rounded">
                <h3 className="font-bold text-brand-gold mb-2 text-xl">{f.title}</h3>
                <p className="text-grey-light text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-4">Office Cleaning Across Heathrow, Hayes, West Drayton and Uxbridge</h2>
          <p className="text-gray-700 mb-4">We clean offices in <strong>Hayes</strong>, <strong>West Drayton</strong> and <strong>Uxbridge</strong>, and in the business areas around <strong>Heathrow</strong>. Whether you’re in a business park, a high-street office or a small suite, the same team approach and regular schedule applies.</p>
          <p className="text-gray-700">Coverage is confirmed by postcode. Include your office postcode when you enquire and we’ll let you know whether we cover your premises. For broader commercial premises or multi-site cleaning, see our <a href="/commercial" className="text-[#001F3F] font-semibold underline">commercial cleaning</a> page, or view all our <a href="/areas" className="text-[#001F3F] font-semibold underline">service areas</a>.</p>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-10">What Happens After You Request a Quote</h2>
          <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-white p-6 rounded border border-gray-200">
                <div className="w-10 h-10 bg-brand-navy text-white rounded-full flex items-center justify-center font-bold mb-3" aria-hidden="true">{i + 1}</div>
                <h3 className="font-bold text-[#001F3F] mb-2">{s.title}</h3>
                <p className="text-gray-700 text-sm">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-4">What Affects Your Quote</h2>
          <p className="text-gray-700 mb-8">Every office quote is based on your premises and schedule. The main factors are:</p>
          <div className="grid sm:grid-cols-2 gap-6">
            {quoteFactors.map((f) => (
              <div key={f.title} className="border-l-4 border-[#D4A574] pl-5">
                <h3 className="font-bold text-[#001F3F] mb-1">{f.title}</h3>
                <p className="text-gray-700 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-10">Why Choose Neatedge for Office Cleaning</h2>
          <div className="space-y-6">
            {[
              { title: 'Minimal Disruption', text: 'We work around your schedule, so your team stays focused.' },
              { title: 'Professional Standards', text: 'Consistent quality on every visit. All staff trained and background-checked.' },
              { title: 'Flexible Contracts', text: 'Adjust frequency and scope as your office needs change.' },
              { title: 'Insured', text: 'Public liability insurance covers accidental damage.' },
              { title: 'Eco-Friendly', text: 'Professional cleaning products that are safe for staff and the environment.' },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="w-12 h-12 bg-[#D4A574] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0" aria-hidden="true">✓</div>
                <div>
                  <h3 className="font-bold text-[#001F3F] mb-1">{item.title}</h3>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#001F3F] mb-10">Office Cleaning Questions</h2>
          <div className="space-y-6">
            {faqs.map((item) => (
              <div key={item.q} className="border-l-4 border-[#D4A574] pl-6">
                <h3 className="font-bold text-[#001F3F] mb-2">{item.q}</h3>
                <p className="text-gray-700">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-navy text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 font-cinzel">Get a Quote for Regular Office Cleaning</h2>
          <p className="text-lg mb-8 text-grey-light">Share your postcode, preferred frequency and cleaning window. We’ll confirm availability and discuss your quote.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact?enquiry=office-cleaning-quote" className="inline-block bg-brand-gold text-brand-navy font-semibold px-8 py-3 rounded hover:bg-yellow-400 transition-colors">Request an Office Cleaning Quote</a>
            <a href="/contact?enquiry=office-cleaning-survey" className="inline-block border-2 border-brand-gold text-brand-gold font-semibold px-8 py-3 rounded hover:bg-brand-gold hover:text-brand-navy transition-colors">Book a Free Site Survey</a>
          </div>
          <p className="mt-6 text-grey-light">Or call <a href="tel:07414451722" className="underline font-semibold text-white">07414 451722</a></p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
