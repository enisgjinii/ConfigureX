"use client";

import { BabylonViewer } from "./babylon-viewer";
import { ConfiguratorPanel } from "./configurator-panel";
import { Logo } from "@/components/icons";

interface ProductConfiguratorProps {
  modelUrl?: string;
  clientName?: string;
  brandColor?: string;
}

export function ProductConfigurator({
  modelUrl,
  clientName = "ConfigureX",
  brandColor,
}: ProductConfiguratorProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo
              className="w-8 h-8"
              style={{ color: brandColor || "var(--primary)" }}
            />
            <span className="font-semibold text-lg">{clientName}</span>
          </div>
          <p className="text-sm text-muted-foreground hidden sm:block">
            3D Product Configurator
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* 3D Viewer */}
          <div className="lg:col-span-2">
            <BabylonViewer
              modelUrl={modelUrl}
              className="aspect-[4/3] lg:aspect-[16/10] bg-card rounded-lg border border-border"
            />
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Drag to rotate, scroll to zoom, right-click to pan
            </p>
          </div>

          {/* Configuration Panel */}
          <div className="lg:col-span-1">
            <ConfiguratorPanel />
          </div>
        </div>
      </main>
    </div>
  );
}
