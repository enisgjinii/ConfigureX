"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Code, Workflow, Zap } from "lucide-react";
import { motion } from "framer-motion";

const FEATURED_INTEGRATIONS = [
  {
    name: "Shopify",
    description: "Add 3D product configurators to your Shopify store with one click.",
    icon: "https://cdn.simpleicons.org/shopify/95BF47",
    color: "#95BF47",
    status: "Available",
    href: "/docs/shopify",
    features: ["Product sync", "Cart integration", "Theme compatible"],
  },
  {
    name: "WooCommerce",
    description: "Seamlessly integrate with your WordPress e-commerce store.",
    icon: "https://cdn.simpleicons.org/woocommerce/96588a",
    color: "#96588a",
    status: "Available",
    href: "/docs/woocommerce",
    features: ["Product mapping", "Checkout integration", "Customizable"],
  },
  {
    name: "Webflow",
    description: "Embed interactive 3D viewers in your Webflow designs.",
    icon: "https://cdn.simpleicons.org/webflow/146EF2",
    color: "#146EF2",
    status: "Available",
    href: "/docs/webflow",
    features: ["Custom code embed", "Responsive", "CMS integration"],
  },
  {
    name: "BigCommerce",
    description: "Enterprise-grade 3D configuration for BigCommerce stores.",
    icon: "https://cdn.simpleicons.org/bigcommerce/0F79FB",
    color: "#0F79FB",
    status: "Beta",
    href: "/docs/bigcommerce",
    features: ["Headless support", "B2B features", "Multi-store"],
  },
];

