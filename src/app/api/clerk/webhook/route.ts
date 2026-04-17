import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent, clerkClient } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase/client' // Use service role for webhooks

export async function POST(req: Request) {
    const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SECRET

    if (!SIGNING_SECRET) {
        throw new Error('Error: Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local')
    }

    // Create new Svix instance with secret
    const wh = new Webhook(SIGNING_SECRET)

    // Get headers
    const headerPayload = await headers()
    const svix_id = headerPayload.get('svix-id')
    const svix_timestamp = headerPayload.get('svix-timestamp')
    const svix_signature = headerPayload.get('svix-signature')

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error: Missing Svix headers', {
            status: 400,
        })
    }

    // Get body
    const payload = await req.json()
    const body = JSON.stringify(payload)

    let evt: WebhookEvent

    // Verify payload with headers
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent
    } catch (err) {
        console.error('Error: Could not verify webhook:', err)
        return new Response('Error: Verification error', {
            status: 400,
        })
    }

    const { id } = evt.data
    const eventType = evt.type

    if (eventType === 'user.created') {
        const userId = id;

        // We are giving 3 free trial credits upon sign up
        const INITIAL_TRIAL_CREDITS = 3;

        try {
            // 1. Insert into Supabase `user_subscriptions`
            // Note: Require supabase service role key for webhooks typically. 
            // Admin client should be used here. Assuming supabase client in 'src/lib/supabase/client' exports an admin fallback or we instantiate inline.
            const { createClient } = require('@supabase/supabase-js');
            const adminSupabase = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!
            );

            const { error } = await adminSupabase.from('user_subscriptions').insert({
                user_id: userId,
                credits_remaining: INITIAL_TRIAL_CREDITS
            });

            if (error) {
                console.error("Supabase Credit Init Error:", error);
                return new Response('Database Error', { status: 500 });
            }

            // 2. Synchronize initial state to Clerk publicMetadata
            const clerk = await clerkClient();
            await clerk.users.updateUserMetadata(userId!, {
                publicMetadata: {
                    credits_remaining: INITIAL_TRIAL_CREDITS
                }
            });

            console.log(`User ${userId} initialized with ${INITIAL_TRIAL_CREDITS} credits.`);
        } catch (e) {
            console.error("Webhook processing error:", e);
            return new Response('Internal Server Error', { status: 500 });
        }
    }

    return new Response('Webhook received', { status: 200 })
}
