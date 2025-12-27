"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Camera,
    Video,
    Download,
    Check,
    Lock,
    Loader2,
    Image as ImageIcon,
    Film,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { UpgradeModal } from "./upgrade-modal";

interface ExportQuality {
    id: string;
    label: string;
    resolution: string;
    tier: "free" | "pro" | "business";
    featureId: string;
}

const SCREENSHOT_QUALITIES: ExportQuality[] = [
    { id: "hd", label: "HD", resolution: "1920×1080", tier: "free", featureId: "" },
    { id: "2k", label: "2K", resolution: "2560×1440", tier: "free", featureId: "" },
    { id: "4k", label: "4K", resolution: "3840×2160", tier: "pro", featureId: "export4K" },
    { id: "8k", label: "8K", resolution: "7680×4320", tier: "business", featureId: "export8K" },
];

const VIDEO_QUALITIES: ExportQuality[] = [
    { id: "gif", label: "GIF", resolution: "480p", tier: "free", featureId: "" },
    { id: "720p", label: "720p MP4", resolution: "1280×720", tier: "free", featureId: "" },
    { id: "1080p", label: "1080p MP4", resolution: "1920×1080", tier: "pro", featureId: "videoExport" },
    { id: "4k", label: "4K MP4", resolution: "3840×2160", tier: "business", featureId: "video4K" },
];

interface ExportPanelProps {
    onExportScreenshot?: (quality: string) => void;
    onExportVideo?: (quality: string) => void;
    onClose?: () => void;
}

