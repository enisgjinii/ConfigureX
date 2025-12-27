import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/firestore";
import { doc, setDoc, updateDoc, getDoc, Timestamp } from "firebase/firestore";
import { STRIPE_PRICES, StripeTier } from "@/lib/stripe-config";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Helper to determine tier from price ID
function getTierFromPriceId(priceId: string): StripeTier | null {
    for (const [key, value] of Object.entries(STRIPE_PRICES)) {
        if (value.priceId === priceId) {
            return key as StripeTier;
        }
    }
    return null;
}

// Helper to get or find user by email
async function findUserByEmail(email: string): Promise<string | null> {
    // This requires a compound query or a cloud function
    // For now, we'll use metadata from Stripe to store userId
    return null;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.text();
        const signature = req.headers.get("stripe-signature");

        if (!signature) {
            console.error("[Stripe Webhook] No signature provided");
            return NextResponse.json({ error: "No signature" }, { status: 400 });
        }

        let event: Stripe.Event;

        try {
            event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
        } catch (err: any) {
            console.error(`[Stripe Webhook] Signature verification failed: ${err.message}`);
            return NextResponse.json(
                { error: `Webhook signature verification failed: ${err.message}` },
                { status: 400 }
            );
        }

        console.log(`[Stripe Webhook] Received event: ${event.type}`);

        // Handle different event types
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;
                await handleCheckoutCompleted(session);
                break;
            }

            case "customer.subscription.created":
            case "customer.subscription.updated": {
                const subscription = event.data.object as Stripe.Subscription;
                await handleSubscriptionUpdate(subscription);
                break;
            }

            case "customer.subscription.deleted": {
                const subscription = event.data.object as Stripe.Subscription;
                await handleSubscriptionDeleted(subscription);
                break;
            }

            case "invoice.paid": {
                const invoice = event.data.object as Stripe.Invoice;
                await handleInvoicePaid(invoice);
                break;
            }

            case "invoice.payment_failed": {
                const invoice = event.data.object as Stripe.Invoice;
                await handleInvoicePaymentFailed(invoice);
                break;
            }

            case "customer.created":
            case "customer.updated": {
                const customer = event.data.object as Stripe.Customer;
                await handleCustomerUpdate(customer);
                break;
            }

            default:
                console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
        }

        return NextResponse.json({ received: true });
    } catch (error: any) {
        console.error("[Stripe Webhook] Error processing webhook:", error);
        return NextResponse.json(
            { error: "Webhook handler failed", message: error.message },
            { status: 500 }
        );
    }
}

// Handle successful checkout
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    console.log(`[Stripe Webhook] Processing checkout.session.completed: ${session.id}`);

    const customerId = session.customer as string;
    const subscriptionId = session.subscription as string;

    if (!customerId || !subscriptionId) {
        console.error("[Stripe Webhook] Missing customer or subscription ID");
        return;
    }

    // Get full subscription details
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    await handleSubscriptionUpdate(subscription);
}

