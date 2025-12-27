"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { GitCompare, X, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import NextImage from "next/image";

interface Snapshot {
    id: string;
    imageUrl: string;
    label: string;
    createdAt: Date;
}

interface SnapshotComparatorProps {
    snapshots: Snapshot[];
    onTakeSnapshot: () => void;
    onDeleteSnapshot: (id: string) => void;
    onClose?: () => void;
}

export function SnapshotComparator({
    snapshots,
    onTakeSnapshot,
    onDeleteSnapshot,
    onClose,
}: SnapshotComparatorProps) {
    const [leftIndex, setLeftIndex] = useState(0);
    const [rightIndex, setRightIndex] = useState(1);
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isComparing, setIsComparing] = useState(false);

    const canCompare = snapshots.length >= 2;
    const leftSnapshot = snapshots[leftIndex];
    const rightSnapshot = snapshots[rightIndex];

    return (
        <Card className="w-80 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <GitCompare className="h-4 w-4" />
                        Compare Snapshots
                    </CardTitle>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                            <X className="h-3 w-3" />
                        </Button>
                    )}
                </div>
                <CardDescription className="text-xs">
                    Take snapshots and compare before/after changes
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Take Snapshot Button */}
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={onTakeSnapshot}
                >
                    <ImageIcon className="h-4 w-4" />
                    Take Snapshot
                </Button>

                {/* Snapshots Grid */}
                {snapshots.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2">
                        {snapshots.map((snapshot, index) => (
                            <button
                                key={snapshot.id}
                                className={cn(
                                    "aspect-square rounded-lg overflow-hidden border-2 transition-all relative group",
                                    (leftIndex === index || rightIndex === index)
                                        ? "border-primary ring-2 ring-primary/20"
                                        : "border-border hover:border-primary/50"
                                )}
                                onClick={() => {
                                    if (leftIndex !== index) {
                                        setRightIndex(index);
                                    }
                                }}
                            >
                                <NextImage
                                    src={snapshot.imageUrl}
                                    alt={snapshot.label}
                                    fill
                                    className="object-cover"
                                    sizes="96px"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-white"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteSnapshot(snapshot.id);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                                <span className="absolute bottom-0.5 right-0.5 bg-black/60 text-white text-[8px] px-1 rounded">
                                    {index + 1}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-6 text-muted-foreground">
                        <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">No snapshots yet</p>
                        <p className="text-xs">Take snapshots to compare changes</p>
                    </div>
                )}

                {/* Compare Mode */}
                {canCompare && (
                    <>
                        <Button
                            variant={isComparing ? "default" : "secondary"}
                            size="sm"
                            className="w-full gap-2"
                            onClick={() => setIsComparing(!isComparing)}
                        >
                            <GitCompare className="h-4 w-4" />
                            {isComparing ? "Exit Compare Mode" : "Compare Selected"}
                        </Button>

                        {isComparing && leftSnapshot && rightSnapshot && (
                            <div className="space-y-3">
                                {/* Comparison Preview */}
                                <div className="relative aspect-video rounded-lg overflow-hidden border">
                                    {/* Right Image (Background) */}
                                    <NextImage
                                        src={rightSnapshot.imageUrl}
                                        alt="After"
                                        fill
                                        className="object-cover"
                                        sizes="(min-width: 768px) 400px, 100vw"
                                    />

                                    {/* Left Image (Clipped by slider) */}
                                    <div
                                        className="absolute inset-0 overflow-hidden"
                                        style={{ width: `${sliderPosition}%` }}
                                    >
                                        <NextImage
                                            src={leftSnapshot.imageUrl}
                                            alt="Before"
                                            fill
                                            className="object-cover"
                                            sizes="(min-width: 768px) 400px, 100vw"
                                        />
                                    </div>

                                    {/* Slider Handle */}
                                    <div
                                        className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize flex items-center justify-center"
                                        style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
                                    >
                                        <div className="w-6 h-6 rounded-full bg-white shadow-lg flex items-center justify-center">
                                            <ChevronLeft className="h-3 w-3 text-gray-600" />
                                            <ChevronRight className="h-3 w-3 text-gray-600" />
                                        </div>
                                    </div>

                                    {/* Labels */}
                                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                                        Before
                                    </div>
                                    <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                                        After
                                    </div>
                                </div>

                                {/* Slider Control */}
                                <Slider
                                    value={[sliderPosition]}
                                    min={0}
                                    max={100}
                                    step={1}
                                    onValueChange={([val]) => setSliderPosition(val)}
                                />

                                {/* Selection Controls */}
                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-1">
                                        <span className="text-muted-foreground">Before:</span>
                                        <select
                                            value={leftIndex}
                                            onChange={(e) => setLeftIndex(Number(e.target.value))}
                                            className="bg-muted rounded px-1 py-0.5 text-xs"
                                        >
                                            {snapshots.map((s, i) => (
                                                <option key={s.id} value={i} disabled={i === rightIndex}>
                                                    Snapshot {i + 1}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className="text-muted-foreground">After:</span>
                                        <select
                                            value={rightIndex}
                                            onChange={(e) => setRightIndex(Number(e.target.value))}
                                            className="bg-muted rounded px-1 py-0.5 text-xs"
                                        >
                                            {snapshots.map((s, i) => (
                                                <option key={s.id} value={i} disabled={i === leftIndex}>
                                                    Snapshot {i + 1}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
}
