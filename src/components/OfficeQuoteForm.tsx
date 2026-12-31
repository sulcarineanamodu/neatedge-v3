'use client';

import { useRef, useState } from 'react';
import {
  OFFICE_FREQUENCY_OPTIONS,
  OFFICE_SIZE_OPTIONS,
  OFFICE_WINDOW_OPTIONS,
  OFFICE_QUOTE_ENQUIRY,
  OFFICE_SURVEY_ENQUIRY,
  validateOfficeQuote,
  type FieldError,
  type OfficeEnquiryType,
} from '@/lib/office-quote';
import { trackLeadSubmitted } from '@/lib/lead-analytics';

type Values = {
  name: string;
  email: string;
  telephone: string;
  companyName: string;
  postcode: string;
  frequency: string;
  officeSize: string;
  cleaningWindow: string;
  message: string;
  siteSurveyRequested: boolean;
  privacyConsent: boolean;
};

const FIELD_ORDER: (keyof Values)[] = [
  'name',
  'email',
  'telephone',
  'companyName',
  'postcode',
  'frequency',
  'officeSize',
  'cleaningWindow',
  'message',
  'privacyConsent',
];

export const OFFICE_SUCCESS_MESSAGE =
  "Thanks. We've received your office cleaning enquiry. We'll review your postcode, preferred schedule and requirements, then get in touch about your quote.";

const inputClass =
  'w-full px-4 py-3 border rounded focus:outline-none focus:ring-2 focus:ring-[#0B3236] focus:border-[#0B3236] text-base';

