import type React from "react";
import { MicrosoftClarity } from "@/components/analytics/microsoft-clarity";
import { MixpanelAnalytics } from "@/components/analytics/mixpanel";
import { VisitorTracker } from "@/components/analytics/visitor-tracker";
import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://configurex.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "ConfigureX | 3D Product Configurator & Mockup Generator",
    template: "%s | ConfigureX",
  },
  description:
    "Transform your product visualization with ConfigureX. Create stunning 3D mockups, interactive product configurators, and photorealistic renders for packaging, e-commerce, and manufacturing.",
  keywords: [
    "3D product configurator",
    "product mockup generator",
    "3D packaging design",
    "e-commerce product visualization",
    "interactive 3D viewer",
    "die-line generator",
    "packaging mockup",
    "3D rendering software",
    "product customization",
    "AR product preview",
    "Babylon.js configurator",
    "Shopify 3D integration",
  ],
  authors: [{ name: "ConfigureX Team", url: baseUrl }],
  creator: "ConfigureX",
  publisher: "ConfigureX",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    siteName: "ConfigureX",
    title: "ConfigureX | 3D Product Configurator & Mockup Generator",
    description:
      "Transform your product visualization with ConfigureX. Create stunning 3D mockups, interactive product configurators, and photorealistic renders.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ConfigureX - 3D Product Configurator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ConfigureX | 3D Product Configurator",
    description:
      "Create stunning 3D mockups and interactive product configurators with AI-powered texture generation.",
    images: ["/og-image.png"],
    creator: "@configurex",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: baseUrl,
  },
  verification: {
    google: "google0824f6ec2ec39027",
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        {/* Structured Data for Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "ConfigureX",
              url: baseUrl,
              logo: `${baseUrl}/icon.svg`,
              sameAs: [
                "https://twitter.com/configurex",
                "https://linkedin.com/company/configurex",
              ],
              contactPoint: {
                "@type": "ContactPoint",
                email: "support@configurex.com",
                contactType: "customer service",
              },
            }),
          }}
        />
        {/* Structured Data for Software Application */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "ConfigureX",
              applicationCategory: "DesignApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "29",
                priceCurrency: "USD",
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.8",
                ratingCount: "127",
              },
            }),
          }}
        />
        <script src="https://pl28527332.effectivegatecpm.com/28/f2/bc/28f2bc29f8562238f0a677fceef8c76e.js" async />
      </head>
      <body
        className={`${outfit.variable} font-sans antialiased min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>{children}</AuthProvider>
          <Toaster />
          <VisitorTracker />
          <MicrosoftClarity />
          <MixpanelAnalytics />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
