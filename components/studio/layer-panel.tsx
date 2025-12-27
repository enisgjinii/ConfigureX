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
import {
    Eye,
    EyeOff,
    Lock,
    Unlock,
    Trash2,
    Copy,
    ChevronUp,
    ChevronDown,
    GripVertical,
    Type,
    Image,
    Circle,
    Box,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Layer {
    id: string;
    name: string;
    type: "image" | "text" | "shape" | "model";
    visible: boolean;
    locked: boolean;
    data?: any;
}

interface LayerPanelProps {
    layers: Layer[];
    selectedLayerId: string | null;
    onSelectLayer: (id: string | null) => void;
    onToggleVisibility: (id: string) => void;
    onToggleLock: (id: string) => void;
    onDeleteLayer: (id: string) => void;
    onDuplicateLayer: (id: string) => void;
    onMoveLayer: (id: string, direction: "up" | "down") => void;
    onClose?: () => void;
}

const getLayerIcon = (type: Layer["type"]) => {
    switch (type) {
        case "image":
            return Image;
        case "text":
            return Type;
        case "shape":
            return Circle;
        case "model":
            return Box;
        default:
            return Box;
    }
};

export function LayerPanel({
    layers,
    selectedLayerId,
    onSelectLayer,
    onToggleVisibility,
    onToggleLock,
    onDeleteLayer,
    onDuplicateLayer,
    onMoveLayer,
    onClose,
}: LayerPanelProps) {
    return (
        <Card className="w-72 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">Layers</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                        {layers.length}
                    </Badge>
                </div>
                <CardDescription className="text-xs">
                    Manage design elements on your model
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                {layers.length === 0 ? (
                    <div className="px-4 py-6 text-center text-muted-foreground">
                        <Box className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">No layers yet</p>
                        <p className="text-xs">Add text or images to create layers</p>
                    </div>
                ) : (
                    <div className="max-h-64 overflow-y-auto">
                        {layers.map((layer, index) => {
                            const LayerIcon = getLayerIcon(layer.type);
                            const isSelected = selectedLayerId === layer.id;

                            return (
                                <div
                                    key={layer.id}
                                    className={cn(
                                        "group flex items-center gap-2 px-3 py-2 border-b border-border/50 last:border-0 cursor-pointer transition-colors",
                                        isSelected ? "bg-primary/10" : "hover:bg-muted/50",
                                        !layer.visible && "opacity-50"
                                    )}
                                    onClick={() => onSelectLayer(isSelected ? null : layer.id)}
                                >
                                    {/* Grip */}
                                    <GripVertical className="h-3 w-3 text-muted-foreground/50 cursor-grab" />

                                    {/* Icon */}
                                    <div
                                        className={cn(
                                            "w-6 h-6 rounded flex items-center justify-center shrink-0",
                                            isSelected ? "bg-primary/20" : "bg-muted"
                                        )}
                                    >
                                        <LayerIcon
                                            className={cn(
                                                "h-3.5 w-3.5",
                                                isSelected ? "text-primary" : "text-muted-foreground"
                                            )}
                                        />
                                    </div>

                                    {/* Name */}
                                    <span
                                        className={cn(
                                            "flex-1 text-xs truncate",
                                            isSelected && "font-medium"
                                        )}
                                    >
                                        {layer.name}
                                    </span>

                                    {/* Actions */}
                                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onToggleVisibility(layer.id);
                                            }}
                                        >
                                            {layer.visible ? (
                                                <Eye className="h-3 w-3" />
                                            ) : (
                                                <EyeOff className="h-3 w-3" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onToggleLock(layer.id);
                                            }}
                                        >
                                            {layer.locked ? (
                                                <Lock className="h-3 w-3" />
                                            ) : (
                                                <Unlock className="h-3 w-3" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMoveLayer(layer.id, "up");
                                            }}
                                            disabled={index === 0}
                                        >
                                            <ChevronUp className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMoveLayer(layer.id, "down");
                                            }}
                                            disabled={index === layers.length - 1}
                                        >
                                            <ChevronDown className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDuplicateLayer(layer.id);
                                            }}
                                        >
                                            <Copy className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5 hover:bg-destructive/10 hover:text-destructive"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeleteLayer(layer.id);
                                            }}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
