"use client";

import { FadeIn } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { FileText, Mail } from "lucide-react";

export default function TermsPage() {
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
              <FileText className="w-3 h-3 mr-1" /> Terms of Service
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms of Service</h1>
            <p className="text-muted-foreground">Last updated: {lastUpdated}</p>
          </div>
        </FadeIn>

        <div className="prose prose-invert max-w-none">
          <FadeIn delay={0.1}>
            <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 mb-8">
              <p className="text-muted-foreground m-0">
                Welcome to ConfigureX. By accessing or using our website, services, or applications, 
                you agree to be bound by these Terms of Service. Please read them carefully.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.15}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By creating an account or using ConfigureX services, you acknowledge that you have read, 
                understood, and agree to be bound by these Terms. If you do not agree, please do not use 
                our services. We reserve the right to modify these terms at any time, and your continued 
                use constitutes acceptance of any changes.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.2}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">2. Description of Service</h2>
              <p className="text-muted-foreground mb-4">
                ConfigureX provides browser-based 3D product configuration tools, including:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Die-line generation and packaging design tools</li>
                <li>3D visualization and mockup creation</li>
                <li>AI-powered texture and pattern generation</li>
                <li>Export capabilities for print and web</li>
                <li>API access for enterprise integrations</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.25}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">3. User Accounts</h2>
              <p className="text-muted-foreground mb-4">To use certain features, you must create an account. You agree to:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Provide accurate and complete registration information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of any unauthorized use</li>
                <li>Be responsible for all activities under your account</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.3}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">4. License and Usage Rights</h2>
              <p className="text-muted-foreground mb-4">
                <strong className="text-foreground">Your Content:</strong> You retain ownership of content you create or upload. 
                By using our services, you grant us a limited license to process your content for the purpose 
                of providing our services.
              </p>
              <p className="text-muted-foreground mb-4">
                <strong className="text-foreground">Our Services:</strong> We grant you a limited, non-exclusive, non-transferable 
                license to use ConfigureX for your legitimate business or personal use, subject to your subscription tier.
              </p>
              <p className="text-muted-foreground">
                <strong className="text-foreground">Export Rights:</strong> Paid plans include commercial rights to exports. 
                Free tier exports are for personal/non-commercial use only.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.35}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">5. Prohibited Activities</h2>
              <p className="text-muted-foreground mb-4">You agree not to:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Reverse engineer, decompile, or disassemble our proprietary technology</li>
                <li>Use our services to create competing products</li>
                <li>Upload content that infringes intellectual property rights</li>
                <li>Attempt to bypass usage limits or security measures</li>
                <li>Use our services for illegal purposes</li>
                <li>Resell or redistribute our services without authorization</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.4}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">6. Payment and Subscriptions</h2>
              <p className="text-muted-foreground mb-4">For paid services:</p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Prices are in EUR and subject to applicable taxes</li>
                <li>Subscriptions renew automatically unless cancelled</li>
                <li>Refunds are provided according to our refund policy</li>
                <li>We may change pricing with 30 days notice</li>
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.45}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">7. Termination</h2>
              <p className="text-muted-foreground">
                We reserve the right to suspend or terminate accounts that violate these terms, engage in 
                fraudulent activity, or upon your request. Upon termination, your right to use our services 
                ceases immediately. We may retain certain data as required by law.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.5}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">8. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                ConfigureX is provided &quot;as is&quot; without warranties of any kind. To the maximum extent permitted 
                by law, we are not liable for any indirect, incidental, special, consequential, or punitive 
                damages, including loss of profits, data, or business opportunities.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.55}>
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">9. Governing Law</h2>
              <p className="text-muted-foreground">
                These terms are governed by the laws of the State of Delaware, USA, without regard to 
                conflict of law principles. Any disputes shall be resolved in the courts of Delaware.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.6}>
            <section className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" /> Contact
              </h2>
              <p className="text-muted-foreground mb-4">
                For questions about these Terms, please contact us at:
              </p>
              <ul className="text-muted-foreground space-y-2">
                <li><strong className="text-foreground">Email:</strong> legal@configurex.com</li>
                <li><strong className="text-foreground">Address:</strong> ConfigureX Inc., Delaware, USA</li>
              </ul>
            </section>
          </FadeIn>
        </div>

        <FadeIn delay={0.65}>
          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>
              See also: <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link> · <Link href="/legal" className="text-primary hover:underline">Legal Information</Link>
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