export function ExportPanel({
    onExportScreenshot,
    onExportVideo,
    onClose,
}: ExportPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [selectedScreenshotQuality, setSelectedScreenshotQuality] = useState("hd");
    const [selectedVideoQuality, setSelectedVideoQuality] = useState("gif");
    const [isExporting, setIsExporting] = useState(false);
    const [exportType, setExportType] = useState<"screenshot" | "video" | null>(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [upgradeFeature, setUpgradeFeature] = useState<string>("");
    const [upgradeTier, setUpgradeTier] = useState<"pro" | "business">("pro");
    const [includeWatermark, setIncludeWatermark] = useState(!canAccessFeature("noWatermark"));

    const handleExportScreenshot = async () => {
        const quality = SCREENSHOT_QUALITIES.find((q) => q.id === selectedScreenshotQuality);
        if (!quality) return;

        // Check access
        if (quality.tier !== "free" && !canAccessFeature(quality.featureId)) {
            setUpgradeFeature(quality.featureId);
            setUpgradeTier(quality.tier as "pro" | "business");
            setShowUpgradeModal(true);
            return;
        }

        setIsExporting(true);
        setExportType("screenshot");

        // Mock export delay
        await new Promise((resolve) => setTimeout(resolve, 1500));

        if (onExportScreenshot) {
            onExportScreenshot(selectedScreenshotQuality);
        }

        setIsExporting(false);
        setExportType(null);
    };

    const handleExportVideo = async () => {
        const quality = VIDEO_QUALITIES.find((q) => q.id === selectedVideoQuality);
        if (!quality) return;

        // Check access
        if (quality.tier !== "free" && !canAccessFeature(quality.featureId)) {
            setUpgradeFeature(quality.featureId);
            setUpgradeTier(quality.tier as "pro" | "business");
            setShowUpgradeModal(true);
            return;
        }

        setIsExporting(true);
        setExportType("video");

        // Mock export delay
        await new Promise((resolve) => setTimeout(resolve, 3000));

        if (onExportVideo) {
            onExportVideo(selectedVideoQuality);
        }

        setIsExporting(false);
        setExportType(null);
    };

    const renderQualityOption = (quality: ExportQuality) => {
        const hasAccess = quality.tier === "free" || canAccessFeature(quality.featureId);
        const tierInfo = TIER_INFO[quality.tier];

        return (
            <SelectItem
                key={quality.id}
                value={quality.id}
                className={cn(!hasAccess && "opacity-60")}
            >
                <div className="flex items-center justify-between w-full gap-4">
                    <div className="flex items-center gap-2">
                        <span className="font-medium">{quality.label}</span>
                        <span className="text-muted-foreground text-xs">
                            {quality.resolution}
                        </span>
                    </div>
                    {!hasAccess && (
                        <span
                            className={cn(
                                "px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-1",
                                getTierColorClass(quality.tier)
                            )}
                        >
                            <Lock className="w-2 h-2" />
                            {tierInfo.name}
                        </span>
                    )}
                </div>
            </SelectItem>
        );
    };

    return (
        <>
            <div className="w-72 bg-background/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-xl overflow-hidden">
                {/* Header */}
                <div className="p-3 border-b border-border bg-muted/30">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                        <Download className="w-4 h-4 text-primary" />
                        Export Options
                    </h3>
                </div>

                <div className="p-3 space-y-4">
                    {/* Screenshot Export */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Camera className="w-4 h-4 text-muted-foreground" />
                            <label className="text-xs font-medium">Screenshot</label>
                        </div>
                        <div className="flex gap-2">
                            <Select
                                value={selectedScreenshotQuality}
                                onValueChange={setSelectedScreenshotQuality}
                            >
                                <SelectTrigger className="flex-1 h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {SCREENSHOT_QUALITIES.map(renderQualityOption)}
                                </SelectContent>
                            </Select>
                            <Button
                                size="sm"
                                className="h-9 gap-2"
                                onClick={handleExportScreenshot}
                                disabled={isExporting}
                            >
                                {isExporting && exportType === "screenshot" ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ImageIcon className="w-4 h-4" />
                                )}
                                Export
                            </Button>
                        </div>
                    </div>

                    {/* Video Export */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Video className="w-4 h-4 text-muted-foreground" />
                            <label className="text-xs font-medium">360° Video</label>
                        </div>
                        <div className="flex gap-2">
                            <Select
                                value={selectedVideoQuality}
                                onValueChange={setSelectedVideoQuality}
                            >
                                <SelectTrigger className="flex-1 h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {VIDEO_QUALITIES.map(renderQualityOption)}
                                </SelectContent>
                            </Select>
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-9 gap-2"
                                onClick={handleExportVideo}
                                disabled={isExporting}
                            >
                                {isExporting && exportType === "video" ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Film className="w-4 h-4" />
                                )}
                                Record
                            </Button>
                        </div>
                    </div>

                    {/* Watermark Toggle */}
                    <div className="pt-2 border-t border-border/50">
                        <label className="flex items-center justify-between cursor-pointer group">
                            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                                Include watermark
                            </span>
                            <div className="flex items-center gap-2">
                                {!canAccessFeature("noWatermark") && (
                                    <span className={cn(
                                        "px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-1",
                                        getTierColorClass("pro")
                                    )}>
                                        <Lock className="w-2 h-2" />
                                        Pro
                                    </span>
                                )}
                                <input
                                    type="checkbox"
                                    checked={includeWatermark}
                                    onChange={(e) => {
                                        if (!canAccessFeature("noWatermark") && !e.target.checked) {
                                            setUpgradeFeature("noWatermark");
                                            setUpgradeTier("pro");
                                            setShowUpgradeModal(true);
                                            return;
                                        }
                                        setIncludeWatermark(e.target.checked);
                                    }}
                                    className="h-4 w-4 rounded border-border"
                                />
                            </div>
                        </label>
                    </div>
                </div>

                {/* Current tier indicator */}
                <div className="p-2 border-t border-border bg-muted/20">
                    <p className="text-[10px] text-muted-foreground text-center">
                        Current plan: <span className="font-semibold capitalize">{tier}</span>
                    </p>
                </div>
            </div>

            <UpgradeModal
                open={showUpgradeModal}
                onOpenChange={setShowUpgradeModal}
                featureId={upgradeFeature}
                requiredTier={upgradeTier}
            />
        </>
    );
}
