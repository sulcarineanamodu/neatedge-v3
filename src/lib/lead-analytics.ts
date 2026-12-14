/**
 * Lead conversion events.
 *
 * Sent to Vercel Web Analytics (cookieless; loaded in the root layout) and to
 * Google Analytics if gtag is ever configured. Call only after the server has
 * accepted an enquiry. Never pass personal data: the label is an enquiry type.
 */

type VercelAnalyticsQueue = (...args: unknown[]) => void;

export function trackLeadSubmitted(eventName: string, enquiryType: string): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    va?: VercelAnalyticsQueue;
    vaq?: unknown[][];
    gtag?: (...args: unknown[]) => void;
  };

  // Vercel Web Analytics custom event (queued until the script has loaded)
  w.va =
    w.va ||
    function (...args: unknown[]) {
      (w.vaq = w.vaq || []).push(args);
    };
  w.va('event', { name: eventName, data: { enquiry_type: enquiryType } });

  if (w.gtag) {
    w.gtag('event', eventName, { event_category: 'lead', event_label: enquiryType });
  }
}
