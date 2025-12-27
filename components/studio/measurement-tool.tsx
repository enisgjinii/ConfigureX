"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Ruler, X, Trash2, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface Measurement {
    id: string;
    startPoint: { x: number; y: number; z: number };
    endPoint: { x: number; y: number; z: number };
    distance: number;
    unit: "mm" | "cm" | "m" | "in" | "ft";
    label?: string;
    visible: boolean;
}

interface MeasurementToolProps {
    measurements: Measurement[];
    activeMeasurement: Partial<Measurement> | null;
    isMeasuring: boolean;
    onStartMeasuring: () => void;
    onCancelMeasuring: () => void;
    onDeleteMeasurement: (id: string) => void;
    onToggleVisibility: (id: string) => void;
    onClearAll: () => void;
    unit: Measurement["unit"];
    onUnitChange: (unit: Measurement["unit"]) => void;
    onClose?: () => void;
}

const UNITS = [
    { value: "mm", label: "Millimeters", short: "mm" },
    { value: "cm", label: "Centimeters", short: "cm" },
    { value: "m", label: "Meters", short: "m" },
    { value: "in", label: "Inches", short: "in" },
    { value: "ft", label: "Feet", short: "ft" },
];

const formatDistance = (distance: number, unit: Measurement["unit"]): string => {
    const formatted = distance.toFixed(2);
    return `${formatted} ${unit}`;
};

export function MeasurementTool({
    measurements,
    activeMeasurement,
    isMeasuring,
    onStartMeasuring,
    onCancelMeasuring,
    onDeleteMeasurement,
    onToggleVisibility,
    onClearAll,
    unit,
    onUnitChange,
    onClose,
}: MeasurementToolProps) {
    const totalDistance = measurements.reduce((sum, m) => sum + m.distance, 0);

    return (
        <Card className="w-72 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Ruler className="h-4 w-4" />
                        Measurements
                    </CardTitle>
                    <div className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                            {measurements.length}
                        </Badge>
                        {onClose && (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                                <X className="h-3 w-3" />
                            </Button>
                        )}
                    </div>
                </div>
                <CardDescription className="text-xs">
                    Click two points on the model to measure distance
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Measure Button */}
                <Button
                    variant={isMeasuring ? "destructive" : "default"}
                    size="sm"
                    className="w-full gap-2"
                    onClick={isMeasuring ? onCancelMeasuring : onStartMeasuring}
                >
                    <Ruler className="h-4 w-4" />
                    {isMeasuring ? "Cancel Measurement" : "Start Measuring"}
                </Button>

                {/* Active Measurement Indicator */}
                {isMeasuring && (
                    <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 text-center">
                        <p className="text-sm font-medium text-primary">
                            {activeMeasurement?.startPoint ? "Click end point" : "Click start point"}
                        </p>
                        {activeMeasurement?.startPoint && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Start: ({activeMeasurement.startPoint.x.toFixed(1)},{" "}
                                {activeMeasurement.startPoint.y.toFixed(1)},{" "}
                                {activeMeasurement.startPoint.z.toFixed(1)})
                            </p>
                        )}
                    </div>
                )}

                {/* Unit Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Unit:</span>
                    <div className="flex gap-1">
                        {UNITS.map((u) => (
                            <Button
                                key={u.value}
                                variant={unit === u.value ? "secondary" : "ghost"}
                                size="sm"
                                className="h-6 px-2 text-xs"
                                onClick={() => onUnitChange(u.value as Measurement["unit"])}
                            >
                                {u.short}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Measurements List */}
                <div className="space-y-2 max-h-48 overflow-y-auto">
                    {measurements.length === 0 ? (
                        <div className="text-center py-4 text-muted-foreground">
                            <Ruler className="h-6 w-6 mx-auto mb-1 opacity-50" />
                            <p className="text-xs">No measurements yet</p>
                        </div>
                    ) : (
                        measurements.map((measurement, index) => (
                            <div
                                key={measurement.id}
                                className={cn(
                                    "flex items-center gap-2 p-2 rounded-lg border transition-colors",
                                    measurement.visible
                                        ? "bg-muted/30"
                                        : "bg-muted/10 opacity-60"
                                )}
                            >
                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
                                    {index + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-mono font-medium">
                                        {formatDistance(measurement.distance, measurement.unit)}
                                    </p>
                                    {measurement.label && (
                                        <p className="text-xs text-muted-foreground">{measurement.label}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => onToggleVisibility(measurement.id)}
                                    >
                                        {measurement.visible ? (
                                            <Eye className="h-3 w-3" />
                                        ) : (
                                            <EyeOff className="h-3 w-3" />
                                        )}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => onDeleteMeasurement(measurement.id)}
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Summary */}
                {measurements.length > 0 && (
                    <div className="pt-3 border-t flex items-center justify-between">
                        <div>
                            <span className="text-xs text-muted-foreground">Total: </span>
                            <span className="text-sm font-mono font-medium">
                                {formatDistance(totalDistance, unit)}
                            </span>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onClearAll}>
                            Clear All
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
