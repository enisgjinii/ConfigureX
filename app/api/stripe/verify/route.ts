import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { STRIPE_PRICES, StripeTier } from "@/lib/stripe-config";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const sessionId = searchParams.get("session_id");

        if (!sessionId) {
            return NextResponse.json(
                { error: "Missing session_id" },
                { status: 400 }
            );
        }

        // Retrieve the session from Stripe
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        // Verify payment status
        if (session.payment_status !== "paid") {
            return NextResponse.json(
                { error: "Payment not completed", status: session.payment_status },
                { status: 400 }
            );
        }

        // Get the tier from metadata
        const tier = session.metadata?.tier as StripeTier;

        if (!tier || !STRIPE_PRICES[tier]) {
            return NextResponse.json(
                { error: "Invalid subscription tier in metadata" },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            tier,
            customerEmail: session.customer_details?.email,
            subscriptionId: session.subscription,
        });
    } catch (error: any) {
        console.error("Stripe verification error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to verify session" },
            { status: 500 }
        );
    }
}
