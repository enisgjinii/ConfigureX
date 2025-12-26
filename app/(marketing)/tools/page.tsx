import { Button } from "@/components/ui/button";
import { ArrowRight, Box, Cpu, Grid3X3, Layers, Wand2 } from "lucide-react";
import Link from "next/link";

export default function ToolsPage() {
  return (
    <div className="bg-background min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl mb-6">
            Professional Packaging Tools
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-muted-foreground">
            Everything you need to design, visualize, and print-ready your
            packaging. All in one browser-based workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tools.map((tool) => (
            <div
              key={tool.title}
              className="group p-8 rounded-3xl border border-border/50 bg-card hover:bg-muted/50 hover:shadow-xl transition-all duration-300"
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${tool.color} text-white shadow-lg`}
              >
                <tool.icon className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold mb-3">{tool.title}</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {tool.description}
              </p>
              <ul className="space-y-2 mb-8">
                {tool.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center text-sm font-medium"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/60 mr-2" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href={tool.href}>
                <Button
                  className="w-full"
                  variant={tool.primary ? "default" : "outline"}
                >
                  {tool.action}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const tools = [
  {
    title: "Die-line Generator",
    description:
      "Create parametric packaging patterns instantly. Input your dimensions and get a production-ready definition.",
    icon: Box,
    color: "bg-blue-500",
    features: ["Custom Dimensions", "Standard Libraries", "SVG/PDF Export"],
    action: "Try Generator",
    href: "/admin/packaging",
    primary: true,
  },
  {
    title: "3D Design Editor",
    description:
      "Visualize your artwork on 3D models in real-time. Drag and drop your designs and see them fold onto the box.",
    icon: Layers,
    color: "bg-purple-500",
    features: ["Real-time Wrapping", "Material Library", "Lighting Studio"],
    action: "Open Editor",
    href: "/admin/models",
    primary: false,
  },
  {
    title: "AI Texture Studio",
    description:
      "Generate unique patterns and textures using AI. Describe what you want and apply it directly to your packaging.",
    icon: Wand2,
    color: "bg-emerald-500",
    features: ["Text-to-Texture", "Seamless Patterns", "High Resolution"],
    action: "Generate Textures",
    href: "/admin/ai-studio",
    primary: false,
  },
];
