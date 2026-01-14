"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Github, Linkedin, Twitter, Youtube, Mail } from "lucide-react";
import { useState } from "react";

const FOOTER_LINKS = {
  products: [
    { label: "Design Studio", href: "/studio" },
    { label: "3D Mockups", href: "/mockups" },
    { label: "AI Texture Studio", href: "/studio/images" },
    { label: "Die-line Generator", href: "/tools" },
    { label: "Templates", href: "/templates" },
  ],
  resources: [
    { label: "Documentation", href: "/docs" },
    { label: "Blog", href: "/blog" },
    { label: "Help Center", href: "/help" },
    { label: "Integrations", href: "/integrations" },
    { label: "API Reference", href: "/docs/api" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
    { label: "Showcase", href: "/showcase" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/legal" },
  ],
};

const SOCIAL_LINKS = [
  { icon: Twitter, href: "https://twitter.com/configurex", label: "Twitter" },
  { icon: Github, href: "https://github.com/configurex", label: "GitHub" },
  { icon: Linkedin, href: "https://linkedin.com/company/configurex", label: "LinkedIn" },
  { icon: Youtube, href: "https://youtube.com/@configurex", label: "YouTube" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="border-t border-primary/10 pt-16 pb-8 px-4 bg-background z-10 relative">
      <div className="max-w-7xl mx-auto">
        {/* Newsletter Section */}
        <div className="mb-16 p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/5 border border-primary/20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-2">Stay Updated</h3>
              <p className="text-muted-foreground">
                Get the latest updates, tutorials, and packaging tips delivered to your inbox.
              </p>
            </div>
            <div>
              {subscribed ? (
                <div className="flex items-center gap-2 text-primary font-medium">
                  <span className="text-2xl">✓</span> Thanks for subscribing!
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-3">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 bg-background/50 border-primary/20 flex-1"
                    required
                  />
                  <Button type="submit" size="lg" className="rounded-full px-6 shrink-0">
                    Subscribe <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </form>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                No spam, unsubscribe anytime. Read our <Link href="/privacy" className="text-primary hover:underline">privacy policy</Link>.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Brand Column */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Logo className="w-8 h-8 text-primary" />
              <span className="font-bold tracking-tight text-xl">ConfigureX</span>
            </Link>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              Empowering businesses with next-generation 3D product configuration tools. Build, customize, and sell in 3D.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-2">
              {SOCIAL_LINKS.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-bold mb-4">Products</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {FOOTER_LINKS.products.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-bold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {FOOTER_LINKS.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Developer Card */}
          <div>
            <h4 className="font-bold mb-4">Developer</h4>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-secondary/10 border border-primary/10">
              <Avatar className="w-10 h-10 border border-primary/20">
                <AvatarImage
                  src="https://enis-gjini.netlify.app/assets/profile.jpg"
                  alt="Enis Gjini"
                />
                <AvatarFallback>EG</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-bold text-sm">Enis Gjini</p>
                <p className="text-xs text-muted-foreground mb-2">Full Stack Dev</p>
                <Link
                  href="/contact"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3 h-3" /> Contact
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground/60">
          <p>&copy; {new Date().getFullYear()} ConfigureX Inc. All rights reserved.</p>
          <div className="flex flex-wrap gap-6 justify-center">
            {FOOTER_LINKS.legal.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
