import { z } from 'zod';

/**
 * Recurring office cleaning quote enquiry
 *
 * Used by the office-specific configuration of the contact form
 * (/contact?enquiry=office-cleaning-quote and /contact?enquiry=office-cleaning-survey)
 * and validated again on the server in /api/enquiry.
 *
 * The leads table only allows four enquiry_type values (see
 * supabase/migrations/001_create_leads_table.sql), so office enquiries are stored
 * as a commercial enquiry and identified through the `service` column,
 * `property_type`, a structured message and the notification subject.
 */

export const OFFICE_QUOTE_ENQUIRY = 'office-cleaning-quote' as const;
export const OFFICE_SURVEY_ENQUIRY = 'office-cleaning-survey' as const;
export const OFFICE_ENQUIRY_TYPES = [OFFICE_QUOTE_ENQUIRY, OFFICE_SURVEY_ENQUIRY] as const;
export type OfficeEnquiryType = (typeof OFFICE_ENQUIRY_TYPES)[number];

export const OFFICE_SERVICE_LABEL = 'Recurring office cleaning';

export const OFFICE_FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily (weekdays)' },
  { value: 'several-per-week', label: 'Several visits a week' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'fortnightly', label: 'Fortnightly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const;

export const OFFICE_SIZE_OPTIONS = [
  { value: 'up-to-1000', label: 'Up to 1,000 sq ft (small office or suite)' },
  { value: '1000-2500', label: '1,000 to 2,500 sq ft' },
  { value: '2500-5000', label: '2,500 to 5,000 sq ft' },
  { value: 'over-5000', label: 'Over 5,000 sq ft' },
  { value: 'not-sure', label: 'Not sure' },
] as const;

export const OFFICE_WINDOW_OPTIONS = [
  { value: 'early-morning', label: 'Early morning, before staff arrive' },
  { value: 'evening', label: 'Evening, after the office closes' },
  { value: 'working-hours', label: 'During working hours' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'flexible', label: 'Flexible or not sure' },
] as const;

type Option = { value: string; label: string };
const values = <T extends readonly Option[]>(opts: T) =>
  opts.map((o) => o.value) as unknown as [T[number]['value'], ...T[number]['value'][]];

export function optionLabel(opts: readonly Option[], value?: string): string | undefined {
  if (!value) return undefined;
  return opts.find((o) => o.value === value)?.label;
}

/** UK postcode, with or without the normal space, any case. */
const UK_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/;

export function normaliseUkPostcode(input: string): string | null {
  const compact = input.toUpperCase().replace(/\s+/g, ' ').trim();
  const match = compact.match(UK_POSTCODE);
  if (!match) return null;
  return `${match[1]} ${match[2]}`;
}

const emptyToUndefined = (v: unknown) =>
  typeof v === 'string' && v.trim() === '' ? undefined : v;

export const officeQuoteSchema = z.object({
  enquiryType: z.enum(OFFICE_ENQUIRY_TYPES),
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
    .pipe(z.email('Please enter a valid email address, like name@company.co.uk')),
  telephone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[\d\s\-+()]{10,20}$/, 'Please enter a valid phone number, or leave it blank')
      .optional(),
  ),
  companyName: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(150, 'Company name must be less than 150 characters').optional(),
  ),
  postcode: z
    .string({ error: 'Please enter your office postcode' })
    .trim()
    .min(1, 'Please enter your office postcode')
    .transform((v, ctx) => {
      const normalised = normaliseUkPostcode(v);
      if (!normalised) {
        ctx.addIssue({
          code: 'custom',
          message: 'Please enter a full UK postcode, like UB7 0EB',
        });
        return z.NEVER;
      }
      return normalised;
    }),
  frequency: z.enum(values(OFFICE_FREQUENCY_OPTIONS), {
    error: 'Please choose how often you need cleaning, or "Not sure yet"',
  }),
  officeSize: z.preprocess(emptyToUndefined, z.enum(values(OFFICE_SIZE_OPTIONS)).optional()),
  cleaningWindow: z.preprocess(
    emptyToUndefined,
    z.enum(values(OFFICE_WINDOW_OPTIONS)).optional(),
  ),
  siteSurveyRequested: z.boolean().default(false),
  message: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(2000, 'Please keep this under 2,000 characters').optional(),
  ),
  privacyConsent: z.literal(true, {
    error: 'Please confirm we can use these details to respond to your enquiry',
  }),
});

