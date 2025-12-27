"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Play,
    Pause,
    SkipBack,
    SkipForward,
    Plus,
    Trash2,
    Clock,
    Settings2,
    X,
    ChevronUp,
    ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Keyframe {
    id: string;
    time: number; // 0 to 1 (percentage of duration)
    value: any;
    property: string;
}

interface AnimationTrack {
    id: string;
    name: string;
    keyframes: Keyframe[];
    targetId: string;
}

interface AnimationTimelineProps {
    duration: number; // in seconds
    tracks: AnimationTrack[];
    currentTime: number;
    onTimeChange: (time: number) => void;
    onTrackUpdate: (tracks: AnimationTrack[]) => void;
    onPlay: () => void;
    onPause: () => void;
    isPlaying: boolean;
    onClose?: () => void;
}

export function AnimationTimeline({
    duration,
    tracks,
    currentTime,
    onTimeChange,
    onTrackUpdate,
    onPlay,
    onPause,
    isPlaying,
    onClose,
}: AnimationTimelineProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const timelineRef = useRef<HTMLDivElement>(null);

    const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!timelineRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        onTimeChange(percentage * duration);
    };

    const addKeyframe = (trackId: string) => {
        const newTracks = tracks.map((track) => {
            if (track.id === trackId) {
                const time = currentTime / duration;
                const newKeyframe: Keyframe = {
                    id: Math.random().toString(36).substr(2, 9),
                    time,
                    value: null, // Should be captured from current state
                    property: "transform",
                };
                return {
                    ...track,
                    keyframes: [...track.keyframes, newKeyframe].sort((a, b) => a.time - b.time),
                };
            }
            return track;
        });
        onTrackUpdate(newTracks);
    };

    const removeKeyframe = (trackId: string, keyframeId: string) => {
        const newTracks = tracks.map((track) => {
            if (track.id === trackId) {
                return {
                    ...track,
                    keyframes: track.keyframes.filter((k) => k.id !== keyframeId),
                };
            }
            return track;
        });
        onTrackUpdate(newTracks);
    };

    return (
        <Card className={cn(
            "fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-4xl shadow-2xl transition-all z-40",
            !isExpanded && "h-12 overflow-hidden"
        )}>
            <CardHeader className="py-2 px-4 border-b flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="h-8 w-8"
                    >
                        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    </Button>
                    <div className="flex items-center gap-2">
                        <Play className="h-4 w-4" />
                        <CardTitle className="text-sm font-medium">Animation Timeline</CardTitle>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                        {currentTime.toFixed(2)}s / {duration}s
                    </Badge>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center bg-muted rounded-md p-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onTimeChange(0)}>
                            <SkipBack className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={isPlaying ? onPause : onPlay}>
                            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onTimeChange(duration)}>
                            <SkipForward className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                    <Button variant="outline" size="sm" className="h-8 gap-1">
                        <Settings2 className="h-3.5 w-3.5" />
                        Settings
                    </Button>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </CardHeader>

            <CardContent className="p-0">
                {/* Timeline Header (Ruler) */}
                <div className="bg-muted/30 border-b relative h-8 select-none" ref={timelineRef} onClick={handleTimelineClick}>
                    {Array.from({ length: duration + 1 }).map((_, i) => (
                        <div
                            key={i}
                            className="absolute top-0 bottom-0 border-l border-border/50 text-[9px] text-muted-foreground px-1 py-0.5"
                            style={{ left: `${(i / duration) * 100}%` }}
                        >
                            {i}s
                        </div>
                    ))}
                    {/* Current Time Indicator */}
                    <div
                        className="absolute top-0 bottom-0 w-px bg-primary z-10"
                        style={{ left: `${(currentTime / duration) * 100}%` }}
                    >
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rotate-45" />
                    </div>
                </div>

                {/* Tracks area */}
                <div className="max-h-40 overflow-y-auto">
                    {tracks.length === 0 ? (
                        <div className="py-8 text-center text-muted-foreground text-xs">
                            No animation tracks. Select a model property to animate.
                        </div>
                    ) : (
                        tracks.map((track) => (
                            <div key={track.id} className="flex border-b last:border-0 h-10 group">
                                {/* Track Label */}
                                <div className="w-48 border-r bg-muted/20 flex items-center justify-between px-3 shrink-0">
                                    <span className="text-xs font-medium truncate">{track.name}</span>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => addKeyframe(track.id)}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive">
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Track Timeline */}
                                <div className="flex-1 relative bg-background" onClick={handleTimelineClick}>
                                    {track.keyframes.map((kf) => (
                                        <div
                                            key={kf.id}
                                            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-sm rotate-45 cursor-pointer z-20 group/kf"
                                            style={{ left: `${kf.time * 100}%`, transform: "translate(-50%, -50%) rotate(45deg)" }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeKeyframe(track.id, kf.id);
                                            }}
                                        >
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-black text-white text-[8px] px-1 rounded opacity-0 group-hover/kf:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                                Keyframe at {kf.time * duration}s
                                            </div>
                                        </div>
                                    ))}
                                    {/* Visual guide line */}
                                    <div className="absolute top-1/2 left-0 right-0 h-px bg-border -z-0" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
