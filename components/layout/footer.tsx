"use client";

import Link from "next/link";
import { Logo } from "@/components/icons";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Footer() {
  return (
    <footer className="border-t border-primary/10 py-16 px-4 bg-background z-10 relative">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-1 space-y-6">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <span className="font-bold tracking-tight text-xl">ConfigureX</span>
          </div>
          <p className="text-muted-foreground text-sm">
            Empowering businesses with next-generation 3D product configuration
            tools. Build, customize, and sell in 3D.
          </p>
          <div className="flex gap-4">
            <Link
              href="https://www.fiverr.com/enisgjini"
              target="_blank"
              className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-[#1DBF73] hover:text-white transition-colors"
            >
              <Image
                src="/fiverr-logo.jpg"
                alt="Fiverr"
                width={16}
                height={16}
                className="rounded-full"
              />
            </Link>
            {/* Twitter/X Placeholder */}
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Profile Section */}
        <div>
          <h4 className="font-bold mb-4">Meet the Developer</h4>
          <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary/10 border border-primary/10">
            <Avatar className="w-12 h-12 border border-primary/20">
              <AvatarImage
                src="https://enis-gjini.netlify.app/assets/profile.jpg"
                alt="Enis Gjini"
              />
              <AvatarFallback>EG</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-bold text-sm">Enis Gjini</p>
              <p className="text-xs text-muted-foreground mb-2">
                Full Stack Developer
              </p>
              <Link
                href="/contact"
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                Get in touch →
              </Link>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold mb-4">Services</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                3D Configurators
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                Web Applications
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                E-commerce
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                Landing Pages
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                UI/UX Design
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link
                href="/about"
                className="hover:text-primary transition-colors"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/features"
                className="hover:text-primary transition-colors"
              >
                Features
              </Link>
            </li>
            <li>
              <Link
                href="/pricing"
                className="hover:text-primary transition-colors"
              >
                Pricing
              </Link>
            </li>
            <li>
              <Link
                href="/updates"
                className="hover:text-primary transition-colors"
              >
                Changelog
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground/50">
        <p>&copy; 2025 ConfigureX Inc. All rights reserved.</p>
        <div className="flex gap-8 mt-4 md:mt-0">
          <Link
            href="/privacy"
            className="hover:text-primary transition-colors"
          >
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-primary transition-colors">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
