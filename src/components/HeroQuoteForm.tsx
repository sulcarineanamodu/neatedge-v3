'use client';

import { useState } from 'react';
import { validateContactEnquiry, type ContactEnquiryValue } from '@/lib/contact-enquiry';
import { trackLeadSubmitted } from '@/lib/lead-analytics';

const SERVICES: { value: ContactEnquiryValue; label: string }[] = [
  { value: 'residential-estimate', label: 'Home cleaning' },
  { value: 'deep-cleaning-quote', label: 'Deep clean' },
  { value: 'end-of-tenancy-quote', label: 'End-of-tenancy clean' },
  { value: 'commercial-quote', label: 'Office or commercial cleaning' },
  { value: 'estimate', label: 'Carpets or something else' },
];

const field =
  'w-full rounded border bg-white px-3 py-3 text-base text-grey-900 focus:outline-none focus:ring-2 focus:ring-brand-navy';

export default function HeroQuoteForm() {
  const [values, setValues] = useState({
    enquiry: 'residential-estimate' as ContactEnquiryValue,
    postcode: '',
    name: '',
    email: '',
    telephone: '',
    privacyConsent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [failure, setFailure] = useState('');

  const set = (key: keyof typeof values, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };

  const showErrors = (list: { field: string; message: string }[]) => {
    setErrors(Object.fromEntries(list.map((e) => [e.field, e.message])));
    requestAnimationFrame(() => document.getElementById(`hero-${list[0]?.field}`)?.focus());
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status !== 'idle') return;
    const payload = { ...values, formType: 'contact' as const };
    const check = validateContactEnquiry(payload);
    if (!check.success) return showErrors(check.errors);

    setStatus('sending');
    setFailure('');
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.success) {
        trackLeadSubmitted('contact_enquiry_submitted', values.enquiry);
        setStatus('sent');
        return;
      }
      setStatus('idle');
      if (body.errors?.length) return showErrors(body.errors);
      setFailure(body.error || 'Your request was not sent. Please try again or call 07414 451722.');
    } catch {
      setStatus('idle');
      setFailure('Your request was not sent. Check your connection and try again, or call 07414 451722.');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-xl bg-white p-6 text-grey-900 shadow-2xl">
        <p className="font-cinzel text-2xl font-bold text-brand-navy">Request sent</p>
        <p className="mt-2">We reply within 24 hours. For anything urgent, call 07414 451722.</p>
      </div>
    );
  }

  const describe = (key: string) => (errors[key] ? `hero-${key}-error` : undefined);
  const error = (key: string) =>
    errors[key] ? (
      <p id={`hero-${key}-error`} className="mt-1 text-sm font-semibold text-red-700">{errors[key]}</p>
    ) : null;
  const text = (key: 'postcode' | 'name' | 'email' | 'telephone', label: string, type: string, auto: string) => (
    <div>
      <label htmlFor={`hero-${key}`} className="mb-1 block text-sm font-semibold text-brand-navy">{label}</label>
      <input
        id={`hero-${key}`}
        type={type}
        autoComplete={auto}
        value={values[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={!!errors[key]}
        aria-describedby={describe(key)}
        className={`${field} ${errors[key] ? 'border-red-600' : 'border-grey-400'}`}
      />
      {error(key)}
    </div>
  );

  return (
    <form noValidate onSubmit={onSubmit} className="rounded-xl border-t-8 border-brand-gold bg-white p-5 text-grey-900 shadow-2xl sm:p-6">
      <h2 className="font-cinzel !text-2xl font-bold text-brand-navy">Get a free quote</h2>
      <p className="mb-4 text-sm">We reply within 24 hours.</p>
      <div className="space-y-3">
        <div>
          <label htmlFor="hero-enquiry" className="mb-1 block text-sm font-semibold text-brand-navy">What needs cleaning?</label>
          <select id="hero-enquiry" value={values.enquiry} onChange={(e) => set('enquiry', e.target.value)} className={`${field} border-grey-400`}>
            {SERVICES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {text('name', 'Your name', 'text', 'name')}
          {text('postcode', 'Postcode', 'text', 'postal-code')}
        </div>
        {text('email', 'Email', 'email', 'email')}
        {text('telephone', 'Phone (optional)', 'tel', 'tel')}
        <div>
          <label className="flex items-start gap-3 text-sm">
            <input
              id="hero-privacyConsent"
              type="checkbox"
              checked={values.privacyConsent}
              onChange={(e) => set('privacyConsent', e.target.checked)}
              aria-describedby={describe('privacyConsent')}
              className="mt-0.5 h-5 w-5 shrink-0"
            />
            <span>
              Use these details to reply to me, as set out in the{' '}
              <a href="/privacy" className="font-semibold underline">privacy policy</a>.
            </span>
          </label>
          {error('privacyConsent')}
        </div>
        {failure && <p role="alert" className="text-sm font-semibold text-red-700">{failure}</p>}
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full rounded bg-brand-navy py-4 font-semibold text-white hover:bg-brand-midnight focus-visible:ring-2 focus-visible:ring-brand-gold disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Request my quote'}
        </button>
      </div>
    </form>
  );
}