// Handle subscription creation or update
async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
    console.log(`[Stripe Webhook] Processing subscription update: ${subscription.id}`);

    const customerId = subscription.customer as string;
    const priceId = subscription.items.data[0]?.price.id;

    if (!priceId) {
        console.error("[Stripe Webhook] No price ID found in subscription");
        return;
    }

    const tier = getTierFromPriceId(priceId);
    if (!tier) {
        console.error(`[Stripe Webhook] Unknown price ID: ${priceId}`);
        return;
    }

    // Get customer to find email/metadata
    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted) {
        console.error("[Stripe Webhook] Customer has been deleted");
        return;
    }

    const email = customer.email;
    const userId = customer.metadata?.userId;

    if (!userId) {
        console.warn(`[Stripe Webhook] No userId in customer metadata for ${email}`);
        // You may want to implement a lookup by email here
        return;
    }

    // Update user's subscription in Firestore
    const userRef = doc(db, "users", userId);
    const subscriptionRef = doc(db, "subscriptions", subscription.id);

    try {
        // Check if user exists
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
            console.error(`[Stripe Webhook] User ${userId} not found in Firestore`);
            return;
        }

        // Update user document
        await updateDoc(userRef, {
            tier,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscription.id,
            subscriptionStatus: subscription.status,
            updatedAt: Timestamp.now(),
        });

        // Store subscription details
        // Store subscription details
        await setDoc(subscriptionRef, {
            userId,
            customerId,
            subscriptionId: subscription.id,
            tier,
            status: subscription.status,
            priceId,
            currentPeriodStart: (subscription as any).current_period_start
                ? new Date((subscription as any).current_period_start * 1000)
                : new Date(),
            currentPeriodEnd: (subscription as any).current_period_end
                ? new Date((subscription as any).current_period_end * 1000)
                : new Date(),
            cancelAtPeriodEnd: (subscription as any).cancel_at_period_end || false,
            canceledAt: (subscription as any).canceled_at ? new Date((subscription as any).canceled_at * 1000) : null,
            createdAt: new Date(subscription.created * 1000),
            updatedAt: Timestamp.now(),
        });

        console.log(`[Stripe Webhook] Updated subscription for user ${userId} to tier ${tier}`);
    } catch (error) {
        console.error("[Stripe Webhook] Error updating Firestore:", error);
        throw error;
    }
}

// Handle subscription deletion
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    console.log(`[Stripe Webhook] Processing subscription deletion: ${subscription.id}`);

    const customerId = subscription.customer as string;
    const customer = await stripe.customers.retrieve(customerId);

    if (customer.deleted) {
        console.error("[Stripe Webhook] Customer has been deleted");
        return;
    }

    const userId = customer.metadata?.userId;
    if (!userId) {
        console.warn("[Stripe Webhook] No userId in customer metadata");
        return;
    }

    // Downgrade user to free tier
    const userRef = doc(db, "users", userId);
    const subscriptionRef = doc(db, "subscriptions", subscription.id);

    try {
        await updateDoc(userRef, {
            tier: "free",
            subscriptionStatus: "canceled",
            updatedAt: Timestamp.now(),
        });

        await updateDoc(subscriptionRef, {
            status: "canceled",
            canceledAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
        });

        console.log(`[Stripe Webhook] Downgraded user ${userId} to free tier`);
    } catch (error) {
        console.error("[Stripe Webhook] Error updating Firestore:", error);
    }
}

// Handle successful invoice payment
async function handleInvoicePaid(invoice: Stripe.Invoice) {
    console.log(`[Stripe Webhook] Processing invoice paid: ${invoice.id}`);

    const customerId = invoice.customer as string;
    const subscriptionId = typeof (invoice as any).subscription === 'string'
        ? (invoice as any).subscription
        : (invoice as any).subscription?.id || null;

    if (!subscriptionId) {
        console.log("[Stripe Webhook] Invoice not associated with subscription");
        return;
    }

    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted) return;

    const userId = customer.metadata?.userId;
    if (!userId) return;

    // Store invoice record
    const invoiceRef = doc(db, "billing", userId, "invoices", invoice.id);

    try {
        await setDoc(invoiceRef, {
            userId,
            invoiceId: invoice.id,
            customerId,
            subscriptionId,
            amount: (invoice as any).amount_paid || 0,
            currency: invoice.currency || 'usd',
            status: (invoice as any).status || 'unknown',
            pdfUrl: (invoice as any).invoice_pdf || null,
            hostedUrl: (invoice as any).hosted_invoice_url || null,
            paid: (invoice as any).paid !== undefined ? (invoice as any).paid : false,
            paidAt: (invoice as any).status_transitions?.paid_at
                ? new Date((invoice as any).status_transitions.paid_at * 1000)
                : null,
            createdAt: new Date(invoice.created * 1000),
        });

        console.log(`[Stripe Webhook] Stored invoice ${invoice.id} for user ${userId}`);
    } catch (error) {
        console.error("[Stripe Webhook] Error storing invoice:", error);
    }
}

