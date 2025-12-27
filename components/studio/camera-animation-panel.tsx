"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
    Film,
    Play,
    Pause,
    RotateCcw,
    X,
    Camera,
    Move,
    ZoomIn,
    Clock,
    Download,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

interface CameraKeyframe {
    id: string;
    time: number; // seconds
    position: { x: number; y: number; z: number };
    target: { x: number; y: number; z: number };
    fov: number;
}

interface AnimationPreset {
    id: string;
    name: string;
    duration: number;
    description: string;
    icon: React.ElementType;
}

const ANIMATION_PRESETS: AnimationPreset[] = [
    { id: "turntable", name: "360° Turntable", duration: 5, description: "Full rotation around model", icon: RotateCcw },
    { id: "zoom-hero", name: "Hero Zoom", duration: 3, description: "Zoom into hero position", icon: ZoomIn },
    { id: "orbit", name: "Orbit Shot", duration: 8, description: "Smooth orbital movement", icon: Camera },
    { id: "pan-reveal", name: "Pan Reveal", duration: 4, description: "Dramatic pan across model", icon: Move },
    { id: "custom", name: "Custom Path", duration: 0, description: "Create your own animation", icon: Film },
];

interface CameraAnimationPanelProps {
    onPreview?: (presetId: string) => void;
    onExport?: (presetId: string, format: string) => void;
    onClose?: () => void;
}

export function CameraAnimationPanel({ onPreview, onExport, onClose }: CameraAnimationPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [selectedPreset, setSelectedPreset] = useState<string | null>("turntable");
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(5);
    const [isExporting, setIsExporting] = useState(false);
    const [exportFormat, setExportFormat] = useState<"mp4" | "gif" | "webm">("mp4");

    const selectedPresetData = ANIMATION_PRESETS.find((p) => p.id === selectedPreset);

    const handlePreview = () => {
        if (selectedPreset && onPreview) {
            setIsPlaying(true);
            onPreview(selectedPreset);

            // Simulate playback
            const playDuration = selectedPresetData?.duration || duration;
            let elapsed = 0;
            const interval = setInterval(() => {
                elapsed += 0.1;
                setCurrentTime(elapsed);
                if (elapsed >= playDuration) {
                    clearInterval(interval);
                    setIsPlaying(false);
                    setCurrentTime(0);
                }
            }, 100);
        }
    };

    const handleExport = async () => {
        if (selectedPreset && onExport) {
            setIsExporting(true);
            await new Promise((r) => setTimeout(r, 3000)); // Simulate export
            onExport(selectedPreset, exportFormat);
            setIsExporting(false);
        }
    };

    const totalDuration = selectedPresetData?.duration || duration;

    return (
        <div className="w-80 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-violet-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                        <Film className="w-4 h-4 text-violet-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Camera Animation
                            <PremiumBadge tier="business" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Animated camera paths
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            <FeatureLock featureId="animations">
                {/* Animation Presets */}
                <div className="p-2 space-y-2">
                    <span className="text-xs font-medium text-muted-foreground px-1">
                        Animation Presets
                    </span>
                    <div className="grid grid-cols-1 gap-1">
                        {ANIMATION_PRESETS.map((preset) => {
                            const isSelected = selectedPreset === preset.id;
                            const PresetIcon = preset.icon;

                            return (
                                <button
                                    key={preset.id}
                                    onClick={() => {
                                        setSelectedPreset(preset.id);
                                        if (preset.duration > 0) setDuration(preset.duration);
                                    }}
                                    className={cn(
                                        "flex items-center gap-3 p-2 rounded-lg transition-all text-left",
                                        isSelected
                                            ? "bg-primary/10 ring-1 ring-primary/30"
                                            : "hover:bg-muted/50"
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                                            isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                                        )}
                                    >
                                        <PresetIcon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-xs font-medium block">{preset.name}</span>
                                        <span className="text-[10px] text-muted-foreground">
                                            {preset.description}
                                        </span>
                                    </div>
                                    {preset.duration > 0 && (
                                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {preset.duration}s
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Duration Control */}
                <div className="px-3 pb-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Duration</span>
                        <span className="font-mono">{duration.toFixed(1)}s</span>
                    </div>
                    <Slider
                        value={[duration]}
                        onValueChange={([v]) => setDuration(v)}
                        min={1}
                        max={30}
                        step={0.5}
                        className="w-full"
                    />
                </div>

                {/* Timeline Preview */}
                <div className="px-3 pb-3 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Preview</span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                            {currentTime.toFixed(1)}s / {totalDuration}s
                        </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-violet-500 transition-all"
                            style={{ width: `${(currentTime / totalDuration) * 100}%` }}
                        />
                    </div>
                    <div className="flex justify-center">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handlePreview}
                            disabled={isPlaying || !selectedPreset}
                            className="gap-2"
                        >
                            {isPlaying ? (
                                <>
                                    <Pause className="w-4 h-4" />
                                    Playing...
                                </>
                            ) : (
                                <>
                                    <Play className="w-4 h-4" />
                                    Preview
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Export Options */}
                <div className="p-3 border-t border-border/50 space-y-3 bg-muted/10">
                    <span className="text-xs font-medium text-muted-foreground">Export Format</span>
                    <div className="flex gap-1">
                        {(["mp4", "gif", "webm"] as const).map((format) => (
                            <button
                                key={format}
                                onClick={() => setExportFormat(format)}
                                className={cn(
                                    "flex-1 px-2 py-1.5 rounded-md text-[10px] font-medium uppercase transition-all",
                                    exportFormat === format
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                                )}
                            >
                                {format}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-2 border-t border-border bg-muted/20">
                    <Button
                        className="w-full gap-2"
                        disabled={!selectedPreset || isExporting}
                        onClick={handleExport}
                    >
                        {isExporting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Exporting...
                            </>
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Export Animation
                            </>
                        )}
                    </Button>
                </div>
            </FeatureLock>
        </div>
    );
}
