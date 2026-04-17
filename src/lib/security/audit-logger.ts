import { createClient } from "@supabase/supabase-js";

// We use the Service Role Key here because Audit Logs might need to be written
// when a user is unauthenticated (e.g., edge-blocked by IP) or bypasses Clerk.
// Since this is a server-side only utility, it's safe.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

let supabaseAdmin: any = null;
if (supabaseUrl && supabaseServiceKey) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
}

export async function logSecurityEvent(
    eventType: 'rate_limit_exceeded' | 'pii_redacted' | 'unauthorized_access' | 'cors_violation',
    userId: string | null,
    metadata: Record<string, any> = {}
) {
    try {
        if (!supabaseAdmin) {
            console.warn("[Security Audit Log Missed] Missing Supabase Service Key:", eventType, metadata);
            return;
        }

        // IMPORTANT: Never log the actual prompt payload or PII data. Only metadata.
        const safeMetadata = {
            ...metadata,
            timestamp: new Date().toISOString()
        };

        const { error } = await supabaseAdmin
            .from('security_audit_logs')
            .insert({
                user_id: userId || 'anonymous',
                event_type: eventType,
                metadata: safeMetadata
            });

        if (error) {
            console.error("[Security Audit Log Failed]", error);
        }
    } catch (e) {
        console.error("[Security Audit Log Catch Error]", e);
    }
}
