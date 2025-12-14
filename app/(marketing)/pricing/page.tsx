"use client";

import { useRef, useTransition } from "react";
import {
  FadeIn,
  ScaleIn,
  StaggerContainer,
} from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckIcon, XIcon, Loader2 } from "lucide-react";
import { FAQ } from "@/components/faq";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createCheckout } from "@/app/actions/polar-checkout";
import { toast } from "sonner"; // Assuming sonner is used for toasts based on package.json

gsap.registerPlugin(ScrollTrigger);

export default function PricingPage() {
  const [isPending, startTransition] = useTransition();

  const handleCheckout = (productId: string) => {
    if (!productId) {
      toast.error("Product ID not configured");
      return;
    }

    startTransition(async () => {
      try {
        await createCheckout(productId);
      } catch (error) {
        toast.error("Failed to start checkout");
      }
    });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <section className="text-center mb-20">
          <FadeIn>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your business scale. No hidden fees.
            </p>
          </FadeIn>
        </section>

        {/* Pricing Cards */}
        <StaggerContainer className="grid md:grid-cols-3 gap-8 items-start mb-32">
          {/* Basic */}
          <Card className="flex flex-col h-full bg-card/10 border-primary/10 backdrop-blur-sm hover:border-primary/30 transition-colors">
            <CardHeader>
              <CardTitle className="text-xl">Basic</CardTitle>
              <CardDescription>
                For small businesses just starting out.
              </CardDescription>
              <div className="text-4xl font-bold mt-4 mb-2">
                €29
                <span className="text-lg font-normal text-muted-foreground">
                  /mo
                </span>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> 3 Active
                  Projects
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Low-Res Exports
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Standard
                  Die-lines
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Watermarked
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <XIcon className="w-5 h-5" /> Analytics
                </li>
                <li className="flex items-center gap-3 text-muted-foreground">
                  <XIcon className="w-5 h-5" /> Commercial License
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                className="w-full"
                disabled={isPending}
                onClick={() =>
                  handleCheckout(
                    process.env.NEXT_PUBLIC_POLAR_PRODUCT_BASIC || "",
                  )
                }
              >
                {isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Get Started"
                )}
              </Button>
            </CardFooter>
          </Card>

          {/* Pro */}
          <Card className="flex flex-col h-full bg-card/10 border-primary shadow-[0_0_30px_-5px_var(--primary)] relative transform md:-translate-y-4 z-10">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary hover:bg-primary px-4 py-1">
                MOST POPULAR
              </Badge>
            </div>
            <CardHeader>
              <CardTitle className="text-xl">Pro</CardTitle>
              <CardDescription>
                For professional designers and brands.
              </CardDescription>
              <div className="text-4xl font-bold mt-4 mb-2">
                €59
                <span className="text-lg font-normal text-muted-foreground">
                  /mo
                </span>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Unlimited
                  Projects
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> 4K Renders
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Vector Die-line
                  (SVG/PDF)
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> No Watermark
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> AI Texture
                  Credits
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Commercial
                  License
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full font-bold"
                disabled={isPending}
                onClick={() =>
                  handleCheckout(
                    process.env.NEXT_PUBLIC_POLAR_PRODUCT_PRO || "",
                  )
                }
              >
                {isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Get Started"
                )}
              </Button>
            </CardFooter>
          </Card>

          {/* Business */}
          <Card className="flex flex-col h-full bg-card/10 border-primary/10 backdrop-blur-sm hover:border-primary/30 transition-colors">
            <CardHeader>
              <CardTitle className="text-xl">Empire</CardTitle>
              <CardDescription>
                For agencies and automated workflows.
              </CardDescription>
              <div className="text-4xl font-bold mt-4 mb-2">
                €99
                <span className="text-lg font-normal text-muted-foreground">
                  /mo
                </span>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Everything in
                  Pro
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> 8K & Video
                  Renders
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Team
                  Collaboration
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> API Access
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> White-label
                  Embedding
                </li>
                <li className="flex items-center gap-3">
                  <CheckIcon className="w-5 h-5 text-primary" /> Priority
                  Support
                </li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                className="w-full"
                disabled={isPending}
                onClick={() =>
                  handleCheckout(
                    process.env.NEXT_PUBLIC_POLAR_PRODUCT_BUSINESS || "",
                  )
                }
              >
                Contact Sales
              </Button>
            </CardFooter>
          </Card>
        </StaggerContainer>

        {/* Feature Comparison Table */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-12">
              Feature Comparison
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-primary/10">
                    <th className="text-left p-4 font-medium text-muted-foreground">
                      Features
                    </th>
                    <th className="p-4 font-bold text-lg">Basic</th>
                    <th className="p-4 font-bold text-lg text-primary">Pro</th>
                    <th className="p-4 font-bold text-lg">Business</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5">
                  <tr>
                    <td className="p-4 font-medium">3D Viewer Quality</td>
                    <td className="p-4 text-center text-muted-foreground">
                      Standard
                    </td>
                    <td className="p-4 text-center font-bold text-primary">
                      High (HDRI)
                    </td>
                    <td className="p-4 text-center">Ultra</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Model Storage</td>
                    <td className="p-4 text-center text-muted-foreground">
                      1GB
                    </td>
                    <td className="p-4 text-center font-bold text-primary">
                      10GB
                    </td>
                    <td className="p-4 text-center">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">Support</td>
                    <td className="p-4 text-center text-muted-foreground">
                      Email
                    </td>
                    <td className="p-4 text-center font-bold text-primary">
                      Priority Email
                    </td>
                    <td className="p-4 text-center">Dedicated Agent</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-medium">SSO & Security</td>
                    <td className="p-4 text-center text-muted-foreground">-</td>
                    <td className="p-4 text-center font-bold text-primary">
                      -
                    </td>
                    <td className="p-4 text-center">
                      <CheckIcon className="w-5 h-5 inline text-primary" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </FadeIn>
        </section>
      </div>

      <div className="mt-32 mb-20">
        <FAQ
          items={[
            {
              question: "Can I cancel my subscription at any time?",
              answer:
                "Yes, you can cancel your subscription at any time from your dashboard. Your access will continue until the end of your current billing period.",
            },
            {
              question: "Is there a free trial available?",
              answer:
                "We offer a 14-day free trial on the Pro plan so you can explore all the advanced features. No credit card required to start.",
            },
            {
              question: "What happens if I exceed my view limits?",
              answer:
                "We'll notify you when you reach 80% and 100% of your limit. If you exceed it, your models will still be visible, but we may ask you to upgrade to a higher plan for the next billing cycle.",
            },
            {
              question: "Do you offer enterprise custom plans?",
              answer:
                "Yes! If you have specific needs, high volume traffic, or need custom integrations, please contact our sales team for a tailored solution.",
            },
            {
              question: "Can I upgrade or downgrade later?",
              answer:
                "Absolutely. You can switch plans at any time. Prorated charges will be applied automatically.",
            },
          ]}
        />
      </div>
    </div>
  );
}
