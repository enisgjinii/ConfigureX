import { Button } from "@/components/ui/button";
import { ArrowRight, Box, Package, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function MockupsPage() {
  return (
    <div className="bg-background min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl mb-6">
            Premium Packaging Mockups
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-muted-foreground">
            Explore our library of high-quality, 3D packaging mockups. From
            boxes to bottles, customize everything in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {categories.map((category) => (
            <div
              key={category.title}
              className="group relative rounded-2xl overflow-hidden border border-border/50 bg-card hover:shadow-2xl transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted/50 relative">
                {/* Placeholder for category image */}
                <div className="absoloute inset-0 flex items-center justify-center h-full w-full text-muted-foreground/20">
                  <category.icon className="w-24 h-24" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-2xl font-bold">{category.title}</h3>
                  <p className="text-sm opacity-90">
                    {category.count} Templates
                  </p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-muted-foreground mb-4">
                  {category.description}
                </p>
                <Link href={category.href}>
                  <Button
                    variant="outline"
                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  >
                    View Collection <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-primary/5 border border-primary/10 p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Can&apos;t find what you need?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Our design team adds new mockups weekly. You can also request a
            custom die-line or model.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg">Request Mockup</Button>
            <Link href="/admin/packaging">
              <Button size="lg" variant="outline">
                Try Die-line Generator
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const categories = [
  {
    title: "Boxes & Cartons",
    description:
      "Mailer boxes, folding cartons, product boxes, and rigid setup boxes.",
    count: "120+",
    icon: Box,
    href: "/mockups/boxes",
  },
  {
    title: "Bottles & Jars",
    description:
      "Glass bottles, plastic containers, cosmetic jars, and beverage cans.",
    count: "85+",
    icon: Package,
    href: "/mockups/bottles",
  },
  {
    title: "Pouches & Bags",
    description:
      "Stand-up pouches, sachet bags, coffee bags, and shopping bags.",
    count: "50+",
    icon: ShoppingBag,
    href: "/mockups/pouches",
  },
];
