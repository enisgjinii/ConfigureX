"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, X, Box } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface RecentModel {
    id: string;
    name: string;
    url: string;
    extension: string;
    thumbnail?: string;
    lastOpened: Date;
}

const STORAGE_KEY = "studio_recent_models";
const MAX_RECENT = 10;

export function useRecentModels() {
    const [recentModels, setRecentModels] = useState<RecentModel[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setRecentModels(
                    parsed.map((m: any) => ({
                        ...m,
                        lastOpened: new Date(m.lastOpened),
                    }))
                );
            } catch (e) {
                console.error("Failed to parse recent models:", e);
            }
        }
    }, []);

    const addRecentModel = (model: Omit<RecentModel, "lastOpened">) => {
        setRecentModels((prev) => {
            // Remove if already exists
            const filtered = prev.filter((m) => m.url !== model.url);
            // Add to front
            const updated = [
                { ...model, lastOpened: new Date() },
                ...filtered,
            ].slice(0, MAX_RECENT);
            // Persist
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            return updated;
        });
    };

    const removeRecentModel = (id: string) => {
        setRecentModels((prev) => {
            const updated = prev.filter((m) => m.id !== id);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            return updated;
        });
    };

    const clearRecentModels = () => {
        setRecentModels([]);
        localStorage.removeItem(STORAGE_KEY);
    };

    return { recentModels, addRecentModel, removeRecentModel, clearRecentModels };
}

interface RecentModelsSheetProps {
    recentModels: RecentModel[];
    onSelect: (model: RecentModel) => void;
    onRemove: (id: string) => void;
    onClear: () => void;
}

export function RecentModelsSheet({
    recentModels,
    onSelect,
    onRemove,
    onClear,
}: RecentModelsSheetProps) {
    const formatRelativeTime = (date: Date) => {
        const diff = Date.now() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 text-xs">
                    <Clock className="h-3.5 w-3.5" />
                    Recent
                    {recentModels.length > 0 && (
                        <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                            {recentModels.length}
                        </Badge>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
                <SheetHeader>
                    <SheetTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Recent Models
                        </span>
                        {recentModels.length > 0 && (
                            <Button variant="ghost" size="sm" onClick={onClear} className="h-7 text-xs">
                                Clear All
                            </Button>
                        )}
                    </SheetTitle>
                </SheetHeader>

                <ScrollArea className="h-[calc(100vh-100px)] mt-4">
                    {recentModels.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <Box className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No recent models</p>
                            <p className="text-xs">Models you open will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {recentModels.map((model) => (
                                <div
                                    key={model.id}
                                    className="group relative flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                                    onClick={() => onSelect(model)}
                                >
                                    <div className="relative w-12 h-12 rounded-md bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                                        {model.thumbnail ? (
                                            <Image
                                                src={model.thumbnail}
                                                alt={model.name}
                                                fill
                                                className="object-cover rounded-md"
                                                sizes="48px"
                                            />
                                        ) : (
                                            <Box className="h-5 w-5 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{model.name}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span>{model.extension.toUpperCase()}</span>
                                            <span>•</span>
                                            <span>{formatRelativeTime(model.lastOpened)}</span>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemove(model.id);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