// Handle failed invoice payment
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    console.log(`[Stripe Webhook] Processing failed payment: ${invoice.id}`);

    const customerId = invoice.customer as string;
    const customer = await stripe.customers.retrieve(customerId);

    if (customer.deleted) return;

    const userId = customer.metadata?.userId;
    const customerEmail = customer.email;
    const customerName = customer.name || customerEmail?.split("@")[0] || "Customer";

    // Store failed invoice and potentially notify user
    const invoiceRef = doc(db, "billing", userId || "unknown", "invoices", invoice.id);

    try {
        await setDoc(invoiceRef, {
            userId: userId || null,
            invoiceId: invoice.id,
            customerId,
            amount: invoice.amount_due,
            currency: invoice.currency,
            status: "payment_failed",
            paid: false,
            createdAt: new Date(invoice.created * 1000),
        });

        // Create a notification for the user
        if (userId) {
            const notificationRef = doc(db, "notifications", userId, "messages", `payment_failed_${invoice.id}`);
            await setDoc(notificationRef, {
                type: "payment_failed",
                title: "Payment Failed",
                message: "We couldn't process your payment. Please update your payment method.",
                invoiceId: invoice.id,
                read: false,
                createdAt: Timestamp.now(),
            });
        }

        // Send email notification via Resend
        if (customerEmail) {
            try {
                const { PaymentFailedEmail, PaymentFailedEmailText } = await import(
                    "@/components/emails/payment-failed-email"
                );

                const amount = (invoice.amount_due / 100).toFixed(2);
                const hostedUrl = (invoice as any).hosted_invoice_url;

                // Check if Resend is configured
                if (process.env.RESEND_API_KEY) {
                    const { Resend } = await import("resend");
                    const resend = new Resend(process.env.RESEND_API_KEY);

                    await resend.emails.send({
                        from: "ConfigureX <billing@configurex.io>",
                        to: [customerEmail],
                        subject: "Payment Failed - Action Required",
                        html: PaymentFailedEmail({
                            customerName,
                            customerEmail,
                            amount,
                            currency: invoice.currency || "usd",
                            invoiceUrl: hostedUrl,
                        }),
                        text: PaymentFailedEmailText({
                            customerName,
                            customerEmail,
                            amount,
                            currency: invoice.currency || "usd",
                            invoiceUrl: hostedUrl,
                        }),
                    });

                    console.log(`[Stripe Webhook] Sent payment failed email to ${customerEmail}`);
                } else {
                    console.log(`[Stripe Webhook] RESEND_API_KEY not set, skipping email notification`);
                }
            } catch (emailError) {
                console.error("[Stripe Webhook] Error sending email:", emailError);
                // Don't throw - email failure shouldn't break webhook
            }
        }

        // Log to webhook_logs collection
        try {
            const { logWebhookEvent } = await import("@/lib/webhook-logs");
            await logWebhookEvent({
                eventType: "invoice.payment_failed",
                eventId: invoice.id,
                source: "stripe",
                status: "success",
                payload: {
                    customerId,
                    userId,
                    amount: invoice.amount_due,
                    currency: invoice.currency,
                },
                processingTimeMs: Date.now() - invoice.created * 1000,
            });
        } catch (logError) {
            console.error("[Stripe Webhook] Error logging webhook:", logError);
        }

        console.log(`[Stripe Webhook] Recorded failed payment for user ${userId || customerEmail}`);
    } catch (error) {
        console.error("[Stripe Webhook] Error handling failed payment:", error);
    }
}

// Handle customer updates
async function handleCustomerUpdate(customer: Stripe.Customer) {
    console.log(`[Stripe Webhook] Processing customer update: ${customer.id}`);

    const userId = customer.metadata?.userId;
    if (!userId) return;

    const userRef = doc(db, "users", userId);

    try {
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) return;

        await updateDoc(userRef, {
            stripeCustomerId: customer.id,
            updatedAt: Timestamp.now(),
        });

        console.log(`[Stripe Webhook] Updated customer info for user ${userId}`);
    } catch (error) {
        console.error("[Stripe Webhook] Error updating customer:", error);
    }
}
