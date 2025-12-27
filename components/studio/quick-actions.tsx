"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Upload,
    Boxes,
    Download,
    Settings,
    Camera,
    Palette,
    RotateCcw,
    Search,
    Grid3X3,
    Axis3D,
    Square,
    Play,
    Pause,
    ZoomIn,
    ZoomOut,
    Eye,
    EyeOff,
    Share2,
    Type,
    Image,
    Blend,
    Keyboard,
    Command,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickAction {
    id: string;
    label: string;
    description?: string;
    icon: React.ElementType;
    shortcut?: string[];
    category: "view" | "edit" | "export" | "tools" | "navigation";
    action: () => void;
}

interface QuickActionsProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    actions: QuickAction[];
}

export function QuickActions({ open, onOpenChange, actions }: QuickActionsProps) {
    const [search, setSearch] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);

    const filteredActions = useMemo(() => {
        if (!search) return actions;
        const lower = search.toLowerCase();
        return actions.filter(
            a =>
                a.label.toLowerCase().includes(lower) ||
                a.description?.toLowerCase().includes(lower) ||
                a.category.toLowerCase().includes(lower)
        );
    }, [actions, search]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            switch (e.key) {
                case "ArrowDown":
                    e.preventDefault();
                    setSelectedIndex(i => Math.min(i + 1, filteredActions.length - 1));
                    break;
                case "ArrowUp":
                    e.preventDefault();
                    setSelectedIndex(i => Math.max(i - 1, 0));
                    break;
                case "Enter":
                    e.preventDefault();
                    if (filteredActions[selectedIndex]) {
                        filteredActions[selectedIndex].action();
                        onOpenChange(false);
                        setSearch("");
                    }
                    break;
                case "Escape":
                    onOpenChange(false);
                    setSearch("");
                    break;
            }
        },
        [filteredActions, selectedIndex, onOpenChange]
    );

    useEffect(() => {
        setSelectedIndex(0);
    }, [search]);

    useEffect(() => {
        if (!open) {
            setSearch("");
            setSelectedIndex(0);
        }
    }, [open]);

    // Global keyboard shortcut to open
    useEffect(() => {
        const handleGlobalKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                onOpenChange(true);
            }
        };

        window.addEventListener("keydown", handleGlobalKeyDown);
        return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }, [onOpenChange]);

    const categoryIcons: Record<string, React.ElementType> = {
        view: Eye,
        edit: Palette,
        export: Download,
        tools: Settings,
        navigation: Boxes,
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="p-0 gap-0 max-w-lg">
                <div className="flex items-center border-b px-3">
                    <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                    <Input
                        placeholder="Search actions..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-12"
                        autoFocus
                    />
                    <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">
                        <Command className="h-3 w-3" />K
                    </kbd>
                </div>

                <div className="max-h-[300px] overflow-y-auto p-2">
                    {filteredActions.length === 0 ? (
                        <div className="py-6 text-center text-sm text-muted-foreground">
                            No actions found
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {filteredActions.map((action, index) => {
                                const CategoryIcon = categoryIcons[action.category] || Settings;
                                return (
                                    <button
                                        key={action.id}
                                        onClick={() => {
                                            action.action();
                                            onOpenChange(false);
                                            setSearch("");
                                        }}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors",
                                            selectedIndex === index
                                                ? "bg-primary text-primary-foreground"
                                                : "hover:bg-muted"
                                        )}
                                    >
                                        <action.icon
                                            className={cn(
                                                "h-4 w-4 shrink-0",
                                                selectedIndex === index
                                                    ? "text-primary-foreground"
                                                    : "text-muted-foreground"
                                            )}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium truncate">
                                                {action.label}
                                            </div>
                                            {action.description && (
                                                <div
                                                    className={cn(
                                                        "text-xs truncate",
                                                        selectedIndex === index
                                                            ? "text-primary-foreground/70"
                                                            : "text-muted-foreground"
                                                    )}
                                                >
                                                    {action.description}
                                                </div>
                                            )}
                                        </div>
                                        {action.shortcut && (
                                            <div className="flex items-center gap-0.5">
                                                {action.shortcut.map((key, i) => (
                                                    <kbd
                                                        key={i}
                                                        className={cn(
                                                            "px-1.5 py-0.5 text-[10px] rounded border",
                                                            selectedIndex === index
                                                                ? "bg-primary-foreground/20 border-primary-foreground/30 text-primary-foreground"
                                                                : "bg-muted border-border"
                                                        )}
                                                    >
                                                        {key}
                                                    </kbd>
                                                ))}
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="border-t px-3 py-2 text-xs text-muted-foreground flex items-center justify-between">
                    <span>
                        <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">↑↓</kbd> Navigate
                        <span className="mx-2">•</span>
                        <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">↵</kbd> Select
                    </span>
                    <span>
                        <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">Esc</kbd> Close
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// Helper to create quick actions from viewer ref
export function createQuickActions(handlers: {
    onUpload: () => void;
    onLibrary: () => void;
    onScreenshot: () => void;
    onExport: () => void;
    onShare: () => void;
    onReset: () => void;
    onToggleGrid: () => void;
    onToggleAxes: () => void;
    onToggleGround: () => void;
    onToggleAutoRotate: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onAddText: () => void;
    onAddImage: () => void;
    onUVEditor: () => void;
    onShortcuts: () => void;
}): QuickAction[] {
    return [
        {
            id: "upload",
            label: "Upload Model",
            description: "Upload a 3D model file",
            icon: Upload,
            category: "navigation",
            action: handlers.onUpload,
        },
        {
            id: "library",
            label: "Browse Library",
            description: "Open model library",
            icon: Boxes,
            shortcut: ["⌘", "O"],
            category: "navigation",
            action: handlers.onLibrary,
        },
        {
            id: "screenshot",
            label: "Capture Screenshot",
            description: "Download current view as image",
            icon: Camera,
            shortcut: ["⌘", "S"],
            category: "export",
            action: handlers.onScreenshot,
        },
        {
            id: "export",
            label: "Export Model",
            description: "Export in various formats",
            icon: Download,
            shortcut: ["⌘", "E"],
            category: "export",
            action: handlers.onExport,
        },
        {
            id: "share",
            label: "Share Creation",
            description: "Generate share link",
            icon: Share2,
            category: "export",
            action: handlers.onShare,
        },
        {
            id: "reset",
            label: "Reset View",
            description: "Reset camera to default position",
            icon: RotateCcw,
            shortcut: ["R"],
            category: "view",
            action: handlers.onReset,
        },
        {
            id: "grid",
            label: "Toggle Grid",
            description: "Show/hide reference grid",
            icon: Grid3X3,
            shortcut: ["G"],
            category: "view",
            action: handlers.onToggleGrid,
        },
        {
            id: "axes",
            label: "Toggle Axes",
            description: "Show/hide coordinate axes",
            icon: Axis3D,
            shortcut: ["A"],
            category: "view",
            action: handlers.onToggleAxes,
        },
        {
            id: "ground",
            label: "Toggle Ground",
            description: "Show/hide ground plane",
            icon: Square,
            category: "view",
            action: handlers.onToggleGround,
        },
        {
            id: "autorotate",
            label: "Toggle Auto-Rotate",
            description: "Start/stop automatic rotation",
            icon: Play,
            shortcut: ["Space"],
            category: "view",
            action: handlers.onToggleAutoRotate,
        },
        {
            id: "zoomin",
            label: "Zoom In",
            icon: ZoomIn,
            category: "view",
            action: handlers.onZoomIn,
        },
        {
            id: "zoomout",
            label: "Zoom Out",
            icon: ZoomOut,
            category: "view",
            action: handlers.onZoomOut,
        },
        {
            id: "addtext",
            label: "Add Text",
            description: "Add text overlay to model",
            icon: Type,
            category: "edit",
            action: handlers.onAddText,
        },
        {
            id: "addimage",
            label: "Add Image",
            description: "Add image overlay to model",
            icon: Image,
            category: "edit",
            action: handlers.onAddImage,
        },
        {
            id: "uveditor",
            label: "UV Editor",
            description: "Open texture mapping editor",
            icon: Blend,
            category: "tools",
            action: handlers.onUVEditor,
        },
        {
            id: "shortcuts",
            label: "Keyboard Shortcuts",
            description: "Show all keyboard shortcuts",
            icon: Keyboard,
            shortcut: ["?"],
            category: "navigation",
            action: handlers.onShortcuts,
        },
    ];
}
