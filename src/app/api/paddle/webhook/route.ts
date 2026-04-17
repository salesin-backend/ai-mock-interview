import { NextRequest, NextResponse } from "next/server";
import { Environment, LogLevel, Paddle } from "@paddle/paddle-node-sdk";
import { clerkClient } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

// Initialize Paddle SDK
const paddle = new Paddle(process.env.PADDLE_API_KEY || "API_KEY_PLACEHOLDER", {
    environment: Environment.sandbox, // Switch to Environment.production for live
    logLevel: LogLevel.error,
});

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

export async function POST(req: NextRequest) {
    const signature = req.headers.get("paddle-signature") || "";
    const rawRequestBody = await req.text(); // Paddle requires raw unparsed body for signature validation

    const secretKey = process.env.PADDLE_WEBHOOK_SECRET || "WEBHOOK_SECRET_PLACEHOLDER";

    try {
        if (!signature) throw new Error("Missing Paddle Signature");

        // 1. Strict Cryptographic Signature Verification
        // This verifies the payload originated from Paddle and was not forged.
        const eventData = paddle.webhooks.unmarshal(rawRequestBody, secretKey, signature);

        // 2. Process Successful Payment (Transaction Completed)
        if (eventData && eventData.eventType === "transaction.completed") {
            const transaction = eventData.data as any; // Cast to expected Paddle Transaction type
            const customData = transaction.customData;

            // We expect the frontend to pass the Clerk `userId` in the customData object during checkout initialization.
            const userId = customData?.userId;
            const creditsPurchased = parseInt(customData?.creditsAmount || "0", 10);

            if (!userId || creditsPurchased <= 0) {
                console.error("Webhook Error: Missing userId or credits amount in transaction custom data");
                return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
            }

            // 3. Update Supabase Database
            // Add the purchased credits to the user's existing balance.
            const { data: currentSub } = await supabaseAdmin
                .from("user_subscriptions")
                .select("credits_remaining")
                .eq("user_id", userId)
                .single();

            const currentCredits = currentSub?.credits_remaining || 0;
            const newBalance = currentCredits + creditsPurchased;

            await supabaseAdmin.from("user_subscriptions").upsert({
                user_id: userId,
                paddle_customer_id: transaction.customerId || "customer_unknown",
                credits_remaining: newBalance,
                updated_at: new Date().toISOString()
            }, { onConflict: "user_id" });

            // 4. Update Clerk `publicMetadata` Edge Cache
            const clerk = await clerkClient();
            await clerk.users.updateUserMetadata(userId, {
                publicMetadata: {
                    credits_remaining: newBalance
                }
            });

            console.log(`Successfully credited ${creditsPurchased} to user ${userId}. New Balance: ${newBalance}`);
        }

        // Return 200 to acknowledge receipt to Paddle
        return NextResponse.json({ received: true });

    } catch (error: any) {
        console.error("Paddle Webhook Signature Verification Failed:", error.message);
        return NextResponse.json({ error: "Invalid signature or processing failed" }, { status: 401 });
    }
}
