import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Logo, CubeIcon, PaletteIcon, CodeIcon, UsersIcon } from "@/components/icons"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8 text-primary" />
            <span className="font-bold text-xl">ConfigureX</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/demo">
              <Button variant="ghost" size="sm">
                Demo
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Now with Babylon.js 7.0
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Embeddable 3D Product
            <span className="text-primary"> Configurators</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Let your customers customize products in real-time with interactive 3D viewers. Easy to embed, powerful to
            configure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                View Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">Platform Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CubeIcon className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">3D Viewer</CardTitle>
                <CardDescription>Powered by Babylon.js with smooth controls and real-time rendering</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <PaletteIcon className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Customization</CardTitle>
                <CardDescription>Materials, colors, textures, and text engraving with safe areas</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CodeIcon className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Easy Embed</CardTitle>
                <CardDescription>One-line script to embed configurators on any website</CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <UsersIcon className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Multi-Client</CardTitle>
                <CardDescription>Manage multiple clients with custom branding and models</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 border-t border-border bg-secondary/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Upload Model</h3>
              <p className="text-sm text-muted-foreground">
                Upload your GLB/GLTF 3D model and configure materials, colors, and safe areas
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">Customize Options</h3>
              <p className="text-sm text-muted-foreground">
                Define which parts can be customized and set available colors and textures
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Embed & Go</h3>
              <p className="text-sm text-muted-foreground">Copy the embed code and paste it into your website. Done!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-4">Simple Pricing</h2>
          <p className="text-muted-foreground text-center mb-12">Choose the plan that fits your business</p>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Basic</CardTitle>
                <div className="text-3xl font-bold">
                  €29<span className="text-lg font-normal text-muted-foreground">/mo</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> 1 Model
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Basic customization
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Embed script
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Email support
                  </li>
                </ul>
                <Link href="/register?plan=basic" className="block mt-6">
                  <Button variant="outline" className="w-full bg-transparent">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-card border-primary border-2 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full">
                Popular
              </div>
              <CardHeader>
                <CardTitle>Pro</CardTitle>
                <div className="text-3xl font-bold">
                  €59<span className="text-lg font-normal text-muted-foreground">/mo</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> 5 Models
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Advanced customization
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Custom branding
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Snapshot export
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Priority support
                  </li>
                </ul>
                <Link href="/register?plan=pro" className="block mt-6">
                  <Button className="w-full">Get Started</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Business</CardTitle>
                <div className="text-3xl font-bold">
                  €99<span className="text-lg font-normal text-muted-foreground">/mo</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Unlimited models
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> GIF export
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> API access
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Analytics
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary">✓</span> Dedicated support
                  </li>
                </ul>
                <Link href="/register?plan=business" className="block mt-6">
                  <Button variant="outline" className="w-full bg-transparent">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo className="w-6 h-6 text-primary" />
            <span className="font-semibold">ConfigureX</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground transition-colors">
              Register
            </Link>
            <Link href="/admin" className="hover:text-foreground transition-colors">
              Admin
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">Powered by Appwrite & Babylon.js</p>
        </div>
      </footer>
    </div>
  )
}
