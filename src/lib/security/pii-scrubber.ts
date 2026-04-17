/**
 * OWASP LLM06: Sensitive Information Disclosure Prevention
 * 
 * This utility uses Regex to detect and mask Personally Identifiable Information (PII)
 * such as Email Addresses, Phone Numbers, and Social Security Numbers (SSNs) 
 * before sending data to external LLMs.
 */

import { logSecurityEvent } from "./audit-logger";

export function scrubPII(text: string, userId: string | null = null): string {
    if (!text || typeof text !== 'string') return text;

    let scrubbed = text;

    // Mask Email Addresses
    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
    scrubbed = scrubbed.replace(emailRegex, '[EMAIL_REDACTED]');

    // Mask US Phone Numbers
    const phoneRegex = /(\+?1?\s*[-]?\s*\(?([0-9]{3})\)?[-.\s]*([0-9]{3})[-.\s]*([0-9]{4}))/g;
    scrubbed = scrubbed.replace(phoneRegex, '[PHONE_REDACTED]');

    // Mask Social Security Numbers (SSNs)
    const ssnRegex = /\b([0-9]{3}[-.\s]*[0-9]{2}[-.\s]*[0-9]{4})\b/g;
    scrubbed = scrubbed.replace(ssnRegex, '[SSN_REDACTED]');

    if (text !== scrubbed) {
        // Fire-and-forget audit log that sensitive data was intercepted and blocked
        void logSecurityEvent('pii_redacted', userId, { originalLength: text.length });
    }

    return scrubbed;
}
