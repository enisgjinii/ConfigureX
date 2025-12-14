import { Button } from "@/components/ui/button";
import { Check, ShieldCheck, Zap, Users2 } from "lucide-react";
import Link from "next/link";

export default function BusinessPage() {
  return (
    <div className="bg-background min-h-screen pt-20">
      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl mb-6">
          Enterprise Packaging Solutions
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-muted-foreground mb-10">
          Scale your packaging workflow with API access, team collaboration, and
          dedicated support. Perfect for agencies and manufacturing networks.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button size="lg" className="px-8">
            Contact Sales
          </Button>
          <Button size="lg" variant="outline" className="px-8">
            View API Docs
          </Button>
        </div>
      </div>

      {/* Solutions Grid */}
      <div className="bg-muted/30 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold">Headless API</h3>
              <p className="text-muted-foreground">
                Integrate our 3D rendering engine directly into your e-commerce
                store or internal ERP. Generate renders programmatically.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Users2 className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold">Team Collaboration</h3>
              <p className="text-muted-foreground">
                Shared workspaces for your design team. Manage assets, review
                mockups, and control access rights centrally.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold">Private Cloud</h3>
              <p className="text-muted-foreground">
                Run ConfigureX on your own private cloud instance or on-premise
                for maximum security and performance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl font-bold mb-6">
          Ready to upgrade your workflow?
        </h2>
        <div className="bg-card border border-border rounded-2xl p-8 md:p-12 shadow-lg flex flex-col md:flex-row items-center justify-between gap-8 text-left">
          <div>
            <h3 className="text-2xl font-bold mb-2">
              ConfigureX for Enterprise
            </h3>
            <ul className="space-y-2 mt-4">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" /> Unlimited API Calls
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" /> SSO & SAML
                Integration
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" /> Dedicated Success
                Manager
              </li>
            </ul>
          </div>
          <div className="shrink-0">
            <Button size="lg" className="w-full md:w-auto">
              Get a Custom Quote
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
