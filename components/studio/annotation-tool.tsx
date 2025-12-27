"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    StickyNote,
    Plus,
    X,
    Edit2,
    Trash2,
    MessageSquare,
    MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Annotation {
    id: string;
    position: { x: number; y: number; z: number };
    title: string;
    content: string;
    color: "yellow" | "blue" | "green" | "red" | "purple";
    createdAt: Date;
}

interface AnnotationToolProps {
    annotations: Annotation[];
    onAddAnnotation: (annotation: Omit<Annotation, "id" | "createdAt">) => void;
    onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void;
    onDeleteAnnotation: (id: string) => void;
    onSelectAnnotation: (id: string | null) => void;
    selectedAnnotationId: string | null;
    isAddingMode: boolean;
    onToggleAddMode: () => void;
    onClose?: () => void;
}

const COLOR_OPTIONS = [
    { value: "yellow", label: "Yellow", bg: "bg-yellow-100", border: "border-yellow-400" },
    { value: "blue", label: "Blue", bg: "bg-blue-100", border: "border-blue-400" },
    { value: "green", label: "Green", bg: "bg-green-100", border: "border-green-400" },
    { value: "red", label: "Red", bg: "bg-red-100", border: "border-red-400" },
    { value: "purple", label: "Purple", bg: "bg-purple-100", border: "border-purple-400" },
];

export function AnnotationTool({
    annotations,
    onAddAnnotation,
    onUpdateAnnotation,
    onDeleteAnnotation,
    onSelectAnnotation,
    selectedAnnotationId,
    isAddingMode,
    onToggleAddMode,
    onClose,
}: AnnotationToolProps) {
    const [newTitle, setNewTitle] = useState("");
    const [newContent, setNewContent] = useState("");
    const [newColor, setNewColor] = useState<Annotation["color"]>("yellow");
    const [editingId, setEditingId] = useState<string | null>(null);

    const handleAdd = () => {
        if (!newTitle.trim()) return;
        onAddAnnotation({
            position: { x: 0, y: 0, z: 0 }, // Will be set by clicking on model
            title: newTitle,
            content: newContent,
            color: newColor,
        });
        setNewTitle("");
        setNewContent("");
        setNewColor("yellow");
    };

    const getColorClasses = (color: Annotation["color"]) => {
        return COLOR_OPTIONS.find((c) => c.value === color) || COLOR_OPTIONS[0];
    };

    return (
        <Card className="w-80 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <StickyNote className="h-4 w-4" />
                        Annotations
                    </CardTitle>
                    <div className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                            {annotations.length}
                        </Badge>
                        {onClose && (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                                <X className="h-3 w-3" />
                            </Button>
                        )}
                    </div>
                </div>
                <CardDescription className="text-xs">
                    Add notes and markers to your 3D model
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Add Mode Toggle */}
                <Button
                    variant={isAddingMode ? "default" : "outline"}
                    size="sm"
                    className="w-full gap-2"
                    onClick={onToggleAddMode}
                >
                    {isAddingMode ? (
                        <>
                            <MapPin className="h-4 w-4" />
                            Click on model to place marker
                        </>
                    ) : (
                        <>
                            <Plus className="h-4 w-4" />
                            Add Annotation
                        </>
                    )}
                </Button>

                {/* New Annotation Form (when in add mode) */}
                {isAddingMode && (
                    <div className="space-y-3 p-3 bg-muted/50 rounded-lg border border-dashed">
                        <Input
                            placeholder="Title"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="h-8 text-sm"
                        />
                        <Textarea
                            placeholder="Description (optional)"
                            value={newContent}
                            onChange={(e) => setNewContent(e.target.value)}
                            className="text-sm resize-none"
                            rows={2}
                        />
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Color:</span>
                            {COLOR_OPTIONS.map((color) => (
                                <button
                                    key={color.value}
                                    className={cn(
                                        "w-5 h-5 rounded-full border-2 transition-transform hover:scale-110",
                                        color.bg,
                                        color.border,
                                        newColor === color.value && "ring-2 ring-offset-1 ring-primary"
                                    )}
                                    onClick={() => setNewColor(color.value as Annotation["color"])}
                                />
                            ))}
                        </div>
                        <Button size="sm" className="w-full" onClick={handleAdd} disabled={!newTitle.trim()}>
                            Create Annotation
                        </Button>
                    </div>
                )}

                {/* Annotations List */}
                <div className="space-y-2 max-h-48 overflow-y-auto">
                    {annotations.length === 0 ? (
                        <div className="text-center py-4 text-muted-foreground">
                            <MessageSquare className="h-6 w-6 mx-auto mb-1 opacity-50" />
                            <p className="text-xs">No annotations yet</p>
                        </div>
                    ) : (
                        annotations.map((annotation) => {
                            const colorClasses = getColorClasses(annotation.color);
                            const isSelected = selectedAnnotationId === annotation.id;

                            return (
                                <div
                                    key={annotation.id}
                                    className={cn(
                                        "p-2 rounded-lg border-l-4 cursor-pointer transition-colors",
                                        colorClasses.bg,
                                        colorClasses.border,
                                        isSelected && "ring-2 ring-primary"
                                    )}
                                    onClick={() => onSelectAnnotation(isSelected ? null : annotation.id)}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{annotation.title}</p>
                                            {annotation.content && (
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {annotation.content}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-5 w-5"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingId(annotation.id);
                                                }}
                                            >
                                                <Edit2 className="h-3 w-3" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-5 w-5 hover:bg-destructive/10 hover:text-destructive"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeleteAnnotation(annotation.id);
                                                }}
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
