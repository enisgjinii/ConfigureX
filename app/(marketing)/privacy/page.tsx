"use client";

import { FadeIn } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Shield, Mail } from "lucide-react";

export default function PrivacyPage() {
  const lastUpdated = "January 14, 2026";

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] rounded-full bg-primary/5 blur-[100px] opacity-30" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">
              <Shield className="w-3 h-3 mr-1" /> Privacy Policy
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: {lastUpdated}</p>
          </div>
        </FadeIn>

        <div className="prose prose-invert max-w-none">
          <FadeIn delay={0.1}>
            <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 mb-8">
              <p className="text-muted-foreground m-0">
                Your privacy is important to us. This Privacy Policy explains how ConfigureX Inc. 
                (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, uses, discloses, and safeguards your information 
                when you use our website and services.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.15}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">1. Information We Collect</h2>
              <p className="text-muted-foreground mb-4">We collect information you provide directly to us:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li><strong className="text-foreground">Account Information:</strong> Name, email address, and password when you register</li>
                <li><strong className="text-foreground">Profile Information:</strong> Company name, job title, and profile picture</li>
                <li><strong className="text-foreground">Payment Information:</strong> Billing address and payment method details (processed securely by Stripe)</li>
                <li><strong className="text-foreground">Content:</strong> 3D models, textures, images, and configurations you create or upload</li>
                <li><strong className="text-foreground">Communications:</strong> Messages sent through our contact forms or support channels</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.2}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">2. How We Use Your Information</h2>
              <p className="text-muted-foreground mb-4">We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Provide, maintain, and improve our services</li>
                <li>Process transactions and send related information</li>
                <li>Send technical notices, updates, and support messages</li>
                <li>Respond to your comments, questions, and customer service requests</li>
                <li>Monitor and analyze trends, usage, and activities</li>
                <li>Detect, investigate, and prevent fraudulent transactions and abuse</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.25}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">3. Cookies and Tracking</h2>
              <p className="text-muted-foreground mb-4">We use cookies and similar technologies to:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li><strong className="text-foreground">Essential Cookies:</strong> Required for authentication and security</li>
                <li><strong className="text-foreground">Analytics Cookies:</strong> Help us understand how you use our services (Google Analytics, Microsoft Clarity)</li>
                <li><strong className="text-foreground">Preference Cookies:</strong> Remember your settings and preferences</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                You can control cookie preferences through your browser settings.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.3}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. Data Sharing</h2>
              <p className="text-muted-foreground mb-4">We do not sell your personal information. We may share information with:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li><strong className="text-foreground">Service Providers:</strong> Third parties that perform services on our behalf (hosting, payment processing, analytics)</li>
                <li><strong className="text-foreground">Legal Requirements:</strong> When required by law or to protect our rights</li>
                <li><strong className="text-foreground">Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.35}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Data Security</h2>
              <p className="text-muted-foreground">
                We implement appropriate technical and organizational measures to protect your personal 
                information, including encryption in transit (TLS) and at rest. However, no method of 
                transmission over the Internet is 100% secure.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.4}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. Your Rights</h2>
              <p className="text-muted-foreground mb-4">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Access, correct, or delete your personal information</li>
                <li>Object to or restrict certain processing</li>
                <li>Data portability (receive your data in a structured format)</li>
                <li>Withdraw consent at any time</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.45}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">7. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your information for as long as your account is active or as needed to provide 
                services. We may retain certain information as required by law or for legitimate business purposes.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.5}>
            <section className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" /> Contact Us
              </h2>
              <p className="text-muted-foreground mb-4">
                If you have questions about this Privacy Policy, please contact us at:
              </p>
              <ul className="text-muted-foreground space-y-2">
                <li><strong className="text-foreground">Email:</strong> privacy@configurex.com</li>
                <li><strong className="text-foreground">Address:</strong> ConfigureX Inc., Delaware, USA</li>
              </ul>
            </section>
          </FadeIn>
        </div>

        <FadeIn delay={0.55}>
          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>
              See also: <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link> · <Link href="/legal" className="text-primary hover:underline">Legal Information</Link>
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