export default function OfficeQuoteForm({ enquiry }: { enquiry: OfficeEnquiryType }) {
  const [values, setValues] = useState<Values>({
    name: '',
    email: '',
    telephone: '',
    companyName: '',
    postcode: '',
    frequency: '',
    officeSize: '',
    cleaningWindow: '',
    message: '',
    siteSurveyRequested: enquiry === OFFICE_SURVEY_ENQUIRY,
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
    // Move focus to the first invalid field, or the summary if none maps to a field
    requestAnimationFrame(() => {
      const first = FIELD_ORDER.find((f) => map[f]);
      const el = first ? document.getElementById(`office-${first}`) : null;
      if (el) (el as HTMLElement).focus();
      else summaryRef.current?.focus();
    });
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Guard against double-clicks and repeated Enter presses
    if (submittingRef.current || status === 'success') return;

    const payload = { ...values, enquiryType: OFFICE_QUOTE_ENQUIRY as OfficeEnquiryType };
    const check = validateOfficeQuote(payload);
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
        // Completion event only after the enquiry is accepted. No personal data in the payload.
        trackLeadSubmitted(
          'office_quote_submitted',
          values.siteSurveyRequested ? 'office-cleaning-quote-survey' : 'office-cleaning-quote',
        );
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
        body.error ||
          "Sorry, we couldn't send your enquiry just now. Your details are still here, so please try again.",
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
        data-testid="office-quote-success"
      >
        <h3 className="text-2xl font-bold text-[#0B3236] mb-3">Enquiry received</h3>
        <p className="text-gray-700">{OFFICE_SUCCESS_MESSAGE}</p>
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
    [hint ? `office-${field}-hint` : '', errors[field] ? `office-${field}-error` : '']
      .filter(Boolean)
      .join(' ') || undefined;

  const fieldError = (field: keyof Values) =>
    errors[field] ? (
      <p id={`office-${field}-error`} className="mt-1 text-sm font-medium text-red-700">
        {errors[field]}
      </p>
    ) : null;

  const borderFor = (field: keyof Values) => (errors[field] ? 'border-red-600' : 'border-gray-300');

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="bg-white p-5 sm:p-8 rounded shadow space-y-5"
      aria-labelledby="office-quote-heading"
      data-testid="office-quote-form"
    >
      {errorCount > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="border-l-4 border-red-600 bg-red-50 p-4 rounded focus:outline-none"
        >
          <p className="font-semibold text-red-800">Please check {errorCount === 1 ? 'this field' : `these ${errorCount} fields`}:</p>
          <ul className="list-disc ml-5 mt-1 text-sm text-red-800">
            {FIELD_ORDER.filter((f) => errors[f]).map((f) => (
              <li key={f}>
                <a href={`#office-${f}`} className="underline">
                  {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === 'failed' && (
        <div
          ref={failureRef}
          tabIndex={-1}
          role="alert"
          className="border-l-4 border-red-600 bg-red-50 p-4 rounded focus:outline-none"
          data-testid="office-quote-failure"
        >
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

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="office-name" className="block text-sm font-medium text-[#0B3236] mb-1">
            Contact name <span aria-hidden="true">*</span>
          </label>
          <input
            id="office-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={describedBy('name')}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            className={`${inputClass} ${borderFor('name')}`}
          />
          {fieldError('name')}
        </div>
        <div>
          <label htmlFor="office-email" className="block text-sm font-medium text-[#0B3236] mb-1">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="office-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={describedBy('email')}
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            className={`${inputClass} ${borderFor('email')}`}
          />
          {fieldError('email')}
        </div>
        <div>
          <label htmlFor="office-telephone" className="block text-sm font-medium text-[#0B3236] mb-1">
            Phone <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <input
            id="office-telephone"
            name="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={!!errors.telephone}
            aria-describedby={describedBy('telephone')}
            value={values.telephone}
            onChange={(e) => set('telephone', e.target.value)}
            className={`${inputClass} ${borderFor('telephone')}`}
          />
          {fieldError('telephone')}
        </div>
        <div>
          <label htmlFor="office-companyName" className="block text-sm font-medium text-[#0B3236] mb-1">
            Company name <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <input
            id="office-companyName"
            name="companyName"
            type="text"
            autoComplete="organization"
            aria-invalid={!!errors.companyName}
            aria-describedby={describedBy('companyName')}
            value={values.companyName}
            onChange={(e) => set('companyName', e.target.value)}
            className={`${inputClass} ${borderFor('companyName')}`}
          />
          {fieldError('companyName')}
        </div>
        <div>
          <label htmlFor="office-postcode" className="block text-sm font-medium text-[#0B3236] mb-1">
            Office postcode <span aria-hidden="true">*</span>
          </label>
          <input
            id="office-postcode"
            name="postcode"
            type="text"
            autoComplete="postal-code"
            autoCapitalize="characters"
            required
            aria-required="true"
            aria-invalid={!!errors.postcode}
            aria-describedby={describedBy('postcode', true)}
            value={values.postcode}
            onChange={(e) => set('postcode', e.target.value)}
            className={`${inputClass} ${borderFor('postcode')}`}
          />
          <p id="office-postcode-hint" className="mt-1 text-xs text-gray-600">
            We use this to confirm we cover your office.
          </p>
          {fieldError('postcode')}
        </div>
        <div>
          <label htmlFor="office-frequency" className="block text-sm font-medium text-[#0B3236] mb-1">
            Cleaning frequency <span aria-hidden="true">*</span>
          </label>
          <select
            id="office-frequency"
            name="frequency"
            required
            aria-required="true"
            aria-invalid={!!errors.frequency}
            aria-describedby={describedBy('frequency')}
            value={values.frequency}
            onChange={(e) => set('frequency', e.target.value)}
            className={`${inputClass} ${borderFor('frequency')} bg-white`}
          >
            <option value="">Choose one</option>
            {OFFICE_FREQUENCY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {fieldError('frequency')}
        </div>
        <div>
          <label htmlFor="office-officeSize" className="block text-sm font-medium text-[#0B3236] mb-1">
            Approximate office size <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <select
            id="office-officeSize"
            name="officeSize"
            aria-invalid={!!errors.officeSize}
            aria-describedby={describedBy('officeSize')}
            value={values.officeSize}
            onChange={(e) => set('officeSize', e.target.value)}
            className={`${inputClass} ${borderFor('officeSize')} bg-white`}
          >
            <option value="">Choose one</option>
            {OFFICE_SIZE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {fieldError('officeSize')}
        </div>
        <div>
          <label htmlFor="office-cleaningWindow" className="block text-sm font-medium text-[#0B3236] mb-1">
            Preferred cleaning window <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <select
            id="office-cleaningWindow"
            name="cleaningWindow"
            aria-invalid={!!errors.cleaningWindow}
            aria-describedby={describedBy('cleaningWindow')}
            value={values.cleaningWindow}
            onChange={(e) => set('cleaningWindow', e.target.value)}
            className={`${inputClass} ${borderFor('cleaningWindow')} bg-white`}
          >
            <option value="">Choose one</option>
            {OFFICE_WINDOW_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {fieldError('cleaningWindow')}
        </div>
      </div>

      <div>
        <label htmlFor="office-message" className="block text-sm font-medium text-[#0B3236] mb-1">
          Anything else we should know? <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <p id="office-message-hint" className="mb-1 text-xs text-gray-600">
          For example: access arrangements, number of washrooms and kitchens, or special requirements.
        </p>
        <textarea
          id="office-message"
          name="message"
          rows={4}
          placeholder="e.g. First-floor office, 2 washrooms and a staff kitchen. Key-holder access after 6pm."
          aria-invalid={!!errors.message}
          aria-describedby={describedBy('message', true)}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          className={`${inputClass} ${borderFor('message')}`}
        />
        {fieldError('message')}
      </div>

      <div className="flex items-start gap-3">
        <input
          id="office-siteSurveyRequested"
          name="siteSurveyRequested"
          type="checkbox"
          checked={values.siteSurveyRequested}
          onChange={(e) => set('siteSurveyRequested', e.target.checked)}
          className="mt-1 h-5 w-5 rounded border-gray-400"
        />
        <label htmlFor="office-siteSurveyRequested" className="text-sm text-gray-800">
          I&apos;d like a site survey before the quote is confirmed
        </label>
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="office-privacyConsent"
            name="privacyConsent"
            type="checkbox"
            required
            aria-required="true"
            aria-invalid={!!errors.privacyConsent}
            aria-describedby={describedBy('privacyConsent')}
            checked={values.privacyConsent}
            onChange={(e) => set('privacyConsent', e.target.checked)}
            className="mt-1 h-5 w-5 rounded border-gray-400"
          />
          <label htmlFor="office-privacyConsent" className="text-sm text-gray-800">
            I agree that Neatedge Cleaning can use these details to respond to my enquiry, as described in the{' '}
            <a href="/privacy" className="underline">
              privacy policy
            </a>
            .{' '}
            <span aria-hidden="true">*</span>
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
        {status === 'submitting' ? 'Sending…' : 'Request My Quote'}
      </button>
      <p className="text-xs text-gray-600 text-center">
        <span aria-hidden="true">*</span> Required. Prefer to talk? Call{' '}
        <a href="tel:07414451722" className="underline">
          07414 451722
        </a>
        .
      </p>
    </form>
  );
}
