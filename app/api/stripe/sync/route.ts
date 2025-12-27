import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { STRIPE_PRICES, StripeTier } from "@/lib/stripe-config";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 }
            );
        }

        // List ALL customers by email (up to 100) to find any with active subscription
        const customers = await stripe.customers.list({
            email: email,
            limit: 100, // Increased limit to find correct record
            expand: ["data.subscriptions"],
        });

        if (customers.data.length === 0) {
            return NextResponse.json({
                found: false,
                message: "No customer found with this email",
            });
        }

        let activeSub: Stripe.Subscription | undefined;
        let customer: Stripe.Customer | Stripe.DeletedCustomer = customers.data[0];

        // Iterate through all customers found
        for (const cust of customers.data) {
            if (cust.deleted) continue;

            const subscriptions = cust.subscriptions?.data || [];
            // Check for active or trialing status
            const sub = subscriptions.find((s) => s.status === 'active' || s.status === 'trialing');

            if (sub) {
                activeSub = sub;
                customer = cust;
                break; // Found one!
            }
        }

        if (!activeSub) {
            return NextResponse.json({
                found: true,
                active: false,
                customerCount: customers.data.length,
                message: "Customers found but no active subscription",
            });
        }

        // Determine tier from price ID
        const priceId = activeSub.items.data[0].price.id;
        let tier: StripeTier | null = null;

        // Reverse lookup tier from price ID
        for (const [key, value] of Object.entries(STRIPE_PRICES)) {
            if (value.priceId === priceId) {
                tier = key as StripeTier;
                break;
            }
        }

        // If not found, log details for debugging
        if (!tier) {
            console.warn(`[Stripe Sync] Active subscription found but Price ID "${priceId}" not in config.`);
            return NextResponse.json({
                found: true,
                active: true,
                unknownPrice: true,
                priceId: priceId,
                message: `Active subscription found (${priceId}) but does not match configured tiers.`
            });
        }

        return NextResponse.json({
            found: true,
            active: true,
            tier,
            subscriptionId: activeSub.id,
            customerId: customer.id
        });

    } catch (error: any) {
        console.error("Stripe sync error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to sync subscription" },
            { status: 500 }
        );
    }
}
