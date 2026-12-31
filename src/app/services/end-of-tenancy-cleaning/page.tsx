'use client';

import Image from 'next/image';
import Footer from '@/components/Footer';

export default function EndOfTenancyPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/neatedge-curated/end-of-tenancy.webp"
            alt="End-of-tenancy cleaning"
            fill
            className="object-cover"
            priority
            quality={85}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/85 via-brand-navy/70 to-brand-navy/40"></div>
        </div>

        <div className="relative z-10 w-full px-md sm:px-lg md:px-xl">
          <div className="max-w-4xl mx-auto text-white">
            <h1 className="font-cinzel font-bold mb-lg sm:mb-xl leading-tight text-white" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}>End-of-Tenancy Cleaning, Delivered Properly</h1>
            <p className="font-manrope text-base sm:text-lg md:text-xl mb-md sm:mb-lg max-w-3xl text-grey-light leading-relaxed">A detailed move-out clean for tenants, landlords and letting agents in West Drayton, Uxbridge and Hayes.</p>
            <div className="flex flex-col xs:flex-row gap-md sm:gap-lg">
              <a href="/contact?enquiry=end-of-tenancy-quote" className="inline-block bg-brand-gold text-brand-navy font-semibold px-6 py-3 rounded hover:bg-yellow-400 transition-colors">Book Your Clean</a>
              <a href="tel:07414451722" className="inline-block border-2 border-brand-gold text-brand-gold font-semibold px-6 py-3 rounded hover:bg-brand-gold hover:text-brand-navy transition-colors">Call Us</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-around gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">£5M</p>
            <p className="text-gray-700">Public Liability Insurance</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">West London</p>
            <p className="text-gray-700">Local Service</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-[#001F3F]">Founder-Led</p>
            <p className="text-gray-700">Direct Accountability</p>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-[#001F3F] mb-8">Why End of Tenancy Cleaning Matters</h2>
          <p className="text-gray-700 mb-6">Moving out? Your landlord expects the property to be returned in the same condition as when you moved in. A professional end of tenancy clean isn't optional — and it can help you avoid cleaning deductions from your deposit.</p>
          <p className="text-gray-700 mb-6">Landlords and letting agents have strict standards. A basic clean won't cut it. We clean to a detailed checklist. No cleaner can promise the outcome of an inspection.</p>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-[#001F3F] mb-12">Our End of Tenancy Cleaning Process</h2>
          <div className="space-y-6">
            {[
              { num: 1, title: "Pre-Inspection", text: "We inspect the property and agree on the scope with you. No surprises." },
              { num: 2, title: "Deep Clean", text: "Professional deep clean of every room, including skirting boards, light fittings, inside appliances." },
              { num: 3, title: "Detailed Check", text: "We check the work and can share photos of it." },
              { num: 4, title: "Final Handover", text: "We confirm the clean is finished and arrange any keys." },
            ].map((step) => (
              <div key={step.num} className="flex gap-4">
                <div className="w-10 h-10 bg-[#D4A574] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">{step.num}</div>
                <div>
                  <h3 className="font-bold text-[#001F3F] mb-1">{step.title}</h3>
                  <p className="text-gray-700">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-[#001F3F] mb-12">What's Included in Our Clean</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Kitchen", desc: "Inside oven, hob, fridge, cupboards, drawers, floors, walls, skirting boards." },
              { title: "Bathroom", desc: "Shower/tub, toilet, sink, tiles, mirrors, floors, skirting boards, extractor fans." },
              { title: "Bedrooms", desc: "Carpets vacuumed, walls wiped, skirting boards, light fittings, wardrobes cleaned." },
              { title: "Living Areas", desc: "All surfaces cleaned, carpets vacuumed, windows, doors, light switches, radiators." },
              { title: "Hallways", desc: "Carpets vacuumed, walls wiped, skirting boards, doors, light fittings polished." },
            ].map((item) => (
              <div key={item.title} className="bg-white p-6 rounded border border-gray-200 hover:shadow-lg">
                <h3 className="font-bold text-[#001F3F] mb-2 text-lg">{item.title}</h3>
                <p className="text-gray-700 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-[#001F3F] mb-12">Common Questions</h2>
          <div className="space-y-6">
            {[
              { q: "How much does it cost?", a: "Pricing depends on property size and condition. Send us your postcode, property size and a few photos for a quote." },
              { q: "How long does it take?", a: "It depends on size and condition. We give you an estimate with your quote." },
              { q: "What if the landlord isn't satisfied?", a: "Tell us as soon as possible and send photos, and we will discuss how to put it right." },
              { q: "Can you do it last-minute?", a: "Call us with your date and we will tell you what we have available." },
              { q: "Do you clean carpets?", a: "Tell us if you want carpets cleaned, and we will confirm it in your quote." },
            ].map((item, idx) => (
              <div key={idx} className="border-l-4 border-[#D4A574] pl-6">
                <h3 className="font-bold text-[#001F3F] mb-2">{item.q}</h3>
                <p className="text-gray-700">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-[#001F3F] mb-4">Ready to Book Your Move-Out Clean?</h2>
          <p className="text-lg text-gray-700 mb-8">Let us handle the clean. You focus on your move. Leave the property ready for checkout.</p>
          <a href="/contact?enquiry=end-of-tenancy-quote" className="inline-block bg-[#D4A574] text-[#001F3F] font-semibold px-8 py-3 rounded hover:bg-yellow-600">Get a Free Quote Today</a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
