"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PartColorPopupProps {
  partName: string;
  currentColor: string;
  onColorChange: (color: string) => void;
  onClose: () => void;
}

const QUICK_COLORS = [
  { name: "White", value: "#ffffff" },
  { name: "Black", value: "#000000" },
  { name: "Red", value: "#ef4444" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Green", value: "#22c55e" },
  { name: "Yellow", value: "#eab308" },
  { name: "Purple", value: "#a855f7" },
  { name: "Orange", value: "#f97316" },
  { name: "Pink", value: "#ec4899" },
  { name: "Gray", value: "#6b7280" },
  { name: "Cyan", value: "#06b6d4" },
  { name: "Lime", value: "#84cc16" },
];

export function PartColorPopup({
  partName,
  currentColor,
  onColorChange,
  onClose,
}: PartColorPopupProps) {
  const [customColor, setCustomColor] = useState(currentColor);

  const handleColorChange = (color: string) => {
    setCustomColor(color);
    onColorChange(color);
  };

  return (
    <div className="w-80 bg-card/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl overflow-hidden">
      <div className="relative">
        {/* Header */}
        <div className="p-4 border-b border-border/30 bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground text-sm truncate">
                {partName}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Edit color</p>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Color Preview and Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground block">
              Current Color
            </label>
            <div className="flex gap-2">
              <div
                className="w-12 h-12 rounded-lg border-2 border-border/50 shadow-md transition-all hover:border-primary/50"
                style={{ backgroundColor: customColor }}
              />
              <Input
                type="text"
                value={customColor}
                onChange={(e) => handleColorChange(e.target.value)}
                placeholder="#ffffff"
                className="bg-background/50 border-border/50 text-foreground text-sm h-12 font-mono"
              />
              <Input
                type="color"
                value={customColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="w-12 h-12 p-1 bg-background/50 border-border/50 cursor-pointer"
              />
            </div>
          </div>

          {/* Quick Colors */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground block">
              Quick Colors
            </label>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => handleColorChange(color.value)}
                  className={cn(
                    "w-full h-10 rounded-lg border-2 transition-all hover:scale-105 active:scale-95",
                    customColor.toLowerCase() === color.value.toLowerCase()
                      ? "border-primary ring-2 ring-primary/50 shadow-lg shadow-primary/30"
                      : "border-border/50 hover:border-border/80"
                  )}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* RGB Sliders */}
          <div className="space-y-3 pt-2 border-t border-border/20">
            <label className="text-xs font-semibold text-foreground block">
              Adjust RGB
            </label>
            {["R", "G", "B"].map((channel, index) => {
              const rgb = customColor
                .replace(/^#/, "")
                .match(/.{1,2}/g)
                ?.map((hex) => parseInt(hex, 16)) || [255, 255, 255];
              const value = rgb[index];

              return (
                <div key={channel} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground font-medium">
                      {channel}
                    </label>
                    <span className="text-xs font-mono text-foreground bg-background/50 px-2 py-1 rounded">
                      {value}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={value}
                    onChange={(e) => {
                      const newValue = parseInt(e.target.value);
                      const newRGB = [...rgb];
                      newRGB[index] = newValue;
                      const newColor =
                        "#" +
                        newRGB
                          .map((v) => v.toString(16).padStart(2, "0"))
                          .join("");
                      handleColorChange(newColor);
                    }}
                    className="w-full h-2 bg-background/50 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/30 bg-muted/20 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="flex-1 h-9"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