export type OfficeQuoteInput = z.input<typeof officeQuoteSchema>;
export type OfficeQuote = z.output<typeof officeQuoteSchema>;

export function isOfficeEnquiryType(value: unknown): value is OfficeEnquiryType {
  return typeof value === 'string' && (OFFICE_ENQUIRY_TYPES as readonly string[]).includes(value);
}

export interface FieldError {
  field: string;
  message: string;
}

export function validateOfficeQuote(
  data: unknown,
): { success: true; data: OfficeQuote } | { success: false; errors: FieldError[] } {
  const result = officeQuoteSchema.safeParse(data);
  if (result.success) return { success: true, data: result.data };
  const seen = new Set<string>();
  const errors: FieldError[] = [];
  for (const issue of result.error.issues) {
    const field = issue.path.join('.') || 'form';
    if (seen.has(field)) continue;
    seen.add(field);
    errors.push({ field, message: issue.message });
  }
  return { success: false, errors };
}

/** Label shown in notifications and the stored service field. */
export function officeEnquiryLabel(q: Pick<OfficeQuote, 'siteSurveyRequested'>): string {
  return q.siteSurveyRequested
    ? 'Recurring office cleaning quote (site survey requested)'
    : 'Recurring office cleaning quote';
}

/** Ordered, human-readable office details for notifications and the stored record. */
export function officeQuoteDetails(q: OfficeQuote): { label: string; value: string }[] {
  return [
    { label: 'Enquiry', value: officeEnquiryLabel(q) },
    { label: 'Company', value: q.companyName || 'Not given' },
    { label: 'Office postcode', value: q.postcode },
    { label: 'Cleaning frequency', value: optionLabel(OFFICE_FREQUENCY_OPTIONS, q.frequency) || q.frequency },
    { label: 'Approximate office size', value: optionLabel(OFFICE_SIZE_OPTIONS, q.officeSize) || 'Not given' },
    { label: 'Preferred cleaning window', value: optionLabel(OFFICE_WINDOW_OPTIONS, q.cleaningWindow) || 'Not given' },
    { label: 'Site survey requested', value: q.siteSurveyRequested ? 'Yes' : 'No' },
    { label: 'Phone', value: q.telephone || 'Not given' },
  ];
}

/** Structured text stored in leads.message so the admin dashboard shows the office details. */
export function officeQuoteMessage(q: OfficeQuote): string {
  const lines = [
    '[RECURRING OFFICE CLEANING QUOTE]',
    ...officeQuoteDetails(q).map((d) => `${d.label}: ${d.value}`),
  ];
  if (q.message) {
    lines.push('', 'Anything else we should know:', q.message);
  }
  return lines.join('\n');
}

/**
 * Maps an office quote to the existing lead submission shape.
 * enquiry_type is constrained in the database, so the commercial type is reused
 * and the office enquiry is identified by service/property_type/message.
 */
export function officeQuoteToLead(q: OfficeQuote) {
  return {
    name: q.name,
    email: q.email,
    telephone: q.telephone ?? '',
    postcode: q.postcode,
    enquiryType: 'commercial-survey' as const,
    customerType: 'commercial' as const,
    service: officeEnquiryLabel(q),
    propertyType: 'office',
    message: officeQuoteMessage(q),
    preferredContactMethod: (q.telephone ? 'both' : 'email') as 'both' | 'email',
    preferredDate: undefined,
    marketingConsent: false,
    privacyConsent: true as const,
  };
}
