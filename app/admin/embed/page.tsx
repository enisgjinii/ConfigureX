"use client";

import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CopyIcon, CheckIcon, CodeIcon } from "@/components/icons";
import { toast } from "sonner";

// Demo clients
const DEMO_CLIENTS = [
  { id: "1", name: "Luxury Watches Co" },
  { id: "2", name: "SportGear Inc" },
  { id: "3", name: "Fashion Forward" },
];

// Demo models
const DEMO_MODELS = [
  { id: "1", name: "Watch Pro", clientId: "1" },
  { id: "2", name: "Sneaker Classic", clientId: "2" },
  { id: "3", name: "Ring Deluxe", clientId: "1" },
];

export default function EmbedPage() {
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [embedWidth, setEmbedWidth] = useState("100%");
  const [embedHeight, setEmbedHeight] = useState("600");
  const [copied, setCopied] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const filteredModels = selectedClient
    ? DEMO_MODELS.filter((m) => m.clientId === selectedClient)
    : DEMO_MODELS;

  const generateEmbedCode = () => {
    const baseUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://yourapp.com";
    let code = `<script src="${baseUrl}/embed.js"`;
    if (selectedClient && selectedClient !== "all")
      code += ` data-client="${selectedClient}"`;
    if (selectedModel && selectedModel !== "default")
      code += ` data-model="${selectedModel}"`;
    code += ` data-width="${embedWidth}"`;
    code += ` data-height="${embedHeight}px"`;
    code += `></script>`;
    return code;
  };

  const getPreviewUrl = () => {
    const clientId =
      selectedClient && selectedClient !== "all" ? selectedClient : "default";
    let url = `/embed/${clientId}`;
    if (selectedModel && selectedModel !== "default") {
      url += `?model=${selectedModel}`;
    }
    return url;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateEmbedCode());
    setCopied(true);
    toast.success("Embed code copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  // Refresh preview when settings change
  useEffect(() => {
    setPreviewKey((k) => k + 1);
  }, [selectedClient, selectedModel]);

  return (
    <div className="space-y-8">
      <AdminHeader />

      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Embed Generator</h1>
          <p className="text-muted-foreground mt-1">
            Generate embed codes for your clients' websites.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Configuration */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Configure Embed</CardTitle>
                <CardDescription>
                  Select a client and model to generate the embed code
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Client</Label>
                    <Select
                      value={selectedClient}
                      onValueChange={setSelectedClient}
                    >
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Clients (Demo)</SelectItem>
                        {DEMO_CLIENTS.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Model</Label>
                    <Select
                      value={selectedModel}
                      onValueChange={setSelectedModel}
                    >
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default Model</SelectItem>
                        {filteredModels.map((model) => (
                          <SelectItem key={model.id} value={model.id}>
                            {model.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Width</Label>
                    <Input
                      value={embedWidth}
                      onChange={(e) => setEmbedWidth(e.target.value)}
                      placeholder="100%"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Height (px)</Label>
                    <Input
                      value={embedHeight}
                      onChange={(e) => setEmbedHeight(e.target.value)}
                      placeholder="600"
                      className="bg-secondary border-border"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generated Code */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CodeIcon className="w-5 h-5" />
                  Embed Code
                </CardTitle>
                <CardDescription>
                  Copy this code and paste it into your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <pre className="bg-secondary p-4 rounded-lg overflow-x-auto text-sm font-mono whitespace-pre-wrap break-all">
                    <code>{generateEmbedCode()}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <CheckIcon className="w-4 h-4" />
                    ) : (
                      <CopyIcon className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                <div className="mt-4 p-4 bg-secondary/50 rounded-lg">
                  <h4 className="font-medium mb-2">Integration Instructions</h4>
                  <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                    <li>Copy the embed code above</li>
                    <li>
                      {
                        "Paste it into your website's HTML, preferably before the closing </body> tag"
                      }
                    </li>
                    <li>
                      The configurator will automatically load and display
                    </li>
                    <li>Customize styling with CSS if needed</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Preview */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>
                See how the configurator will look when embedded
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="bg-secondary rounded-lg border border-border overflow-hidden"
                style={{
                  height: `${Math.min(Number.parseInt(embedHeight) || 600, 700)}px`,
                }}
              >
                <iframe
                  key={previewKey}
                  src={getPreviewUrl()}
                  className="w-full h-full"
                  style={{ border: "none" }}
                  title="Embed Preview"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                This is a live preview of the embedded configurator
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
