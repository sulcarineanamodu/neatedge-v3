import { z } from 'zod';
import { normaliseUkPostcode, type FieldError } from '@/lib/office-quote';

/**
 * General contact form (every enquiry type except the office quote flow).
 *
 * The form's enquiry choices are mapped onto the four enquiry_type values the
 * leads table accepts; the specific choice is kept in `service` so the team
 * still sees exactly what was asked for.
 */

export const CONTACT_ENQUIRY_OPTIONS = [
  { value: 'general', label: 'General Enquiry', enquiryType: 'general', customerType: undefined },
  { value: 'estimate', label: 'Cleaning Estimate', enquiryType: 'residential-estimate', customerType: 'residential' },
  { value: 'residential-estimate', label: 'Residential Estimate', enquiryType: 'residential-estimate', customerType: 'residential' },
  { value: 'commercial-quote', label: 'Commercial Quote', enquiryType: 'commercial-survey', customerType: 'commercial' },
  { value: 'commercial-survey', label: 'Commercial Site Survey', enquiryType: 'commercial-survey', customerType: 'commercial' },
  { value: 'end-of-tenancy-quote', label: 'End-of-Tenancy Quote', enquiryType: 'residential-estimate', customerType: 'residential' },
  { value: 'deep-cleaning-quote', label: 'Deep Cleaning Quote', enquiryType: 'residential-estimate', customerType: 'residential' },
  { value: 'property-partnership', label: 'Property Professional Partnership', enquiryType: 'property-partnership', customerType: 'property-professional' },
] as const;

export type ContactEnquiryValue = (typeof CONTACT_ENQUIRY_OPTIONS)[number]['value'];

const values = CONTACT_ENQUIRY_OPTIONS.map((o) => o.value) as unknown as [ContactEnquiryValue, ...ContactEnquiryValue[]];

export function isContactEnquiryValue(v: unknown): v is ContactEnquiryValue {
  return typeof v === 'string' && (values as readonly string[]).includes(v);
}

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

export const contactEnquirySchema = z.object({
  formType: z.literal('contact'),
  enquiry: z.enum(values, { error: 'Please choose an enquiry type' }),
  name: z
    .string({ error: 'Please enter your name' })
    .trim()
    .min(2, 'Please enter your name')
    .max(255, 'Name must be less than 255 characters'),
  email: z
    .string({ error: 'Please enter your email address' })
    .trim()
    .toLowerCase()
    .min(1, 'Please enter your email address')
    .max(255, 'Email must be less than 255 characters')
    .pipe(z.email('Please enter a valid email address, like name@example.com')),
  telephone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[\d\s\-+()]{10,20}$/, 'Please enter a valid phone number, or leave it blank')
      .optional(),
  ),
  postcode: z
    .string({ error: 'Please enter your postcode' })
    .trim()
    .min(1, 'Please enter your postcode')
    .transform((v, ctx) => {
      const n = normaliseUkPostcode(v);
      if (!n) {
        ctx.addIssue({ code: 'custom', message: 'Please enter a full UK postcode, like UB8 1PH' });
        return z.NEVER;
      }
      return n;
    }),
  property: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(200, 'Please keep this under 200 characters').optional(),
  ),
  message: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(2000, 'Please keep this under 2,000 characters').optional(),
  ),
  privacyConsent: z.literal(true, {
    error: 'Please confirm we can use these details to respond to your enquiry',
  }),
});

export type ContactEnquiry = z.output<typeof contactEnquirySchema>;

export function validateContactEnquiry(
  data: unknown,
): { success: true; data: ContactEnquiry } | { success: false; errors: FieldError[] } {
  const r = contactEnquirySchema.safeParse(data);
  if (r.success) return { success: true, data: r.data };
  const seen = new Set<string>();
  const errors: FieldError[] = [];
  for (const issue of r.error.issues) {
    const field = issue.path.join('.') || 'form';
    if (seen.has(field)) continue;
    seen.add(field);
    errors.push({ field, message: issue.message });
  }
  return { success: false, errors };
}

export function contactEnquiryLabel(e: Pick<ContactEnquiry, 'enquiry'>): string {
  return CONTACT_ENQUIRY_OPTIONS.find((o) => o.value === e.enquiry)?.label ?? 'General Enquiry';
}

export function contactEnquiryDetails(e: ContactEnquiry): { label: string; value: string }[] {
  return [
    { label: 'Enquiry', value: contactEnquiryLabel(e) },
    { label: 'Postcode', value: e.postcode },
    { label: 'Property / location', value: e.property || 'Not given' },
  ];
}

/** Maps a contact enquiry to the existing lead submission shape. */
export function contactEnquiryToLead(e: ContactEnquiry) {
  const opt = CONTACT_ENQUIRY_OPTIONS.find((o) => o.value === e.enquiry)!;
  const lines = [
    `[${contactEnquiryLabel(e).toUpperCase()}]`,
    ...contactEnquiryDetails(e).map((d) => `${d.label}: ${d.value}`),
    `Phone: ${e.telephone || 'Not given'}`,
  ];
  if (e.message) lines.push('', 'Message:', e.message);
  return {
    name: e.name,
    email: e.email,
    telephone: e.telephone ?? '',
    postcode: e.postcode,
    enquiryType: opt.enquiryType,
    customerType: opt.customerType,
    service: contactEnquiryLabel(e),
    propertyType: undefined,
    message: lines.join('\n'),
    preferredContactMethod: (e.telephone ? 'both' : 'email') as 'both' | 'email',
    preferredDate: undefined,
    marketingConsent: false,
    privacyConsent: true as const,
  };
}
