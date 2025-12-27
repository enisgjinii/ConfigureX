"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import {
    Sparkles,
    Wand2,
    RefreshCw,
    Check,
    Palette,
    Loader2,
    X,
    Zap,
    Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, TIER_INFO } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

const STYLE_PRESETS = [
    { id: "realistic", label: "Realistic", emoji: "📷" },
    { id: "cartoon", label: "Cartoon", emoji: "🎨" },
    { id: "metallic", label: "Metallic", emoji: "🔩" },
    { id: "wood", label: "Wood", emoji: "🪵" },
    { id: "fabric", label: "Fabric", emoji: "🧵" },
    { id: "marble", label: "Marble", emoji: "🪨" },
    { id: "neon", label: "Neon", emoji: "💜" },
    { id: "vintage", label: "Vintage", emoji: "📜" },
];

const SAMPLE_TEXTURES = [
    { id: 1, url: "/textures/sample-1.jpg", name: "Ocean Blue" },
    { id: 2, url: "/textures/sample-2.jpg", name: "Forest Green" },
    { id: 3, url: "/textures/sample-3.jpg", name: "Sunset Orange" },
    { id: 4, url: "/textures/sample-4.jpg", name: "Midnight Purple" },
];

interface AITexturePanelProps {
    onApplyTexture?: (textureUrl: string) => void;
    onClose?: () => void;
}

export function AITexturePanel({
    onApplyTexture,
    onClose,
}: AITexturePanelProps) {
    const { credits, useCredits: spendCredits, tier, canAccessFeature } = useSubscription();
    const [prompt, setPrompt] = useState("");
    const [selectedStyle, setSelectedStyle] = useState("realistic");
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedTextures, setGeneratedTextures] = useState<string[]>([]);
    const [selectedTexture, setSelectedTexture] = useState<string | null>(null);

    const hasAccess = canAccessFeature("aiTextures");

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        // Check credits
        if (credits < 1) {
            alert("Not enough credits! Upgrade your plan for more AI generations.");
            return;
        }

        setIsGenerating(true);

        // Mock generation - in production, call your AI API
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Use a credit
        spendCredits(1);

        // Mock generated textures (in production, these would be real generated images)
        const mockTextures = [
            `https://picsum.photos/512/512?random=${Date.now()}`,
            `https://picsum.photos/512/512?random=${Date.now() + 1}`,
            `https://picsum.photos/512/512?random=${Date.now() + 2}`,
            `https://picsum.photos/512/512?random=${Date.now() + 3}`,
        ];

        setGeneratedTextures(mockTextures);
        setIsGenerating(false);
    };

    const handleApply = () => {
        if (selectedTexture && onApplyTexture) {
            onApplyTexture(selectedTexture);
        }
    };

    return (
        <div className="w-80 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Wand2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            AI Textures
                            <PremiumBadge tier="pro" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Generate with AI
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-xs">
                        <Zap className="w-3 h-3 text-yellow-500" />
                        <span className="font-semibold">{credits}</span>
                        <span className="text-muted-foreground">credits</span>
                    </div>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                            <X className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Content */}
            <FeatureLock featureId="aiTextures">
                <div className="p-3 space-y-4">
                    {/* Prompt Input */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground">
                            Describe your texture
                        </label>
                        <div className="flex gap-2">
                            <Input
                                placeholder="e.g., brushed gold metal with scratches"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="text-xs h-9"
                            />
                        </div>
                    </div>

                    {/* Style Presets */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground">
                            Style
                        </label>
                        <div className="grid grid-cols-4 gap-1">
                            {STYLE_PRESETS.map((style) => (
                                <button
                                    key={style.id}
                                    onClick={() => setSelectedStyle(style.id)}
                                    className={cn(
                                        "flex flex-col items-center gap-0.5 p-2 rounded-lg transition-all text-[10px]",
                                        selectedStyle === style.id
                                            ? "bg-primary/10 text-primary border border-primary/30"
                                            : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <span className="text-base">{style.emoji}</span>
                                    <span className="font-medium">{style.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Generate Button */}
                    <Button
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating || credits < 1}
                        className="w-full gap-2"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Generate Texture (1 credit)
                            </>
                        )}
                    </Button>

                    {/* Generated Results */}
                    {generatedTextures.length > 0 && (
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">
                                Generated Textures
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {generatedTextures.map((url, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setSelectedTexture(url)}
                                        className={cn(
                                            "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                                            selectedTexture === url
                                                ? "border-primary ring-2 ring-primary/20"
                                                : "border-transparent hover:border-border"
                                        )}
                                    >
                                        <Image
                                            src={url}
                                            alt={`Generated texture ${i + 1}`}
                                            fill
                                            className="object-cover"
                                            sizes="(min-width: 768px) 160px, 50vw"
                                        />
                                        {selectedTexture === url && (
                                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                                <Check className="w-6 h-6 text-primary" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Apply Button */}
                    {selectedTexture && (
                        <Button
                            onClick={handleApply}
                            variant="outline"
                            className="w-full gap-2"
                        >
                            <ImageIcon className="w-4 h-4" />
                            Apply to Model
                        </Button>
                    )}

                    {/* Regenerate */}
                    {generatedTextures.length > 0 && (
                        <Button
                            onClick={handleGenerate}
                            variant="ghost"
                            size="sm"
                            className="w-full gap-2 text-muted-foreground"
                            disabled={isGenerating || credits < 1}
                        >
                            <RefreshCw className="w-3 h-3" />
                            Regenerate (1 credit)
                        </Button>
                    )}
                </div>
            </FeatureLock>

            {/* Footer */}
            <div className="p-2 border-t border-border bg-muted/20">
                <p className="text-[9px] text-muted-foreground text-center">
                    Powered by AI • Results may vary
                </p>
            </div>
        </div>
    );
}
