"use server";

import { polar } from "@/lib/polar";
import { redirect } from "next/navigation";

export async function createCheckout(productId: string) {
    try {
        const result = await polar.checkouts.create({
            products: [productId],
            successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?checkout=success`,
        });

        return redirect(result.url);
    } catch (error) {
        console.error("Polar Checkout Error:", error);
        throw new Error("Failed to create checkout session");
    }
}
