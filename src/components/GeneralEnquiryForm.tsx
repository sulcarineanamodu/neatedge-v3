'use client';

import { useRef, useState } from 'react';
import {
  CONTACT_ENQUIRY_OPTIONS,
  isContactEnquiryValue,
  validateContactEnquiry,
  type ContactEnquiryValue,
} from '@/lib/contact-enquiry';
import type { FieldError } from '@/lib/office-quote';
import { trackLeadSubmitted } from '@/lib/lead-analytics';

type Values = {
  enquiry: ContactEnquiryValue;
  name: string;
  email: string;
  telephone: string;
  postcode: string;
  property: string;
  message: string;
  privacyConsent: boolean;
};

const FIELD_ORDER: (keyof Values)[] = ['enquiry', 'name', 'email', 'telephone', 'postcode', 'property', 'message', 'privacyConsent'];

export const CONTACT_SUCCESS_MESSAGE =
  "Thanks. We've received your enquiry and will be in touch about your cleaning needs.";

const inputClass =
  'w-full px-4 py-3 border rounded focus:outline-none focus:ring-2 focus:ring-[#0B3236] focus:border-[#0B3236] text-base';

export default function GeneralEnquiryForm({ initialEnquiry }: { initialEnquiry: string }) {
  const [values, setValues] = useState<Values>({
    enquiry: isContactEnquiryValue(initialEnquiry) ? initialEnquiry : 'general',
    name: '',
    email: '',
    telephone: '',
    postcode: '',
    property: '',
    message: '',
    privacyConsent: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'failed'>('idle');
  const [failureMessage, setFailureMessage] = useState('');
  const submittingRef = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) {
      setErrors((e) => {
        const next = { ...e };
        delete next[key];
        return next;
      });
    }
  };

  const showErrors = (list: FieldError[]) => {
    const map: Record<string, string> = {};
    for (const e of list) map[e.field] = e.message;
    setErrors(map);
    requestAnimationFrame(() => {
      const first = FIELD_ORDER.find((f) => map[f]);
      const el = first ? document.getElementById(`contact-${first}`) : null;
      if (el) (el as HTMLElement).focus();
      else summaryRef.current?.focus();
    });
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || status === 'success') return;

    const payload = { ...values, formType: 'contact' as const };
    const check = validateContactEnquiry(payload);
    if (!check.success) {
      setStatus('idle');
      showErrors(check.errors);
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    setErrors({});
    setFailureMessage('');

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let body: { success?: boolean; error?: string; errors?: FieldError[] } = {};
      try {
        body = await response.json();
      } catch {
        body = {};
      }

      if (response.ok && body.success) {
        setStatus('success');
        trackLeadSubmitted('contact_enquiry_submitted', values.enquiry);
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }
      if (response.status === 400 && body.errors?.length) {
        setStatus('idle');
        showErrors(body.errors);
        return;
      }
      setStatus('failed');
      setFailureMessage(
        body.error || "Sorry, we couldn't send your enquiry just now. Your details are still here, so please try again.",
      );
      requestAnimationFrame(() => failureRef.current?.focus());
    } catch {
      setStatus('failed');
      setFailureMessage(
        "Sorry, we couldn't send your enquiry. Please check your connection and try again. Your details are still here.",
      );
      requestAnimationFrame(() => failureRef.current?.focus());
    } finally {
      submittingRef.current = false;
    }
  };

  if (status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="bg-white p-6 sm:p-8 rounded shadow border-l-4 border-green-600 focus:outline-none"
        data-testid="contact-success"
      >
        <h3 className="text-2xl font-bold text-[#0B3236] mb-3">Enquiry received</h3>
        <p className="text-gray-700">{CONTACT_SUCCESS_MESSAGE}</p>
        <p className="text-gray-700 mt-4">
          Need to talk sooner? Call{' '}
          <a href="tel:07414451722" className="font-semibold text-[#0B3236] underline">
            07414 451722
          </a>
          .
        </p>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;
  const describedBy = (field: keyof Values, hint?: boolean) =>
    [hint ? `contact-${field}-hint` : '', errors[field] ? `contact-${field}-error` : ''].filter(Boolean).join(' ') ||
    undefined;
  const fieldError = (field: keyof Values) =>
    errors[field] ? (
      <p id={`contact-${field}-error`} className="mt-1 text-sm font-medium text-red-700">
        {errors[field]}
      </p>
    ) : null;
  const borderFor = (field: keyof Values) => (errors[field] ? 'border-red-600' : 'border-gray-300');

  return (
    <form noValidate onSubmit={onSubmit} className="bg-white p-5 sm:p-8 rounded shadow space-y-5" data-testid="contact-form">
      {errorCount > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="border-l-4 border-red-600 bg-red-50 p-4 rounded focus:outline-none">
          <p className="font-semibold text-red-800">
            Please check {errorCount === 1 ? 'this field' : `these ${errorCount} fields`}:
          </p>
          <ul className="list-disc ml-5 mt-1 text-sm text-red-800">
            {FIELD_ORDER.filter((f) => errors[f]).map((f) => (
              <li key={f}>
                <a href={`#contact-${f}`} className="underline">
                  {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === 'failed' && (
        <div ref={failureRef} tabIndex={-1} role="alert" className="border-l-4 border-red-600 bg-red-50 p-4 rounded focus:outline-none" data-testid="contact-failure">
          <p className="font-semibold text-red-800">Your enquiry hasn&apos;t been sent</p>
          <p className="text-sm text-red-800 mt-1">{failureMessage}</p>
          <p className="text-sm text-red-800 mt-1">
            You can also call us on{' '}
            <a href="tel:07414451722" className="underline font-semibold">
              07414 451722
            </a>{' '}
            or email{' '}
            <a href="mailto:info@neatedgecleaning.com" className="underline font-semibold">
              info@neatedgecleaning.com
            </a>
            .
          </p>
        </div>
      )}

      <div>
        <label htmlFor="contact-enquiry" className="block text-sm font-medium text-[#0B3236] mb-1">
          Enquiry type <span aria-hidden="true">*</span>
        </label>
        <select
          id="contact-enquiry"
          name="enquiry"
          aria-invalid={!!errors.enquiry}
          aria-describedby={describedBy('enquiry')}
          value={values.enquiry}
          onChange={(e) => set('enquiry', e.target.value as ContactEnquiryValue)}
          className={`${inputClass} ${borderFor('enquiry')} bg-white`}
        >
          {CONTACT_ENQUIRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {fieldError('enquiry')}
        <p className="mt-1 text-xs text-gray-600">
          Need regular office cleaning? Use our{' '}
          <a href="/contact?enquiry=office-cleaning-quote" className="underline">
            office cleaning quote form
          </a>
          .
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[#0B3236] mb-1">
            Your name <span aria-hidden="true">*</span>
          </label>
          <input id="contact-name" name="name" type="text" autoComplete="name" required aria-required="true"
            aria-invalid={!!errors.name} aria-describedby={describedBy('name')} value={values.name}
            onChange={(e) => set('name', e.target.value)} className={`${inputClass} ${borderFor('name')}`} />
          {fieldError('name')}
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[#0B3236] mb-1">
            Email address <span aria-hidden="true">*</span>
          </label>
          <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" required aria-required="true"
            aria-invalid={!!errors.email} aria-describedby={describedBy('email')} value={values.email}
            onChange={(e) => set('email', e.target.value)} className={`${inputClass} ${borderFor('email')}`} />
          {fieldError('email')}
        </div>
        <div>
          <label htmlFor="contact-telephone" className="block text-sm font-medium text-[#0B3236] mb-1">
            Phone <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <input id="contact-telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel"
            aria-invalid={!!errors.telephone} aria-describedby={describedBy('telephone')} value={values.telephone}
            onChange={(e) => set('telephone', e.target.value)} className={`${inputClass} ${borderFor('telephone')}`} />
          {fieldError('telephone')}
        </div>
        <div>
          <label htmlFor="contact-postcode" className="block text-sm font-medium text-[#0B3236] mb-1">
            Postcode <span aria-hidden="true">*</span>
          </label>
          <input id="contact-postcode" name="postcode" type="text" autoComplete="postal-code" autoCapitalize="characters" required aria-required="true"
            aria-invalid={!!errors.postcode} aria-describedby={describedBy('postcode', true)} value={values.postcode}
            onChange={(e) => set('postcode', e.target.value)} className={`${inputClass} ${borderFor('postcode')}`} />
          <p id="contact-postcode-hint" className="mt-1 text-xs text-gray-600">We use this to confirm we cover your area.</p>
          {fieldError('postcode')}
        </div>
      </div>

      <div>
        <label htmlFor="contact-property" className="block text-sm font-medium text-[#0B3236] mb-1">
          Property type <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <input id="contact-property" name="property" type="text" placeholder="e.g. 2-bed flat, shop, dental practice"
          aria-invalid={!!errors.property} aria-describedby={describedBy('property')} value={values.property}
          onChange={(e) => set('property', e.target.value)} className={`${inputClass} ${borderFor('property')}`} />
        {fieldError('property')}
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-[#0B3236] mb-1">
          Tell us about your cleaning needs <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <textarea id="contact-message" name="message" rows={4} placeholder="What cleaning are you looking for, and when?"
          aria-invalid={!!errors.message} aria-describedby={describedBy('message')} value={values.message}
          onChange={(e) => set('message', e.target.value)} className={`${inputClass} ${borderFor('message')}`} />
        {fieldError('message')}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input id="contact-privacyConsent" name="privacyConsent" type="checkbox" required aria-required="true"
            aria-invalid={!!errors.privacyConsent} aria-describedby={describedBy('privacyConsent')} checked={values.privacyConsent}
            onChange={(e) => set('privacyConsent', e.target.checked)} className="mt-1 h-5 w-5 rounded border-gray-400" />
          <label htmlFor="contact-privacyConsent" className="text-sm text-gray-800">
            I agree that Neatedge Cleaning can use these details to respond to my enquiry, as described in the{' '}
            <a href="/privacy" className="underline">privacy policy</a>. <span aria-hidden="true">*</span>
          </label>
        </div>
        {fieldError('privacyConsent')}
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        aria-disabled={status === 'submitting'}
        className="w-full bg-brand-gold !text-brand-navy font-semibold py-3 rounded hover:brightness-90 transition-colors disabled:opacity-60 disabled:cursor-wait focus:outline-none focus:ring-2 focus:ring-[#0B3236] focus:ring-offset-2"
      >
        {status === 'submitting' ? 'Sending…' : 'Send Enquiry'}
      </button>
    </form>
  );
}
