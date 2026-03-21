"use client";

import { FadeIn } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Building, FileText, Shield, Cookie, Scale, Globe, Mail } from "lucide-react";

const LEGAL_DOCUMENTS = [
  {
    title: "Terms of Service",
    description: "Rules and conditions for using ConfigureX services",
    href: "/terms",
    icon: FileText,
    lastUpdated: "January 14, 2026",
  },
  {
    title: "Privacy Policy",
    description: "How we collect, use, and protect your personal data",
    href: "/privacy",
    icon: Shield,
    lastUpdated: "January 14, 2026",
  },
  {
    title: "Cookie Policy",
    description: "Information about cookies and tracking technologies",
    href: "#cookies",
    icon: Cookie,
    lastUpdated: "January 14, 2026",
  },
];

const COMPANY_INFO = {
  name: "ConfigureX Inc.",
  type: "Delaware C-Corporation",
  location: "Delaware, USA",
  registration: "Registered with the Delaware Division of Corporations",
};

export default function LegalPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] rounded-full bg-primary/5 blur-[100px] opacity-30" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">
              <Scale className="w-3 h-3 mr-1" /> Legal
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Legal Information</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              All legal documents and company information for ConfigureX.
            </p>
          </div>
        </FadeIn>

        {/* Legal Documents */}
        <section className="mb-12">
          <FadeIn delay={0.1}>
            <h2 className="text-2xl font-bold mb-6">Legal Documents</h2>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-4">
            {LEGAL_DOCUMENTS.map((doc, i) => (
              <FadeIn key={doc.title} delay={0.15 + i * 0.05}>
                <Link href={doc.href}>
                  <Card className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all h-full group cursor-pointer">
                    <CardHeader>
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <doc.icon className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {doc.title}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {doc.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Updated: {doc.lastUpdated}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Company Information */}
        <section className="mb-12">
          <FadeIn delay={0.3}>
            <div className="p-6 md:p-8 rounded-2xl bg-card/5 border border-primary/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Company Information</h2>
                  <p className="text-sm text-muted-foreground">Legal entity details</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Legal Name</p>
                  <p className="font-medium">{COMPANY_INFO.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Entity Type</p>
                  <p className="font-medium">{COMPANY_INFO.type}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Jurisdiction</p>
                  <p className="font-medium">{COMPANY_INFO.location}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Registration</p>
                  <p className="font-medium">{COMPANY_INFO.registration}</p>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* Cookie Policy */}
        <section className="mb-12" id="cookies">
          <FadeIn delay={0.35}>
            <div className="p-6 md:p-8 rounded-2xl bg-card/5 border border-primary/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Cookie className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Cookie Policy</h2>
                  <p className="text-sm text-muted-foreground">How we use cookies and tracking</p>
                </div>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  ConfigureX uses cookies to enhance your experience. By continuing to use our site, 
                  you consent to our use of cookies as described below.
                </p>
                <div>
                  <h3 className="font-bold text-foreground mb-2">Essential Cookies</h3>
                  <p>Required for authentication, security, and core functionality. Cannot be disabled.</p>
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-2">Analytics Cookies</h3>
                  <p>Help us understand how visitors interact with our site (Google Analytics, Microsoft Clarity).</p>
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-2">Preference Cookies</h3>
                  <p>Remember your settings like theme preference and language.</p>
                </div>
                <p>
                  You can control cookies through your browser settings. Note that disabling certain 
                  cookies may affect functionality.
                </p>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* GDPR/Compliance */}
        <section className="mb-12">
          <FadeIn delay={0.4}>
            <div className="p-6 md:p-8 rounded-2xl bg-card/5 border border-primary/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Compliance & Data Protection</h2>
                  <p className="text-sm text-muted-foreground">Regulatory compliance information</p>
                </div>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  ConfigureX is committed to protecting your data and complying with applicable regulations:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong className="text-foreground">GDPR:</strong> We comply with the EU General Data Protection Regulation for European users</li>
                  <li><strong className="text-foreground">CCPA:</strong> California residents have additional rights under the California Consumer Privacy Act</li>
                  <li><strong className="text-foreground">Data Portability:</strong> You can request an export of your data at any time</li>
                  <li><strong className="text-foreground">Right to Erasure:</strong> You can request deletion of your personal data</li>
                </ul>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* Contact */}
        <section>
          <FadeIn delay={0.45}>
            <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
              <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Legal Inquiries</h2>
              <p className="text-muted-foreground mb-4">
                For legal questions or data protection requests, contact us at:
              </p>
              <a 
                href="mailto:legal@configurex.com" 
                className="text-primary font-medium hover:underline"
              >
                legal@configurex.com
              </a>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
