/**
 * General contact form (all non-office enquiry types): validation, routing, payload.
 * Database and email are mocked.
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

import { validateContactEnquiry, contactEnquiryToLead, CONTACT_ENQUIRY_OPTIONS } from '@/lib/contact-enquiry';
import { POST } from '@/app/api/enquiry/route';

const valid = {
  formType: 'contact',
  enquiry: 'end-of-tenancy-quote',
  name: 'TEST Tenant',
  email: 'test.tenant@example.com',
  telephone: '',
  postcode: 'ub81ph',
  property: '2-bed flat',
  message: 'TEST moving out 20 Jan',
  privacyConsent: true,
};

let ip = 100;
const post = (body: unknown, contentType = 'application/json') =>
  POST(
    new Request('http://localhost/api/enquiry', {
      method: 'POST',
      headers: { 'content-type': contentType, 'x-forwarded-for': `10.1.0.${ip++}` },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }) as never,
  );

beforeEach(() => {
  vi.clearAllMocks();
  checkDuplicateSubmission.mockResolvedValue(false);
  createLead.mockResolvedValue({ success: true, leadId: 'lead-c-1', error: null });
  sendCustomerAcknowledgementEmail.mockResolvedValue({ success: true, messageId: 'a' });
  sendInternalLeadNotification.mockResolvedValue({ success: true, messageId: 'b' });
});

describe('Contact enquiry validation', () => {
  it('accepts a valid enquiry with phone left blank', () => {
    expect(validateContactEnquiry(valid).success).toBe(true);
  });
  it('reports missing required fields', () => {
    const r = validateContactEnquiry({ formType: 'contact', enquiry: 'general', privacyConsent: false });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.errors.map((e) => e.field).sort()).toEqual(['email', 'name', 'postcode', 'privacyConsent']);
  });
  it('maps every form choice to an enquiry type the database accepts', () => {
    const allowed = ['general', 'residential-estimate', 'commercial-survey', 'property-partnership'];
    for (const o of CONTACT_ENQUIRY_OPTIONS) {
      const r = validateContactEnquiry({ ...valid, enquiry: o.value });
      if (!r.success) throw new Error(o.value);
      const lead = contactEnquiryToLead(r.data);
      expect(allowed).toContain(lead.enquiryType);
      expect(lead.service).toBe(o.label);
    }
  });
});

describe('POST /api/enquiry — general contact form', () => {
  it('stores the lead with the chosen enquiry and notifies the team', async () => {
    const res = await post(valid);
    expect(res.status).toBe(200);
    const stored = createLead.mock.calls[0]![0];
    expect(stored).toMatchObject({ enquiryType: 'residential-estimate', service: 'End-of-Tenancy Quote', postcode: 'UB8 1PH', telephone: '' });
    expect(stored.message).toContain('Property / location: 2-bed flat');
    expect(stored.message).toContain('TEST moving out 20 Jan');
    expect(sendInternalLeadNotification.mock.calls[0]![8]).toBe('End-of-Tenancy Quote');
  });
  it('returns field errors and stores nothing for invalid input', async () => {
    const res = await post({ ...valid, postcode: 'nope', email: 'x' });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.errors.map((e: { field: string }) => e.field).sort()).toEqual(['email', 'postcode']);
    expect(createLead).not.toHaveBeenCalled();
  });
  it('still rejects the old form-encoded post (no regression to a silent success)', async () => {
    const res = await post('name=x', 'application/x-www-form-urlencoded');
    expect(res.status).toBe(400);
  });
});

describe('Contact page and privacy page', () => {
  const read = (p: string) => fs.readFile(path.join(process.cwd(), p), 'utf-8');
  it('contact page no longer uses the broken native form post', async () => {
    const c = await read('src/app/contact/ContactPageClient.tsx');
    expect(c).not.toContain('action="/api/enquiry"');
    expect(c).toContain('<GeneralEnquiryForm');
  });
  it('privacy page exists and tells people how to complain to us and the ICO', async () => {
    const c = await read('src/app/privacy/page.tsx');
    expect(c).toContain('ico.org.uk/make-a-complaint');
    expect(c).toContain('info@neatedgecleaning.com');
  });
  it('admin redirect points to the real login page', async () => {
    expect(await read('src/proxy.ts')).toContain("new URL('/login'");
  });
});
