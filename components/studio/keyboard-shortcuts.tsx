"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface Shortcut {
    keys: string[];
    description: string;
    category: "view" | "edit" | "export" | "navigation";
}

const SHORTCUTS: Shortcut[] = [
    // View
    { keys: ["R"], description: "Reset camera view", category: "view" },
    { keys: ["F"], description: "Frame model (fit to view)", category: "view" },
    { keys: ["G"], description: "Toggle grid", category: "view" },
    { keys: ["A"], description: "Toggle axes", category: "view" },
    { keys: ["W"], description: "Toggle wireframe", category: "view" },
    { keys: ["Space"], description: "Toggle auto-rotate", category: "view" },
    { keys: ["1"], description: "Front view", category: "view" },
    { keys: ["2"], description: "Back view", category: "view" },
    { keys: ["3"], description: "Left view", category: "view" },
    { keys: ["4"], description: "Right view", category: "view" },
    { keys: ["5"], description: "Top view", category: "view" },
    { keys: ["6"], description: "Bottom view", category: "view" },

    // Edit
    { keys: ["V"], description: "Select tool", category: "edit" },
    { keys: ["H"], description: "Pan tool", category: "edit" },
    { keys: ["T"], description: "Transform tool", category: "edit" },
    { keys: ["⌘", "Z"], description: "Undo", category: "edit" },
    { keys: ["⌘", "⇧", "Z"], description: "Redo", category: "edit" },
    { keys: ["Delete"], description: "Delete selected", category: "edit" },

    // Export
    { keys: ["⌘", "S"], description: "Capture screenshot", category: "export" },
    { keys: ["⌘", "E"], description: "Export model", category: "export" },
    { keys: ["⌘", "⇧", "S"], description: "Share creation", category: "export" },

    // Navigation
    { keys: ["⌘", "K"], description: "Quick actions", category: "navigation" },
    { keys: ["⌘", "O"], description: "Open model library", category: "navigation" },
    { keys: ["Esc"], description: "Close panels / Deselect", category: "navigation" },
    { keys: ["?"], description: "Show keyboard shortcuts", category: "navigation" },
];

const CATEGORY_LABELS = {
    view: "View Controls",
    edit: "Editing",
    export: "Export & Share",
    navigation: "Navigation",
};

interface KeyboardShortcutsProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function KeyboardShortcuts({ open, onOpenChange }: KeyboardShortcutsProps) {
    const [isOpen, setIsOpen] = useState(open ?? false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                setIsOpen(true);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (open !== undefined) {
            setIsOpen(open);
        }
    }, [open]);

    const handleOpenChange = (value: boolean) => {
        setIsOpen(value);
        onOpenChange?.(value);
    };

    const categories = ["view", "edit", "export", "navigation"] as const;

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Keyboard className="h-5 w-5" />
                        Keyboard Shortcuts
                    </DialogTitle>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    {categories.map((category) => {
                        const categoryShortcuts = SHORTCUTS.filter(s => s.category === category);
                        if (categoryShortcuts.length === 0) return null;

                        return (
                            <div key={category}>
                                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                    {CATEGORY_LABELS[category]}
                                </h3>
                                <div className="grid gap-2">
                                    {categoryShortcuts.map((shortcut, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted/50"
                                        >
                                            <span className="text-sm">{shortcut.description}</span>
                                            <div className="flex items-center gap-1">
                                                {shortcut.keys.map((key, j) => (
                                                    <kbd
                                                        key={j}
                                                        className={cn(
                                                            "px-2 py-0.5 text-xs font-mono rounded border",
                                                            "bg-muted border-border text-foreground",
                                                            "min-w-[24px] text-center"
                                                        )}
                                                    >
                                                        {key}
                                                    </kbd>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="text-xs text-muted-foreground text-center border-t pt-4">
                    Press <kbd className="px-1.5 py-0.5 rounded border bg-muted text-xs">?</kbd> anytime to show this dialog
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function KeyboardShortcutsTrigger() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setOpen(true)}
            >
                <Keyboard className="h-4 w-4" />
            </Button>
            <KeyboardShortcuts open={open} onOpenChange={setOpen} />
        </>
    );
}