const ALL_INTEGRATIONS = [
  // Frameworks
  { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB", status: "Available", category: "Frameworks" },
  { name: "Next.js", icon: "https://cdn.simpleicons.org/nextdotjs/000000/ffffff", status: "Available", category: "Frameworks" },
  { name: "Vue.js", icon: "https://cdn.simpleicons.org/vuedotjs/4FC08D", status: "Available", category: "Frameworks" },
  { name: "Angular", icon: "https://cdn.simpleicons.org/angular/DD0031", status: "Beta", category: "Frameworks" },
  { name: "Svelte", icon: "https://cdn.simpleicons.org/svelte/FF3E00", status: "Coming Soon", category: "Frameworks" },
  { name: "Remix", icon: "https://cdn.simpleicons.org/remix/000000/ffffff", status: "Coming Soon", category: "Frameworks" },
  { name: "Astro", icon: "https://cdn.simpleicons.org/astro/BC52EE", status: "Beta", category: "Frameworks" },
  
  // CMS
  { name: "WordPress", icon: "https://cdn.simpleicons.org/wordpress/21759B", status: "Available", category: "CMS" },
  { name: "Squarespace", icon: "https://cdn.simpleicons.org/squarespace/000000/ffffff", status: "Coming Soon", category: "CMS" },
  { name: "Wix", icon: "https://cdn.simpleicons.org/wix/0C6EFC", status: "Coming Soon", category: "CMS" },
  { name: "Contentful", icon: "https://cdn.simpleicons.org/contentful/2478CC", status: "Available", category: "CMS" },
  { name: "Strapi", icon: "https://cdn.simpleicons.org/strapi/2F2E85", status: "Available", category: "CMS" },
  { name: "Sanity", icon: "https://cdn.simpleicons.org/sanity/F03E2F", status: "Beta", category: "CMS" },

  // Automation
  { name: "Zapier", icon: "https://cdn.simpleicons.org/zapier/FF4A00", status: "Available", category: "Automation" },
  { name: "Make", icon: "https://cdn.simpleicons.org/make/00B3CC", status: "Beta", category: "Automation" },
  { name: "n8n", icon: "https://cdn.simpleicons.org/n8n/FF6584", status: "Beta", category: "Automation" },

  // Payments
  { name: "Stripe", icon: "https://cdn.simpleicons.org/stripe/008CDD", status: "Available", category: "Payments" },
  { name: "PayPal", icon: "https://cdn.simpleicons.org/paypal/003087", status: "Available", category: "Payments" },
  { name: "Klarna", icon: "https://cdn.simpleicons.org/klarna/FFB3C7", status: "Coming Soon", category: "Payments" },

  // CRM & Others
  { name: "Salesforce", icon: "https://cdn.simpleicons.org/salesforce/00A1E0", status: "Enterprise", category: "CRM" },
  { name: "HubSpot", icon: "https://cdn.simpleicons.org/hubspot/FF7A59", status: "Enterprise", category: "CRM" },
  { name: "Slack", icon: "https://cdn.simpleicons.org/slack/4A154B", status: "Available", category: "Communication" },
  { name: "Notion", icon: "https://cdn.simpleicons.org/notion/000000/ffffff", status: "Beta", category: "Productivity" },
  { name: "Figma", icon: "https://cdn.simpleicons.org/figma/F24E1E", status: "Beta", category: "Design" },
  { name: "Adobe CC", icon: "https://cdn.simpleicons.org/adobecreativecloud/DA1F26", status: "Coming Soon", category: "Design" },
];

const CATEGORIES = ["All", "E-commerce", "Frameworks", "CMS", "Automation", "Payments", "CRM", "Design"];

import { useEffect, useState } from "react";

// ... existing imports

export default function IntegrationsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background relative overflow-hidden">
      {/* Background with animated particles */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[150px] opacity-20" />
        {/* Animated dots - Client Only */}
        {mounted && [...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-primary/20"
            initial={{
              x: Math.random() * 1000,
              y: Math.random() * 1000,
              scale: Math.random() * 0.5 + 0.5,
              opacity: 0.1,
            }}
            animate={{
              y: [null, Math.random() * -100],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{
              width: Math.random() * 4 + 2 + "px",
              height: Math.random() * 4 + 2 + "px",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16 md:mb-24 relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              title="Connect"
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-r from-primary/20 via-purple-500/20 to-secondary/20 blur-[100px] -z-10 rounded-full"
            />
            <Badge className="mb-4 bg-primary/10 text-primary border-none text-sm py-1.5 px-4">Integrations Ecosystem</Badge>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60 tracking-tight">
              Connect Your Entire Stack
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Supercharge your workflow with <span className="text-foreground font-semibold">50+ integrations</span>. Connect ConfigureX with the tools you already use and love.
            </p>
          </div>
        </FadeIn>

        {/* Workflow Viz Section */}
        <section className="mb-32">
          <FadeIn>
            <div className="p-8 md:p-12 rounded-3xl bg-card/5 border border-primary/10 relative overflow-hidden">
               <div className="grid md:grid-cols-2 gap-12 items-center">
                 <div>
                    <h2 className="text-3xl font-bold mb-6">Automate Your Design-to-Sales Workflow</h2>
                    <ul className="space-y-6">
                      <li className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                          <Workflow className="w-5 h-5 text-blue-500" />
                        </div>
                        <div>
                          <h3 className="font-bold mb-1">Sync Products Instantly</h3>
                          <p className="text-muted-foreground text-sm">Automatically push new 3D configurations to your e-commerce store.</p>
                        </div>
                      </li>
                      <li className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
                          <Zap className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                          <h3 className="font-bold mb-1">Trigger Actions</h3>
                          <p className="text-muted-foreground text-sm">Send order data to your CRM or manufacturing ERP via webhooks.</p>
                        </div>
                      </li>
                    </ul>
                 </div>
                 <div className="relative h-[300px] bg-gradient-to-br from-background/50 to-background/10 rounded-2xl border border-white/5 flex items-center justify-center">
                    {/* Simplified Workflow Viz */}
                    <div className="flex items-center gap-4 relative z-10">
                      <motion.div 
                        className="w-16 h-16 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      >
                         <img src="https://cdn.simpleicons.org/shopify/95BF47" className="w-8 h-8" alt="Shopify" />
                      </motion.div>
                      <motion.div 
                        className="h-1 w-12 bg-gradient-to-r from-primary/40 to-blue-500/40"
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                      <motion.div 
                        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-2xl shadow-primary/30 z-20"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      >
                         <span className="text-2xl font-bold text-white">CX</span>
                      </motion.div>
                       <motion.div 
                        className="h-1 w-12 bg-gradient-to-r from-purple-500/40 to-orange-500/40"
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 1, delay: 1 }}
                      />
                       <motion.div 
                        className="w-16 h-16 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center"
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                      >
                         <img src="https://cdn.simpleicons.org/zapier/FF4A00" className="w-8 h-8" alt="Zapier" />
                      </motion.div>
                    </div>
                    {/* Connecting Lines */}
                    <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none">
                       <path d="M50,150 Q150,50 250,150 T450,150" stroke="url(#gradient)" strokeWidth="2" fill="none" />
                       <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#95BF47" />
                            <stop offset="50%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#f97316" />
                          </linearGradient>
                       </defs>
                    </svg>
                 </div>
               </div>
            </div>
          </FadeIn>
        </section>

        {/* Featured Integrations with 3D Float Effect */}
        <section className="mb-24">
          <FadeIn>
            <h2 className="text-3xl font-bold mb-12 text-center md:text-left">Featured Platforms</h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_INTEGRATIONS.map((integration) => (
              <motion.div
                key={integration.name}
                whileHover={{ y: -10, transition: { duration: 0.2 } }}
                className="h-full"
              >
                <Card className="h-full bg-card/5 border-primary/10 hover:border-primary/30 transition-all group overflow-hidden relative">
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500"
                    style={{ background: `linear-gradient(to bottom right, ${integration.color}, transparent)` }}
                  />
                  
                  <CardHeader>
                    <div className="flex items-center justify-between mb-6">
                      <motion.div 
                        className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center p-3 shadow-lg"
                        style={{ border: `1px solid ${integration.color}40` }}
                        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                      >
                         <img 
                            src={integration.icon} 
                            alt={integration.name}
                            className="w-full h-full object-contain"
                          />
                      </motion.div>
                      <Badge variant="outline" className="text-xs backdrop-blur-md">
                        {integration.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {integration.name}
                    </CardTitle>
                    <CardDescription>{integration.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {integration.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Check className="w-4 h-4 text-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link href={integration.href}>
                      <Button variant="outline" className="w-full rounded-full group/btn hover:bg-primary/10 hover:text-primary border-primary/20">
                        View Docs <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </StaggerContainer>
        </section>

        {/* All Integrations Grid */}
        <section className="mb-24">
          <FadeIn>
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
              <h2 className="text-3xl font-bold">All Integrations</h2>
              <div className="flex gap-2 flex-wrap justify-center">
                {CATEGORIES.map((cat, i) => (
                  <Button
                    key={cat}
                    variant={i === 0 ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {ALL_INTEGRATIONS.map((integration, i) => (
              <motion.div
                key={integration.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="p-4 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/30 transition-all cursor-pointer h-full flex flex-col items-center text-center gap-3 hover:bg-card/10 group">
                  <div className="w-10 h-10 relative grayscale group-hover:grayscale-0 transition-all duration-300">
                     <img 
                        src={integration.icon} 
                        alt={integration.name}
                        className="w-full h-full object-contain"
                      />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm group-hover:text-primary transition-colors">{integration.name}</h3>
                    <p className="text-[10px] text-muted-foreground">{integration.category}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* API Section */}
        <section className="mb-24">
          <FadeIn>
            <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/10 relative overflow-hidden">
               <motion.div 
                className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 5, repeat: Infinity }}
               />
              <div className="grid md:grid-cols-2 gap-10 items-center relative z-10">
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                    <Code className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-3xl font-bold mb-4">Build Custom Integrations</h2>
                  <p className="text-muted-foreground mb-8 text-lg">
                    Use our powerful REST API to build custom integrations for your specific needs.
                    Full TypeScript support and comprehensive documentation included.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link href="/docs/api">
                      <Button size="lg" className="rounded-full shadow-lg shadow-primary/20">
                        API Documentation
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button size="lg" variant="outline" className="rounded-full">
                        Request Integration
                      </Button>
                    </Link>
                  </div>
                </div>
                
                <motion.div 
                  className="bg-background/80 backdrop-blur-sm rounded-xl p-0 font-mono text-sm border border-primary/10 overflow-hidden shadow-2xl"
                  initial={{ rotateY: 10, rotateX: 5 }}
                  whileHover={{ rotateY: 0, rotateX: 0 }}
                  transition={{ type: "spring", stiffness: 100 }}
                >
                  <div className="bg-muted/50 px-4 py-3 border-b border-primary/10 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    <div className="ml-2 text-xs text-muted-foreground">example.ts</div>
                  </div>
                  <div className="p-6 overflow-x-auto">
                    <pre className="text-xs md:text-sm leading-relaxed">
                      <code>
                        <span className="text-muted-foreground">{"// Initialize Client"}</span>{"\n"}
                        <span className="text-purple-400">const</span> client = <span className="text-blue-400">new</span> ConfigureX({"{"}){"\n"}
                        {"  "}apiKey: <span className="text-green-400">{'"ck_live_..."'}</span>{"\n"}
                        {"}"});{"\n\n"}
                        <span className="text-muted-foreground">{"// Create Configuration"}</span>{"\n"}
                        <span className="text-purple-400">const</span> session = <span className="text-blue-400">await</span> client.sessions.create({"{"}{"\n"}
                        {"  "}template: <span className="text-green-400">{'"box-mailer-v2"'}</span>,{"\n"}
                        {"  "}metadata: {"{"} orderId: <span className="text-orange-400">12345</span> {"}"}{"\n"}
                        {"}"});
                      </code>
                    </pre>
                  </div>
                </motion.div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* CTA */}
        <section className="text-center pb-12">
          <FadeIn>
            <motion.div
              whileInView={{ scale: [0.9, 1], opacity: [0, 1] }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-4">Don&apos;t See Your Platform?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                We&apos;re constantly adding new integrations to our ecosystem. Let us know what you need to connect with.
              </p>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="rounded-full h-14 px-8 border-primary/20 hover:bg-primary/5">
                  Request an Integration <ExternalLink className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
