/**
 * Recurring office cleaning quote: validation, routing and notification payload.
 * Database and email delivery are mocked, so these tests never touch Supabase or Resend.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'fs/promises';
import path from 'path';

const createLead = vi.fn();
const checkDuplicateSubmission = vi.fn();
const sendCustomerAcknowledgementEmail = vi.fn();
const sendInternalLeadNotification = vi.fn();
const updateLeadEmailStatus = vi.fn();

vi.mock('@/lib/db/leads', () => ({
  createLead: (...a: unknown[]) => createLead(...a),
  checkDuplicateSubmission: (...a: unknown[]) => checkDuplicateSubmission(...a),
}));
vi.mock('@/lib/email/resend', () => ({
  sendCustomerAcknowledgementEmail: (...a: unknown[]) => sendCustomerAcknowledgementEmail(...a),
  sendInternalLeadNotification: (...a: unknown[]) => sendInternalLeadNotification(...a),
  updateLeadEmailStatus: (...a: unknown[]) => updateLeadEmailStatus(...a),
}));

import { normaliseUkPostcode, validateOfficeQuote, officeQuoteToLead } from '@/lib/office-quote';
import { POST } from '@/app/api/enquiry/route';

const validOffice = {
  enquiryType: 'office-cleaning-quote',
  name: 'TEST Office Manager',
  email: 'TEST.office@example.com',
  telephone: '',
  companyName: 'TEST Co Ltd',
  postcode: 'ub70eb',
  frequency: 'several-per-week',
  officeSize: '1000-2500',
  cleaningWindow: 'evening',
  message: 'TEST: 2 washrooms, key-holder access after 6pm',
  siteSurveyRequested: false,
  privacyConsent: true,
};

let ipCounter = 0;
function post(body: unknown, contentType = 'application/json') {
  ipCounter += 1;
  return POST(
    new Request('http://localhost/api/enquiry', {
      method: 'POST',
      headers: {
        'content-type': contentType,
        'x-forwarded-for': `10.0.0.${ipCounter}`,
        referer: 'http://localhost/contact?enquiry=office-cleaning-quote',
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }) as never,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  checkDuplicateSubmission.mockResolvedValue(false);
  createLead.mockResolvedValue({ success: true, leadId: 'lead-test-1', error: null });
  sendCustomerAcknowledgementEmail.mockResolvedValue({ success: true, messageId: 'm1' });
  sendInternalLeadNotification.mockResolvedValue({ success: true, messageId: 'm2' });
  updateLeadEmailStatus.mockResolvedValue(undefined);
});

describe('UK postcode handling', () => {
  it.each([
    ['UB7 0EB', 'UB7 0EB'],
    ['ub70eb', 'UB7 0EB'],
    ['  UB8   1PH ', 'UB8 1PH'],
    ['TW6 2GA', 'TW6 2GA'],
    ['SW1A1AA', 'SW1A 1AA'],
    ['W1A 0AX', 'W1A 0AX'],
  ])('accepts %s', (input, expected) => {
    expect(normaliseUkPostcode(input)).toBe(expected);
  });

  it.each(['UB7', '12345', 'UB7 0E', 'HELLO', 'UB7 0EB X'])('rejects %s', (input) => {
    expect(normaliseUkPostcode(input)).toBeNull();
  });
});

describe('Office quote validation', () => {
  it('accepts a valid enquiry without phone, size or window', () => {
    const r = validateOfficeQuote({ ...validOffice, officeSize: '', cleaningWindow: '', companyName: '' });
    expect(r.success).toBe(true);
  });

  it('accepts "Not sure yet" for frequency', () => {
    expect(validateOfficeQuote({ ...validOffice, frequency: 'not-sure' }).success).toBe(true);
  });

  it('reports each missing required field', () => {
    const r = validateOfficeQuote({ enquiryType: 'office-cleaning-quote', privacyConsent: false });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = r.errors.map((e) => e.field).sort();
      expect(fields).toEqual(['email', 'frequency', 'name', 'postcode', 'privacyConsent'].sort());
    }
  });

  it('rejects a malformed postcode with a helpful message', () => {
    const r = validateOfficeQuote({ ...validOffice, postcode: 'UB7' });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.errors[0]).toMatchObject({ field: 'postcode' });
  });

  it('maps to a valid lead record within the existing database constraints', () => {
    const r = validateOfficeQuote(validOffice);
    if (!r.success) throw new Error('expected valid');
    const lead = officeQuoteToLead(r.data);
    expect(lead.enquiryType).toBe('commercial-survey');
    expect(lead.customerType).toBe('commercial');
    expect(lead.service).toBe('Recurring office cleaning quote');
    expect(lead.propertyType).toBe('office');
    expect(lead.postcode).toBe('UB7 0EB');
    expect(lead.email).toBe('test.office@example.com');
    expect(lead.telephone).toBe('');
    expect(lead.preferredContactMethod).toBe('email');
    expect(lead.message).toContain('[RECURRING OFFICE CLEANING QUOTE]');
    expect(lead.message).toContain('Cleaning frequency: Several visits a week');
    expect(lead.message).toContain('Approximate office size: 1,000 to 2,500 sq ft');
    expect(lead.message).toContain('Preferred cleaning window: Evening, after the office closes');
    expect(lead.message).toContain('Company: TEST Co Ltd');
    expect(lead.message).toContain('key-holder access after 6pm');
  });
});

describe('POST /api/enquiry — office quote', () => {
  it('stores the enquiry and sends a notification identifying it as recurring office cleaning', async () => {
    const res = await post(validOffice);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, leadId: 'lead-test-1' });

    expect(createLead).toHaveBeenCalledTimes(1);
    const [stored] = createLead.mock.calls[0]!;
    expect(stored).toMatchObject({
      enquiryType: 'commercial-survey',
      service: 'Recurring office cleaning quote',
      propertyType: 'office',
      postcode: 'UB7 0EB',
      privacyConsent: true,
    });

    expect(sendInternalLeadNotification).toHaveBeenCalledTimes(1);
    const args = sendInternalLeadNotification.mock.calls[0]!;
    expect(args[8]).toBe('Recurring office cleaning quote');
    const details = Object.fromEntries((args[9] as { label: string; value: string }[]).map((d) => [d.label, d.value]));
    expect(details).toMatchObject({
      Enquiry: 'Recurring office cleaning quote',
      Company: 'TEST Co Ltd',
      'Office postcode': 'UB7 0EB',
      'Cleaning frequency': 'Several visits a week',
      'Approximate office size': '1,000 to 2,500 sq ft',
      'Preferred cleaning window': 'Evening, after the office closes',
      'Site survey requested': 'No',
    });
    expect(args[5]).toContain('key-holder access after 6pm');
    expect(sendCustomerAcknowledgementEmail.mock.calls[0]![4]).toBe('Recurring office cleaning quote');
  });

  it('flags a site survey request in the stored record and notification', async () => {
    const res = await post({ ...validOffice, siteSurveyRequested: true });
    expect(res.status).toBe(200);
    expect(createLead.mock.calls[0]![0].service).toBe('Recurring office cleaning quote (site survey requested)');
    expect(sendInternalLeadNotification.mock.calls[0]![8]).toContain('site survey requested');
  });

  it('accepts the office-cleaning-survey entry point', async () => {
    const res = await post({ ...validOffice, enquiryType: 'office-cleaning-survey' });
    expect(res.status).toBe(200);
  });

  it('returns field errors and stores nothing when required fields are missing', async () => {
    const res = await post({ ...validOffice, name: '', postcode: 'not a postcode', frequency: '' });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.errors.map((e: { field: string }) => e.field).sort()).toEqual(['frequency', 'name', 'postcode']);
    expect(createLead).not.toHaveBeenCalled();
    expect(sendInternalLeadNotification).not.toHaveBeenCalled();
  });

  it('returns an error (no success) when the enquiry cannot be stored', async () => {
    createLead.mockResolvedValue({ success: false, leadId: null, error: 'We could not save your enquiry.' });
    const res = await post(validOffice);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.success).toBeUndefined();
    expect(body.error).toBeTruthy();
    expect(sendInternalLeadNotification).not.toHaveBeenCalled();
  });

  it('rejects a repeat submission from the same email within the duplicate window', async () => {
    checkDuplicateSubmission.mockResolvedValue(true);
    const res = await post(validOffice);
    expect(res.status).toBe(429);
    expect(createLead).not.toHaveBeenCalled();
  });
});

describe('POST /api/enquiry — other enquiry types unchanged', () => {
  it('still accepts a valid residential estimate with its existing fields', async () => {
    const res = await post({
      name: 'TEST Resident',
      email: 'test.resident@example.com',
      telephone: '07000 000000',
      postcode: 'UB8 1PH',
      enquiryType: 'residential-estimate',
      customerType: 'residential',
      preferredContactMethod: 'email',
      privacyConsent: true,
    });
    expect(res.status).toBe(200);
    expect(createLead.mock.calls[0]![0].enquiryType).toBe('residential-estimate');
    expect(sendInternalLeadNotification.mock.calls[0]![8]).toBeUndefined();
  });

  it('still requires telephone for non-office enquiries', async () => {
    const res = await post({
      name: 'TEST Resident',
      email: 'test.resident@example.com',
      postcode: 'UB8 1PH',
      enquiryType: 'general',
      privacyConsent: true,
    });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid enquiry data' });
  });
});

describe('Office page and internal links', () => {
  const read = (p: string) => fs.readFile(path.join(process.cwd(), p), 'utf-8');

  it('office page has the recurring H1, all four areas and the quote and survey CTAs', async () => {
    const c = await read('src/app/services/office-cleaning/page.tsx');
    expect(c).toContain('Recurring Office Cleaning in Heathrow, Hayes, West Drayton &amp; Uxbridge');
    for (const area of ['Heathrow', 'Hayes', 'West Drayton', 'Uxbridge']) expect(c).toContain(area);
    expect(c).toContain('href="/contact?enquiry=office-cleaning-quote"');
    expect(c).toContain('href="/contact?enquiry=office-cleaning-survey"');
    expect(c).toContain('Request an Office Cleaning Quote');
    expect(c).not.toMatch(/airside|terminal/i);
  });

  it('office page metadata uses the agreed title, description and canonical', async () => {
    const { getPageMetadata } = await import('@/lib/seo');
    const m = getPageMetadata('/services/office-cleaning');
    expect(m.title).toBe('Office Cleaning in Heathrow, Hayes, West Drayton & Uxbridge');
    expect(m.description).toContain('recurring office cleaning quote');
    expect(m.canonical).toBe('https://www.neatedgecleaning.com/services/office-cleaning');
  });

  it('homepage, /areas and /commercial link to the office page', async () => {
    for (const f of ['src/app/page.tsx', 'src/app/areas/page.tsx', 'src/app/commercial/page.tsx']) {
      expect(await read(f)).toContain('href="/services/office-cleaning"');
    }
  });

  it('office page is in the sitemap', async () => {
    expect(await read('public/sitemap.xml')).toContain('https://www.neatedgecleaning.com/services/office-cleaning');
  });
});

describe('Internal notification email', () => {
  it('renders the office enquiry label and every submitted office detail', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { InternalNewLeadEmail } = await import('@/lib/email/templates');
    const r = validateOfficeQuote(validOffice);
    if (!r.success) throw new Error('expected valid');
    const { officeQuoteDetails, officeEnquiryLabel } = await import('@/lib/office-quote');
    const lead = officeQuoteToLead(r.data);
    const html = renderToStaticMarkup(
      InternalNewLeadEmail({
        name: lead.name,
        email: lead.email,
        telephone: lead.telephone,
        postcode: lead.postcode,
        enquiryType: lead.enquiryType,
        message: lead.message,
        preferredContactMethod: lead.preferredContactMethod,
        leadId: 'lead-test-1',
        enquiryLabel: officeEnquiryLabel(r.data),
        details: officeQuoteDetails(r.data),
      }),
    );
    for (const text of [
      'Recurring office cleaning quote',
      'TEST Co Ltd',
      'UB7 0EB',
      'Several visits a week',
      '1,000 to 2,500 sq ft',
      'Evening, after the office closes',
      'key-holder access after 6pm',
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('Not given');
    expect(html).not.toContain('href="tel:"');
  });
});

describe('Canonical host', () => {
  it('uses www (the host the apex redirects to) in metadata, sitemap and robots', async () => {
    const files = ['src/lib/seo.ts', 'public/sitemap.xml', 'public/robots.txt', 'public/llms.txt'];
    for (const f of files) {
      const c = await fs.readFile(path.join(process.cwd(), f), 'utf-8');
      expect(c, f).not.toMatch(/https:\/\/neatedgecleaning\.com/);
    }
    const { getPageMetadata } = await import('@/lib/seo');
    expect(getPageMetadata('/').canonical).toBe('https://www.neatedgecleaning.com/');
  });
});
