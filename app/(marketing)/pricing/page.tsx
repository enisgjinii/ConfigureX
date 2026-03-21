"use client";

import { useState, useTransition } from "react";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { CheckIcon, XIcon, Loader2, HelpCircle, ArrowRight } from "lucide-react";
import { FAQ } from "@/components/faq";
import { createCheckout } from "@/app/actions/polar-checkout";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "basic",
    name: "Basic",
    description: "For small businesses just starting out.",
    monthlyPrice: 29,
    yearlyPrice: 290,
    productId: process.env.NEXT_PUBLIC_POLAR_PRODUCT_BASIC || "",
    features: [
      { name: "3 Active Projects", included: true },
      { name: "Low-Res Exports (1080p)", included: true },
      { name: "Standard Die-lines", included: true },
      { name: "Watermarked Exports", included: true },
      { name: "Email Support", included: true },
      { name: "Analytics Dashboard", included: false },
      { name: "Commercial License", included: false },
      { name: "API Access", included: false },
    ],
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For professional designers and brands.",
    monthlyPrice: 59,
    yearlyPrice: 590,
    productId: process.env.NEXT_PUBLIC_POLAR_PRODUCT_PRO || "",
    features: [
      { name: "Unlimited Projects", included: true },
      { name: "4K Renders", included: true },
      { name: "Vector Die-line (SVG/PDF)", included: true },
      { name: "No Watermark", included: true },
      { name: "Priority Email Support", included: true },
      { name: "AI Texture Credits (100/mo)", included: true },
      { name: "Commercial License", included: true },
      { name: "Analytics Dashboard", included: true },
    ],
    popular: true,
  },
  {
    id: "empire",
    name: "Empire",
    description: "For agencies and automated workflows.",
    monthlyPrice: 99,
    yearlyPrice: 990,
    productId: process.env.NEXT_PUBLIC_POLAR_PRODUCT_BUSINESS || "",
    features: [
      { name: "Everything in Pro", included: true },
      { name: "8K & Video Renders", included: true },
      { name: "Team Collaboration (5 seats)", included: true },
      { name: "API Access", included: true },
      { name: "White-label Embedding", included: true },
      { name: "Priority Support 24/7", included: true },
      { name: "Custom Integrations", included: true },
      { name: "Dedicated Account Manager", included: true },
    ],
    popular: false,
  },
];

const COMPARISON_FEATURES = [
  { name: "3D Viewer Quality", basic: "Standard", pro: "High (HDRI)", empire: "Ultra" },
  { name: "Model Storage", basic: "1GB", pro: "10GB", empire: "Unlimited" },
  { name: "Monthly Renders", basic: "100", pro: "1,000", empire: "Unlimited" },
  { name: "AI Texture Credits", basic: "10", pro: "100", empire: "500" },
  { name: "Export Formats", basic: "PNG, JPG", pro: "PNG, JPG, PDF, SVG", empire: "All + GLB, OBJ" },
  { name: "Support Level", basic: "Email", pro: "Priority Email", empire: "Dedicated Agent" },
  { name: "SSO & Security", basic: false, pro: false, empire: true },
];

