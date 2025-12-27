import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { returnUrl, customerId } = body;

        if (!returnUrl) {
            return NextResponse.json(
                { error: "Return URL is required" },
                { status: 400 }
            );
        }

        // If customerId is not provided, we need to get it from the user
        // In a real implementation, you'd get this from the authenticated user's session
        if (!customerId) {
            return NextResponse.json(
                { error: "Customer ID is required" },
                { status: 400 }
            );
        }

        // Create a portal session
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: returnUrl,
        });

        return NextResponse.json({ url: session.url });
    } catch (error: any) {
        console.error("Error creating portal session:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create portal session" },
            { status: 500 }
        );
    }
}
