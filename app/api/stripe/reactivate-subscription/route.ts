import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { subscriptionId } = body;

        if (!subscriptionId) {
            return NextResponse.json(
                { error: "Subscription ID is required" },
                { status: 400 }
            );
        }

        // Reactivate the subscription by setting cancel_at_period_end to false
        const subscription = await stripe.subscriptions.update(subscriptionId, {
            cancel_at_period_end: false,
        });

        return NextResponse.json({
            success: true,
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
        });
    } catch (error: any) {
        console.error("Error reactivating subscription:", error);
        return NextResponse.json(
            { error: error.message || "Failed to reactivate subscription" },
            { status: 500 }
        );
    }
}