const FAQ_ITEMS = [
  {
    question: "Can I cancel my subscription at any time?",
    answer: "Yes, you can cancel your subscription at any time from your dashboard. Your access will continue until the end of your current billing period.",
  },
  {
    question: "Is there a free trial available?",
    answer: "We offer a 14-day free trial on the Pro plan so you can explore all the advanced features. No credit card required to start.",
  },
  {
    question: "What happens if I exceed my limits?",
    answer: "We'll notify you when you reach 80% and 100% of your limit. If you exceed it, your models will still be visible, but we may ask you to upgrade for the next billing cycle.",
  },
  {
    question: "Do you offer enterprise custom plans?",
    answer: "Yes! If you have specific needs, high volume traffic, or need custom integrations, please contact our sales team for a tailored solution.",
  },
  {
    question: "Can I upgrade or downgrade later?",
    answer: "Absolutely. You can switch plans at any time. Prorated charges will be applied automatically.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and bank transfers for annual enterprise plans.",
  },
];

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleCheckout = (productId: string) => {
    if (!productId) {
      toast.error("Product ID not configured");
      return;
    }
    startTransition(async () => {
      try {
        await createCheckout(productId);
      } catch {
        toast.error("Failed to start checkout");
      }
    });
  };

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-16">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Pricing</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
              Simple, Transparent Pricing
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 px-4">
              Choose the plan that fits your business. No hidden fees. Cancel anytime.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4">
              <span className={cn("text-sm font-medium", !isYearly && "text-primary")}>Monthly</span>
              <Switch
                checked={isYearly}
                onCheckedChange={setIsYearly}
                className="data-[state=checked]:bg-primary"
              />
              <span className={cn("text-sm font-medium", isYearly && "text-primary")}>
                Yearly <Badge variant="outline" className="ml-1 text-xs text-green-500 border-green-500/30">Save 17%</Badge>
              </span>
            </div>
          </FadeIn>
        </section>

        {/* Pricing Cards */}
        <section className="mb-16 md:mb-24">
          <StaggerContainer className="grid md:grid-cols-3 gap-6 md:gap-8 items-start">
            {PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={cn(
                  "flex flex-col h-full bg-card/5 backdrop-blur-sm transition-all",
                  plan.popular
                    ? "border-primary shadow-[0_0_30px_-5px_var(--primary)] relative md:-translate-y-4 z-10"
                    : "border-primary/10 hover:border-primary/30"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary hover:bg-primary px-4 py-1">MOST POPULAR</Badge>
                  </div>
                )}
                <CardHeader className={cn(plan.popular && "pt-8")}>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl md:text-5xl font-bold">
                      €{isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    <span className="text-muted-foreground ml-1">
                      /{isYearly ? "year" : "mo"}
                    </span>
                  </div>
                  {isYearly && (
                    <p className="text-xs text-green-500 mt-1">
                      Save €{plan.monthlyPrice * 12 - plan.yearlyPrice}/year
                    </p>
                  )}
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature.name} className="flex items-start gap-3 text-sm">
                        {feature.included ? (
                          <CheckIcon className="w-5 h-5 text-primary shrink-0" />
                        ) : (
                          <XIcon className="w-5 h-5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span className={cn(!feature.included && "text-muted-foreground/50")}>
                          {feature.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full rounded-full"
                    variant={plan.popular ? "default" : "outline"}
                    disabled={isPending}
                    onClick={() => handleCheckout(plan.productId)}
                  >
                    {isPending ? (
                      <Loader2 className="animate-spin" />
                    ) : plan.id === "empire" ? (
                      "Contact Sales"
                    ) : (
                      "Get Started"
                    )}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Money Back Guarantee */}
        <section className="mb-16 md:mb-24 text-center">
          <FadeIn>
            <div className="inline-flex items-center gap-3 p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
              <span className="text-2xl">🛡️</span>
              <div className="text-left">
                <p className="font-bold text-green-500">30-Day Money-Back Guarantee</p>
                <p className="text-sm text-muted-foreground">Not satisfied? Get a full refund, no questions asked.</p>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* Feature Comparison Table */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Compare Plans
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse">
                <thead>
                  <tr className="border-b border-primary/10">
                    <th className="text-left p-4 font-medium text-muted-foreground">Feature</th>
                    <th className="p-4 font-bold text-center">Basic</th>
                    <th className="p-4 font-bold text-center text-primary">Pro</th>
                    <th className="p-4 font-bold text-center">Empire</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  {COMPARISON_FEATURES.map((row) => (
                    <tr key={row.name} className="hover:bg-primary/5 transition-colors">
                      <td className="p-4 font-medium">{row.name}</td>
                      <td className="p-4 text-center text-muted-foreground">
                        {typeof row.basic === "boolean" ? (
                          row.basic ? <CheckIcon className="w-5 h-5 mx-auto text-primary" /> : <span>—</span>
                        ) : row.basic}
                      </td>
                      <td className="p-4 text-center font-medium text-primary">
                        {typeof row.pro === "boolean" ? (
                          row.pro ? <CheckIcon className="w-5 h-5 mx-auto" /> : <span>—</span>
                        ) : row.pro}
                      </td>
                      <td className="p-4 text-center">
                        {typeof row.empire === "boolean" ? (
                          row.empire ? <CheckIcon className="w-5 h-5 mx-auto text-primary" /> : <span>—</span>
                        ) : row.empire}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FadeIn>
        </section>

        {/* Enterprise CTA */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <Badge className="mb-4 bg-primary/20 text-primary border-none">Enterprise</Badge>
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">Need a Custom Solution?</h2>
                  <p className="text-muted-foreground mb-6">
                    For high-volume usage, custom integrations, SLA requirements, or on-premise deployment, 
                    talk to our enterprise team.
                  </p>
                  <ul className="space-y-2 mb-6">
                    {["Unlimited everything", "Custom SLA", "Dedicated support", "On-premise option"].map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm">
                        <CheckIcon className="w-4 h-4 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-center">
                  <Link href="/contact">
                    <Button size="lg" className="rounded-full h-14 px-8 font-bold">
                      Contact Sales <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* FAQ */}
        <section>
          <FAQ items={FAQ_ITEMS} />
        </section>
      </div>
    </div>
  );
}
