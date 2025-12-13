"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import { EmbedConfigPanel } from "./embed-config-panel";
import { Logo } from "@/components/icons";
import { Loader2 } from "lucide-react";

interface EmbeddedConfiguratorProps {
  clientId: string;
  modelId?: string;
}

// Demo client data - in production this would come from Appwrite
const DEMO_CLIENTS: Record<
  string,
  { name: string; themeColor: string; logoUrl?: string }
> = {
  "1": { name: "Luxury Watches Co", themeColor: "#10b981" },
  "2": { name: "SportGear Inc", themeColor: "#0ea5e9" },
  "3": { name: "Fashion Forward", themeColor: "#f97316" },
  default: { name: "ConfigureX Demo", themeColor: "#10b981" },
};

export function EmbeddedConfigurator({
  clientId,
  modelId,
}: EmbeddedConfiguratorProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [clientData, setClientData] = useState<
    (typeof DEMO_CLIENTS)[string] | null
  >(null);

  useEffect(() => {
    // Simulate fetching client data from Appwrite
    const fetchClientData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const data = DEMO_CLIENTS[clientId] || DEMO_CLIENTS["default"];
      setClientData(data);
      setIsLoading(false);
    };

    fetchClientData();
  }, [clientId]);

  // Listen for postMessage events from parent window
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === "get-configuration") {
        // Send configuration back to parent
        window.parent.postMessage(
          {
            type: "configurex-configuration",
            configuration: {
              clientId,
              modelId,
              // Add current configuration state here
            },
          },
          "*",
        );
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [clientId, modelId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-background"
      style={
        {
          "--client-theme-color": clientData?.themeColor,
        } as React.CSSProperties
      }
    >
      {/* Minimal header for embed */}
      <header className="border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <Logo className="w-6 h-6" style={{ color: clientData?.themeColor }} />
          <span className="font-semibold text-sm">{clientData?.name}</span>
        </div>
      </header>

      {/* Main content */}
      <main className="p-4">
        <div className="grid lg:grid-cols-3 gap-4">
          {/* 3D Viewer */}
          <div className="lg:col-span-2">
            <BabylonViewer className="aspect-[4/3] bg-card rounded-lg border border-border" />
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Drag to rotate • Scroll to zoom • Right-click to pan
            </p>
          </div>

          {/* Compact Configuration Panel */}
          <div className="lg:col-span-1">
            <EmbedConfigPanel themeColor={clientData?.themeColor} />
          </div>
        </div>
      </main>

      {/* Powered by footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-2 text-center bg-background/80 backdrop-blur-sm">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Powered by ConfigureX
        </a>
      </footer>
    </div>
  );
}
