import { NextRequest, NextResponse } from 'next/server';
import { enquirySubmissionSchema, type EnquirySubmission } from '@/lib/validation/enquiry';
import {
  isOfficeEnquiryType,
  validateOfficeQuote,
  officeQuoteToLead,
  officeQuoteDetails,
  officeEnquiryLabel,
} from '@/lib/office-quote';
import {
  validateContactEnquiry,
  contactEnquiryToLead,
  contactEnquiryDetails,
  contactEnquiryLabel,
} from '@/lib/contact-enquiry';
import { createLead, checkDuplicateSubmission } from '@/lib/db/leads';
import {
  sendCustomerAcknowledgementEmail,
  sendInternalLeadNotification,
  updateLeadEmailStatus,
} from '@/lib/email/resend';

// Rate limiting: track submissions by IP (in-memory for this demo)
const submissionTracker = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 3; // Max 3 submissions per minute per IP

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const submissions = submissionTracker.get(ip) || [];

  // Remove submissions outside the time window
  const recentSubmissions = submissions.filter(t => now - t < RATE_LIMIT_WINDOW);

  if (recentSubmissions.length >= RATE_LIMIT_MAX) {
    return false;
  }

  recentSubmissions.push(now);
  submissionTracker.set(ip, recentSubmissions);
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP
    const ip = request.headers.get('x-forwarded-for') ||
               request.headers.get('x-real-ip') ||
               'unknown';

    // Check rate limit
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many enquiries. Please try again later.' },
        { status: 429 }
      );
    }

    // Check request size (max 10KB)
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 10240) {
      return NextResponse.json(
        { error: 'Request too large' },
        { status: 413 }
      );
    }

    // Parse and validate
    let rawData;
    try {
      rawData = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON' },
        { status: 400 }
      );
    }

    let data: EnquirySubmission;
    let notificationLabel: string | undefined;
    let notificationDetails: { label: string; value: string }[] | undefined;
    const isOfficeEnquiry =
      typeof rawData === 'object' &&
      rawData !== null &&
      isOfficeEnquiryType((rawData as Record<string, unknown>).enquiryType);

    if (isOfficeEnquiry) {
      // Recurring office cleaning quote: office-specific server-side validation
      const office = validateOfficeQuote(rawData);
      if (!office.success) {
        return NextResponse.json(
          { error: 'Please check the highlighted fields.', errors: office.errors },
          { status: 400 }
        );
      }
      data = officeQuoteToLead(office.data);
      notificationLabel = officeEnquiryLabel(office.data);
      notificationDetails = officeQuoteDetails(office.data);
    } else if (
      typeof rawData === 'object' &&
      rawData !== null &&
      (rawData as Record<string, unknown>).formType === 'contact'
    ) {
      // General contact form (all other enquiry types)
      const contact = validateContactEnquiry(rawData);
      if (!contact.success) {
        return NextResponse.json(
          { error: 'Please check the highlighted fields.', errors: contact.errors },
          { status: 400 }
        );
      }
      data = contactEnquiryToLead(contact.data);
      notificationLabel = contactEnquiryLabel(contact.data);
      notificationDetails = contactEnquiryDetails(contact.data);
    } else {
      const validation = enquirySubmissionSchema.safeParse(rawData);

      if (!validation.success) {
        return NextResponse.json(
          { error: 'Invalid enquiry data' },
          { status: 400 }
        );
      }

      data = validation.data;
    }

    // Check for duplicate submissions
    const isDuplicate = await checkDuplicateSubmission(data.email);
    if (isDuplicate) {
      return NextResponse.json(
        { error: 'Enquiry already submitted recently. Please wait before submitting again.' },
        { status: 429 }
      );
    }

    // Get page URL
    const pageUrl = request.headers.get('referer') || 'unknown';

    // Store in database
    const result = await createLead(data, pageUrl, ip);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to process enquiry' },
        { status: 500 }
      );
    }

    // Log submission (sanitized)
    console.log(
      `[LEAD_SUBMITTED] Type: ${isOfficeEnquiry ? 'office-cleaning-quote' : data.enquiryType}, Method: ${data.preferredContactMethod}`
    );

    // Send emails (fire-and-forget, non-blocking)
    // Database save is primary transaction — emails are best-effort
    if (result.leadId) {
      // Send customer acknowledgement email
      const customerEmailResult = await sendCustomerAcknowledgementEmail(
        data.email,
        data.name,
        data.enquiryType,
        result.leadId,
        notificationLabel
      );

      if (customerEmailResult.success) {
        await updateLeadEmailStatus(
          result.leadId,
          'customer',
          'sent',
          customerEmailResult.messageId
        );
      } else {
        await updateLeadEmailStatus(
          result.leadId,
          'customer',
          'failed',
          undefined,
          customerEmailResult.errorCode
        );
      }

      // Send internal notification email
      const internalEmailResult = await sendInternalLeadNotification(
        data.name,
        data.email,
        data.telephone,
        data.postcode,
        data.enquiryType,
        data.message,
        data.preferredContactMethod,
        result.leadId,
        notificationLabel,
        notificationDetails
      );

      if (internalEmailResult.success) {
        await updateLeadEmailStatus(
          result.leadId,
          'internal',
          'sent',
          internalEmailResult.messageId
        );
      } else {
        await updateLeadEmailStatus(
          result.leadId,
          'internal',
          'failed',
          undefined,
          internalEmailResult.errorCode
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thanks for your enquiry. We'll be in touch within 24 hours.",
        leadId: result.leadId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[ENQUIRY_ERROR]', error);
    return NextResponse.json(
      { error: 'Unable to process your enquiry. Please try again or call us directly.' },
      { status: 500 }
    );
  }
}
