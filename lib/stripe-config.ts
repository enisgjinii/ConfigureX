/**
 * Stripe Configuration for ConfigureX Subscriptions
 * 
 * This file contains all Stripe price IDs and product configuration.
 * These are used throughout the app for subscription management.
 */

// Stripe Product ID
export const STRIPE_PRODUCT_ID = "prod_TgJJwfQjKVEcwK";

// Stripe Price IDs for each tier
export const STRIPE_PRICES = {
    pro: {
        priceId: "price_1SiwhJGon2GJyrZ8sZ5aBjf5",
        name: "Pro",
        price: 59,
        currency: "EUR",
        interval: "month",
        features: [
            "4K Exports",
            "AI Texture Generation",
            "Material Presets Library",
            "Lighting Presets",
            "HDRI Environments",
            "Remove Watermark",
            "GLB/OBJ Export",
            "Priority Support",
        ],
    },
    business: {
        priceId: "price_1SiwhgGon2GJyrZ8ysg7qqxU",
        name: "Business",
        price: 99,
        currency: "EUR",
        interval: "month",
        features: [
            "Everything in Pro",
            "8K Exports",
            "Camera Animations",
            "Batch Rendering",
            "Product Analytics",
            "Team Collaboration",
            "API Access",
            "Dedicated Support",
        ],
    },
    enterprise: {
        priceId: "price_1SiwiHGon2GJyrZ8vGDe8efW",
        name: "Enterprise",
        price: null, // Custom pricing
        currency: "EUR",
        interval: "month",
        features: [
            "Everything in Business",
            "White-Label Solution",
            "SSO Integration",
            "Custom Domain",
            "Unlimited Team Members",
            "Custom Integrations",
            "Dedicated Account Manager",
            "SLA Guarantee",
        ],
    },
} as const;

// Type for tier keys
export type StripeTier = keyof typeof STRIPE_PRICES;

// Helper to get price by tier
export function getStripePriceId(tier: StripeTier): string {
    return STRIPE_PRICES[tier].priceId;
}

// Helper to get formatted price
export function getFormattedPrice(tier: StripeTier): string {
    const priceInfo = STRIPE_PRICES[tier];
    if (priceInfo.price === null) {
        return "Custom";
    }
    return `€${priceInfo.price}/${priceInfo.interval === "month" ? "mo" : "yr"}`;
}

// Helper to get all features for a tier
export function getTierFeatures(tier: StripeTier): readonly string[] {
    return STRIPE_PRICES[tier].features;
}

// Check if Stripe is configured
export function isStripeConfigured(): boolean {
    return !!(
        process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY &&
        STRIPE_PRICES.pro.priceId
    );
}
