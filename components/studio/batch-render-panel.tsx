"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Layers,
    Plus,
    Play,
    Pause,
    Trash2,
    Download,
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    X,
    Camera,
    Settings2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

interface RenderJob {
    id: string;
    name: string;
    preset: string;
    resolution: string;
    status: "queued" | "rendering" | "completed" | "failed";
    progress: number;
    estimatedTime?: string;
    createdAt: Date;
}

interface BatchRenderPanelProps {
    onStartRender?: (jobs: RenderJob[]) => void;
    onClose?: () => void;
}

const RENDER_PRESETS = [
    { id: "hero", name: "Hero Shot", icon: Camera },
    { id: "360", name: "360° Turntable", icon: Play },
    { id: "angles", name: "Multi-Angle (8)", icon: Layers },
    { id: "custom", name: "Custom Preset", icon: Settings2 },
];

const RESOLUTIONS = [
    { id: "1080", label: "1080p", suffix: "HD" },
    { id: "2k", label: "2K", suffix: "" },
    { id: "4k", label: "4K", suffix: "Pro" },
    { id: "8k", label: "8K", suffix: "Business" },
];

export function BatchRenderPanel({ onStartRender, onClose }: BatchRenderPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [jobs, setJobs] = useState<RenderJob[]>([
        {
            id: "1",
            name: "Product Hero",
            preset: "hero",
            resolution: "4k",
            status: "queued",
            progress: 0,
            createdAt: new Date(),
        },
        {
            id: "2",
            name: "360 Spin",
            preset: "360",
            resolution: "1080",
            status: "queued",
            progress: 0,
            createdAt: new Date(),
        },
    ]);
    const [isRendering, setIsRendering] = useState(false);
    const [selectedPreset, setSelectedPreset] = useState("hero");
    const [selectedResolution, setSelectedResolution] = useState("1080");

    const addJob = () => {
        const newJob: RenderJob = {
            id: Date.now().toString(),
            name: `Render ${jobs.length + 1}`,
            preset: selectedPreset,
            resolution: selectedResolution,
            status: "queued",
            progress: 0,
            createdAt: new Date(),
        };
        setJobs([...jobs, newJob]);
    };

    const removeJob = (id: string) => {
        setJobs(jobs.filter((j) => j.id !== id));
    };

    const startBatchRender = async () => {
        setIsRendering(true);

        // Simulate rendering each job
        for (let i = 0; i < jobs.length; i++) {
            const job = jobs[i];

            // Update status to rendering
            setJobs((prev) =>
                prev.map((j) =>
                    j.id === job.id ? { ...j, status: "rendering" as const, progress: 0 } : j
                )
            );

            // Simulate progress
            for (let p = 0; p <= 100; p += 20) {
                await new Promise((r) => setTimeout(r, 200));
                setJobs((prev) =>
                    prev.map((j) =>
                        j.id === job.id ? { ...j, progress: p } : j
                    )
                );
            }

            // Complete the job
            setJobs((prev) =>
                prev.map((j) =>
                    j.id === job.id ? { ...j, status: "completed" as const, progress: 100 } : j
                )
            );
        }

        setIsRendering(false);
    };

    const completedCount = jobs.filter((j) => j.status === "completed").length;
    const queuedCount = jobs.filter((j) => j.status === "queued").length;

    return (
        <div className="w-96 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[550px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-purple-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                        <Layers className="w-4 h-4 text-purple-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Batch Rendering
                            <PremiumBadge tier="business" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Queue multiple renders
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            <FeatureLock featureId="batchRender">
                {/* Add Job Section */}
                <div className="p-3 border-b border-border/50 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">Add to Queue</span>
                        <span className="text-[10px] text-muted-foreground">
                            {jobs.length} job{jobs.length !== 1 ? "s" : ""} in queue
                        </span>
                    </div>

                    {/* Preset Selection */}
                    <div className="grid grid-cols-4 gap-1">
                        {RENDER_PRESETS.map((preset) => {
                            const PresetIcon = preset.icon;
                            return (
                                <button
                                    key={preset.id}
                                    onClick={() => setSelectedPreset(preset.id)}
                                    className={cn(
                                        "flex flex-col items-center gap-1 p-2 rounded-lg transition-all text-[9px]",
                                        selectedPreset === preset.id
                                            ? "bg-primary/10 text-primary border border-primary/30"
                                            : "bg-muted/50 hover:bg-muted text-muted-foreground"
                                    )}
                                >
                                    <PresetIcon className="w-4 h-4" />
                                    <span className="font-medium text-center leading-tight">{preset.name}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Resolution Selection */}
                    <div className="flex gap-1">
                        {RESOLUTIONS.map((res) => (
                            <button
                                key={res.id}
                                onClick={() => setSelectedResolution(res.id)}
                                className={cn(
                                    "flex-1 px-2 py-1.5 rounded-md text-[10px] font-medium transition-all",
                                    selectedResolution === res.id
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                                )}
                            >
                                {res.label}
                                {res.suffix && (
                                    <span className="ml-1 opacity-60">({res.suffix})</span>
                                )}
                            </button>
                        ))}
                    </div>

                    <Button onClick={addJob} size="sm" className="w-full gap-2">
                        <Plus className="w-4 h-4" />
                        Add to Queue
                    </Button>
                </div>

                {/* Job Queue */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {jobs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                            <Layers className="w-8 h-8 mb-2 opacity-50" />
                            <p className="text-xs">No renders in queue</p>
                        </div>
                    ) : (
                        jobs.map((job) => (
                            <div
                                key={job.id}
                                className={cn(
                                    "p-2 rounded-lg border transition-all",
                                    job.status === "completed"
                                        ? "bg-green-500/5 border-green-500/20"
                                        : job.status === "rendering"
                                            ? "bg-blue-500/5 border-blue-500/20"
                                            : job.status === "failed"
                                                ? "bg-red-500/5 border-red-500/20"
                                                : "bg-muted/30 border-border/50"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                        {job.status === "completed" && (
                                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        )}
                                        {job.status === "rendering" && (
                                            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                        )}
                                        {job.status === "queued" && (
                                            <Clock className="w-4 h-4 text-muted-foreground" />
                                        )}
                                        {job.status === "failed" && (
                                            <XCircle className="w-4 h-4 text-red-500" />
                                        )}
                                        <span className="text-xs font-medium">{job.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className="text-[10px] text-muted-foreground uppercase">
                                            {job.resolution}
                                        </span>
                                        {job.status === "queued" && (
                                            <button
                                                onClick={() => removeJob(job.id)}
                                                className="p-1 hover:bg-muted rounded"
                                            >
                                                <Trash2 className="w-3 h-3 text-muted-foreground" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Progress bar */}
                                {(job.status === "rendering" || job.status === "completed") && (
                                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                                        <div
                                            className={cn(
                                                "h-full transition-all",
                                                job.status === "completed" ? "bg-green-500" : "bg-blue-500"
                                            )}
                                            style={{ width: `${job.progress}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between">
                    <div className="text-[10px] text-muted-foreground">
                        {completedCount}/{jobs.length} completed
                    </div>
                    <div className="flex gap-2">
                        {completedCount > 0 && (
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                                <Download className="w-3 h-3" />
                                Download All
                            </Button>
                        )}
                        <Button
                            size="sm"
                            disabled={queuedCount === 0 || isRendering}
                            onClick={startBatchRender}
                            className="h-7 text-xs gap-1"
                        >
                            {isRendering ? (
                                <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    Rendering...
                                </>
                            ) : (
                                <>
                                    <Play className="w-3 h-3" />
                                    Start ({queuedCount})
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </FeatureLock>
        </div>
    );
}
