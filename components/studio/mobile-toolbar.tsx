"use client";

import { Button } from "@/components/ui/button";
import {
    Upload,
    Boxes,
    Download,
    Settings,
    Camera,
    Palette,
    RotateCcw,
    Layers,
    Menu,
    X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface MobileToolbarProps {
    onUpload: () => void;
    onLibrary: () => void;
    onExport: () => void;
    onSettings: () => void;
    onScreenshot: () => void;
    onReset: () => void;
    onToggleLeft: () => void;
    onToggleRight: () => void;
    hasModel: boolean;
}

export function MobileToolbar({
    onUpload,
    onLibrary,
    onExport,
    onSettings,
    onScreenshot,
    onReset,
    onToggleLeft,
    onToggleRight,
    hasModel,
}: MobileToolbarProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const actions = [
        { icon: Upload, label: "Upload", onClick: onUpload, show: true },
        { icon: Boxes, label: "Library", onClick: onLibrary, show: true },
        { icon: Camera, label: "Screenshot", onClick: onScreenshot, show: hasModel },
        { icon: Download, label: "Export", onClick: onExport, show: hasModel },
        { icon: RotateCcw, label: "Reset", onClick: onReset, show: hasModel },
        { icon: Palette, label: "Tools", onClick: onToggleLeft, show: hasModel },
        { icon: Layers, label: "Props", onClick: onToggleRight, show: hasModel },
        { icon: Settings, label: "Settings", onClick: onSettings, show: true },
    ].filter(a => a.show);

    return (
        <div className="fixed bottom-20 right-4 z-50 flex flex-col-reverse items-end gap-2 sm:hidden">
            {/* Expanded Menu */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="flex flex-col gap-2 mb-2"
                    >
                        {actions.map((action, i) => (
                            <motion.div
                                key={action.label}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="h-12 w-12 rounded-full shadow-lg backdrop-blur-sm bg-background/90 border"
                                    onClick={() => {
                                        action.onClick();
                                        setIsExpanded(false);
                                    }}
                                >
                                    <action.icon className="h-5 w-5" />
                                </Button>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main FAB */}
            <Button
                size="icon"
                className={cn(
                    "h-14 w-14 rounded-full shadow-xl transition-all duration-300",
                    isExpanded && "bg-destructive hover:bg-destructive/90"
                )}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <motion.div
                    animate={{ rotate: isExpanded ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {isExpanded ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </motion.div>
            </Button>
        </div>
    );
}
