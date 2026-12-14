-- Migration 006: allow chatbot leads to be stored
-- /api/chatbot/lead inserts enquiry_type 'chatbot-qualification' and four extra
-- columns that earlier migrations never created, so every chatbot lead was rejected.

ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS valid_enquiry_type;
ALTER TABLE public.leads ADD CONSTRAINT valid_enquiry_type CHECK (
  enquiry_type IN (
    'general',
    'residential-estimate',
    'commercial-survey',
    'property-partnership',
    'chatbot-qualification'
  )
);

ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS bedrooms INTEGER;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS bathrooms INTEGER;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS square_footage INTEGER;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS frequency VARCHAR(50);
