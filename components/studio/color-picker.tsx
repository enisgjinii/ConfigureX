"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Pipette, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
    color: string;
    onChange: (color: string) => void;
    presets?: string[];
    className?: string;
}

const DEFAULT_PRESETS = [
    "#ffffff", "#f3f4f6", "#e5e7eb", "#9ca3af", "#6b7280", "#374151", "#1f2937", "#111827", "#000000",
    "#fef2f2", "#fee2e2", "#fca5a5", "#f87171", "#ef4444", "#dc2626", "#b91c1c", "#991b1b", "#7f1d1d",
    "#fff7ed", "#ffedd5", "#fdba74", "#fb923c", "#f97316", "#ea580c", "#c2410c", "#9a3412", "#7c2d12",
    "#fefce8", "#fef9c3", "#fde047", "#facc15", "#eab308", "#ca8a04", "#a16207", "#854d0e", "#713f12",
    "#f0fdf4", "#dcfce7", "#86efac", "#4ade80", "#22c55e", "#16a34a", "#15803d", "#166534", "#14532d",
    "#ecfeff", "#cffafe", "#67e8f9", "#22d3ee", "#06b6d4", "#0891b2", "#0e7490", "#155e75", "#164e63",
    "#eff6ff", "#dbeafe", "#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a",
    "#f5f3ff", "#ede9fe", "#c4b5fd", "#a78bfa", "#8b5cf6", "#7c3aed", "#6d28d9", "#5b21b6", "#4c1d95",
    "#fdf4ff", "#fae8ff", "#f0abfc", "#e879f9", "#d946ef", "#c026d3", "#a21caf", "#86198f", "#701a75",
    "#fdf2f8", "#fce7f3", "#f9a8d4", "#f472b6", "#ec4899", "#db2777", "#be185d", "#9d174d", "#831843",
];

export function ColorPicker({
    color,
    onChange,
    presets = DEFAULT_PRESETS,
    className,
}: ColorPickerProps) {
    const [localColor, setLocalColor] = useState(color);
    const [isOpen, setIsOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setLocalColor(color);
    }, [color]);

    const handleApply = () => {
        onChange(localColor);
        setIsOpen(false);
    };

    const handleCancel = () => {
        setLocalColor(color);
        setIsOpen(false);
    };

    // Convert hex to HSL for the sliders
    const hexToHsl = (hex: string): [number, number, number] => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (!result) return [0, 0, 50];

        let r = parseInt(result[1], 16) / 255;
        let g = parseInt(result[2], 16) / 255;
        let b = parseInt(result[3], 16) / 255;

        const max = Math.max(r, g, b),
            min = Math.min(r, g, b);
        let h = 0,
            s = 0;
        const l = (max + min) / 2;

        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r:
                    h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                    break;
                case g:
                    h = ((b - r) / d + 2) / 6;
                    break;
                case b:
                    h = ((r - g) / d + 4) / 6;
                    break;
            }
        }

        return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    };

    const hslToHex = (h: number, s: number, l: number): string => {
        s /= 100;
        l /= 100;
        const a = s * Math.min(l, 1 - l);
        const f = (n: number) => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color)
                .toString(16)
                .padStart(2, "0");
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    };

    const [hue, saturation, lightness] = hexToHsl(localColor);

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <button
                    className={cn(
                        "w-8 h-8 rounded-lg border-2 border-border shadow-sm transition-all hover:scale-105",
                        className
                    )}
                    style={{ backgroundColor: color }}
                />
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
                <div className="space-y-4">
                    {/* Current Color Preview */}
                    <div className="flex items-center gap-2">
                        <div
                            className="w-10 h-10 rounded-lg border"
                            style={{ backgroundColor: localColor }}
                        />
                        <input
                            ref={inputRef}
                            type="text"
                            value={localColor}
                            onChange={(e) => setLocalColor(e.target.value)}
                            className="flex-1 px-2 py-1 text-sm font-mono rounded border bg-background"
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => inputRef.current?.click()}
                        >
                            <Pipette className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Hue Slider */}
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Hue</label>
                        <div
                            className="h-3 rounded-full"
                            style={{
                                background:
                                    "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
                            }}
                        >
                            <Slider
                                value={[hue]}
                                max={360}
                                step={1}
                                onValueChange={([h]) =>
                                    setLocalColor(hslToHex(h, saturation, lightness))
                                }
                                className="[&_[role=slider]]:bg-white [&_[role=slider]]:border-2"
                            />
                        </div>
                    </div>

                    {/* Saturation Slider */}
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Saturation</label>
                        <Slider
                            value={[saturation]}
                            max={100}
                            step={1}
                            onValueChange={([s]) => setLocalColor(hslToHex(hue, s, lightness))}
                        />
                    </div>

                    {/* Lightness Slider */}
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Lightness</label>
                        <Slider
                            value={[lightness]}
                            max={100}
                            step={1}
                            onValueChange={([l]) =>
                                setLocalColor(hslToHex(hue, saturation, l))
                            }
                        />
                    </div>

                    {/* Preset Colors */}
                    <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Presets</label>
                        <div className="grid grid-cols-9 gap-1">
                            {presets.slice(0, 27).map((preset) => (
                                <button
                                    key={preset}
                                    className={cn(
                                        "w-5 h-5 rounded border transition-all hover:scale-110",
                                        localColor === preset && "ring-2 ring-primary ring-offset-1"
                                    )}
                                    style={{ backgroundColor: preset }}
                                    onClick={() => setLocalColor(preset)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2 pt-2 border-t">
                        <Button variant="ghost" size="sm" onClick={handleCancel}>
                            <X className="h-3 w-3 mr-1" />
                            Cancel
                        </Button>
                        <Button size="sm" onClick={handleApply}>
                            <Check className="h-3 w-3 mr-1" />
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
