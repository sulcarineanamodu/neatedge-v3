import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata('/privacy');

const LAST_UPDATED = '14 December 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-bold text-[#001F3F] mb-3">{title}</h2>
      <div className="space-y-3 text-gray-700 leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="bg-brand-navy text-white py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-cinzel font-bold text-3xl sm:text-4xl mb-3">Privacy Policy</h1>
          <p className="text-grey-light">How Neatedge Cleaning Ltd uses the personal information you give us. Last updated {LAST_UPDATED}.</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <Section title="Who we are">
          <p>
            Neatedge Cleaning Ltd (&ldquo;Neatedge&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a cleaning company registered in England and Wales,
            company number 16055197, with its registered office at Suite Ra01, 195-197 Wood Street, London E17 3NU. We are
            registered with the Information Commissioner&rsquo;s Office (ICO), registration number ZC175649.
          </p>
          <p>
            We are the controller of the personal information described here. You can contact us about privacy at{' '}
            <a href="mailto:info@neatedgecleaning.com" className="underline text-[#001F3F]">info@neatedgecleaning.com</a> or on{' '}
            <a href="tel:07414451722" className="underline text-[#001F3F]">07414 451722</a>.
          </p>
        </Section>

        <Section title="What we collect">
          <p>When you send an enquiry through our website forms or chat assistant, we collect what you give us. This can include:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>your name, email address and, if you give it, your phone number;</li>
            <li>your company name, if you are enquiring for a business;</li>
            <li>the postcode of the property or premises to be cleaned;</li>
            <li>details about the job, such as the type of cleaning, property type, size, how often you need cleaning, preferred times, access arrangements and anything else you tell us.</li>
          </ul>
          <p>
            When you submit a form we also record the page you sent it from, the time, and your IP address. We use these to
            prevent spam and misuse.
          </p>
          <p>
            If you contact us by phone, email or WhatsApp, we keep the details of that conversation so we can respond and
            provide our services.
          </p>
        </Section>

        <Section title="How we use it">
          <ul className="list-disc ml-6 space-y-1">
            <li>to reply to your enquiry, check we cover your area, and prepare and send a quote;</li>
            <li>to arrange a site survey if you ask for one;</li>
            <li>to provide, schedule and manage our cleaning services if you become a customer;</li>
            <li>to send you an email confirming we received your enquiry;</li>
            <li>to keep our website and enquiry forms secure and protect them from spam.</li>
          </ul>
          <p>We do not sell your information, and we do not use it for marketing unless you have asked us to.</p>
        </Section>

        <Section title="Our legal reasons for using it">
          <p>
            We use your information to take the steps you ask for before entering into a contract with you (such as preparing a
            quote), and to perform that contract if you become a customer. For business customers, and for keeping our website
            secure, we rely on our legitimate interests in responding to enquiries, running our business and preventing misuse.
            Where the law requires us to keep records, we do so to meet those legal obligations.
          </p>
        </Section>

        <Section title="Who we share it with">
          <p>We only share your information with service providers who help us run our website and enquiries, on our instructions:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Supabase</strong> stores enquiry records in a database hosted in London, UK.</li>
            <li><strong>Resend</strong> sends the enquiry confirmation and notification emails.</li>
            <li><strong>Vercel</strong> hosts our website and provides cookie-free visitor statistics.</li>
          </ul>
          <p>
            Some of these providers are based in, or may process information in, the United States. Where information leaves the
            UK, we rely on the safeguards UK data protection law allows, such as the UK International Data Transfer Addendum or
            the UK-US data bridge.
          </p>
          <p>We may also share information if the law requires it, or with professional advisers such as our accountant.</p>
        </Section>

        <Section title="Cookies and website statistics">
          <p>
            Our website does not use advertising or tracking cookies. We use Vercel Web Analytics to count visits and completed
            enquiries. It does not use cookies and does not identify individual visitors. We do not send your name, email, phone
            number, postcode or message to our analytics.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            We keep enquiry details for as long as we need them to respond to you and follow up on your quote. If you become a
            customer, we keep your details for as long as you use our services and afterwards for as long as we need them for our
            business, tax and legal records. When we no longer need your information, we delete it.
          </p>
        </Section>

        <Section title="Your rights">
          <p>You have the right to:</p>
          <ul className="list-disc ml-6 space-y-1">
            <li>ask for a copy of the personal information we hold about you;</li>
            <li>ask us to correct information that is wrong or incomplete;</li>
            <li>ask us to delete your information;</li>
            <li>ask us to restrict how we use it, or object to how we use it;</li>
            <li>ask us to transfer information you gave us to another organisation.</li>
          </ul>
          <p>
            Some rights only apply in certain situations. To use any of them, email{' '}
            <a href="mailto:info@neatedgecleaning.com" className="underline text-[#001F3F]">info@neatedgecleaning.com</a>. We will
            respond within one month.
          </p>
        </Section>

        <Section title="How to complain">
          <p>
            If you are unhappy with how we have handled your personal information, please complain to us first by emailing{' '}
            <a href="mailto:info@neatedgecleaning.com" className="underline text-[#001F3F]">info@neatedgecleaning.com</a> with
            &ldquo;Data protection complaint&rdquo; in the subject line. We will acknowledge your complaint and tell you the outcome.
          </p>
          <p>
            You can also complain to the Information Commissioner&rsquo;s Office (ICO), the UK data protection regulator, at{' '}
            <a href="https://ico.org.uk/make-a-complaint/" className="underline text-[#001F3F]" target="_blank" rel="noopener noreferrer">
              ico.org.uk/make-a-complaint
            </a>{' '}
            or on 0303 123 1113.
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
        </Section>
      </div>

      <Footer />
    </main>
  );
}
