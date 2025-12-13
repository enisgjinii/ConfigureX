"use client";

import type React from "react";

import { useState } from "react";
import { useConfiguratorStore } from "@/lib/store";
import { viewerEvents, VIEWER_EVENTS } from "@/lib/viewer-events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface EmbedConfigPanelProps {
  themeColor?: string;
}

// Demo color options
const DEMO_COLORS = [
  { id: "emerald", name: "Emerald", hex: "#10b981" },
  { id: "ocean", name: "Ocean Blue", hex: "#0ea5e9" },
  { id: "sunset", name: "Sunset", hex: "#f97316" },
  { id: "rose", name: "Rose", hex: "#f43f5e" },
  { id: "slate", name: "Slate", hex: "#64748b" },
  { id: "gold", name: "Gold", hex: "#eab308" },
];

export function EmbedConfigPanel({ themeColor }: EmbedConfigPanelProps) {
  const { engravingText, setEngravingText, setMaterialColor } =
    useConfiguratorStore();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const handleColorSelect = (colorId: string) => {
    setSelectedColor(colorId);
    setMaterialColor("body", colorId);
    viewerEvents.emit(VIEWER_EVENTS.SET_COLOR, colorId);
  };

  const handleAddToCart = () => {
    toast.success("Configuration saved! Redirecting to checkout...");
  };

  const handleSaveConfig = () => {
    toast.success("Configuration saved!");
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Customize Your Product</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Color Selection */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Select Color</Label>
          <div className="grid grid-cols-6 gap-2">
            {DEMO_COLORS.map((color) => (
              <button
                key={color.id}
                className={cn(
                  "w-8 h-8 rounded-md transition-all hover:scale-110",
                  selectedColor === color.id &&
                    "ring-2 ring-offset-2 ring-offset-card",
                )}
                style={
                  {
                    backgroundColor: color.hex,
                    "--tw-ring-color": themeColor || "var(--primary)",
                  } as React.CSSProperties
                }
                onClick={() => handleColorSelect(color.id)}
                title={color.name}
              />
            ))}
          </div>
          {selectedColor && (
            <p className="text-xs text-muted-foreground">
              Selected: {DEMO_COLORS.find((c) => c.id === selectedColor)?.name}
            </p>
          )}
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">
            Custom Engraving
          </Label>
          <Input
            placeholder="Enter your text..."
            value={engravingText}
            onChange={(e) => setEngravingText(e.target.value)}
            maxLength={20}
            className="bg-secondary border-border h-9 text-sm"
          />
          <p className="text-xs text-muted-foreground">
            {engravingText.length}/20 characters
          </p>
        </div>

        {/* Preview */}
        {engravingText && (
          <div className="p-3 bg-secondary rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Preview:</p>
            <p className="font-medium">{engravingText}</p>
          </div>
        )}

        {/* Actions */}
        <div className="pt-2 space-y-2">
          <Button
            className="w-full h-10"
            style={{ backgroundColor: themeColor }}
            onClick={handleAddToCart}
          >
            Add to Cart
          </Button>
          <Button
            variant="outline"
            className="w-full h-9 text-sm bg-transparent"
            onClick={handleSaveConfig}
          >
            Save Configuration
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
