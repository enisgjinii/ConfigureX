"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import {
    Upload,
    Box,
    ImageIcon,
    Video,
    ShoppingBag,
    Share2,
    Download,
    ChevronLeft,
    ChevronRight,
    Camera,
    Play,
    Check,
    X,
    Plus,
    ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

// Steps configuration
const STEPS = [
    { id: "upload", label: "Upload Model", icon: Box },
    { id: "visuals", label: "Studio", icon: Camera },
    { id: "export", label: "Finish", icon: Check },
];

export default function StudioPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [uploadedModel, setUploadedModel] = useState<{
        url: string;
        name: string;
        extension: string;
    } | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Visuals state
    const [activePreset, setActivePreset] = useState<string | null>(null);
    const [isRecording, setIsRecording] = useState(false);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setIsUploading(true);
            const extension = "." + file.name.split(".").pop()?.toLowerCase();
            const url = URL.createObjectURL(file);
            setTimeout(() => {
                setUploadedModel({ url, name: file.name, extension });
                setIsUploading(false);
                setCurrentStep(1); // Auto-advance to next step
            }, 800);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "model/gltf-binary": [".glb"],
            "model/gltf+json": [".gltf"],
            "model/obj": [".obj"],
            "model/stl": [".stl"],
            "model/fbx": [".fbx"],
        },
        multiple: false,
    });

    const nextStep = () => {
        if (currentStep < STEPS.length - 1) setCurrentStep((p) => p + 1);
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep((p) => p - 1);
    };

    return (
        <div className="h-[calc(100vh-4rem)] bg-background flex flex-col relative overflow-hidden group/studio">
            {/* 3D Canvas Area - Full Screen Immersive */}
            <div className="flex-1 relative w-full h-full bg-muted/20 dark:bg-muted/10 transition-colors duration-500">
                <AnimatePresence mode="wait">
                    {!uploadedModel ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex flex-col items-center justify-center p-6 z-10"
                        >
                            <div
                                {...getRootProps()}
                                className={cn(
                                    "w-full max-w-xl aspect-[4/3] md:aspect-[16/9] border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center p-8 md:p-12 transition-all duration-300 cursor-pointer group hover:border-primary/50 hover:bg-muted/50",
                                    isDragActive && "border-primary bg-primary/5 scale-[1.02]"
                                )}
                            >
                                <input {...getInputProps()} />
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-background shadow-xl flex items-center justify-center mb-6 md:mb-8 group-hover:scale-110 transition-transform">
                                    {isUploading ? (
                                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Upload className="w-8 h-8 text-primary" />
                                    )}
                                </div>
                                <h3 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight text-center">
                                    {isUploading ? "Processing..." : "Drop to Upload"}
                                </h3>
                                <p className="text-muted-foreground text-center max-w-md text-base md:text-lg">
                                    Support for GLB, GLTF, OBJ, STL, FBX.
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-full h-full"
                        >
                            <BabylonViewer
                                modelUrl={uploadedModel.url}
                                pluginExtension={uploadedModel.extension}
                                className="w-full h-full"
                                autoRotate={currentStep === 0} // Only rotate initially
                            />

                            {/* Optional: Model Name Overlay */}
                            <div className="absolute top-4 left-4 md:top-6 md:left-6 z-10 pointer-events-none">
                                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter opacity-10 select-none text-foreground">
                                    {uploadedModel.name.split('.')[0]}
                                </h2>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Interface - Nike Style Responsive */}
            <div className="bg-background/80 backdrop-blur-xl border-t border-border/10 shadow-2xl relative z-20 transition-all">
                <div className="max-w-7xl mx-auto px-4 safe-area-bottom">

                    {/* Progress / Steps Status (Top of bar) */}
                    <div className="flex items-center justify-center py-2 md:py-3 border-b border-border/5">
                        <div className="flex items-center gap-2 text-[10px] md:text-xs font-mono uppercase tracking-widest text-muted-foreground">
                            <span>Step {currentStep + 1}</span>
                            <span className="opacity-30">/</span>
                            <span>{STEPS.length}</span>
                            <span className="opacity-30">|</span>
                            <span className="font-bold text-foreground">{STEPS[currentStep].label}</span>
                        </div>
                    </div>

                    <div className="min-h-[80px] md:h-32 flex flex-col md:flex-row items-center justify-between gap-4 py-4 md:py-0">

                        {/* Navigation Controls (Mobile: Top Row) */}
                        <div className="flex w-full md:w-auto items-center justify-between gap-3 shrink-0 md:order-last">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-full h-10 w-10 md:h-12 md:w-12 border border-border/50 hover:bg-muted"
                                onClick={prevStep}
                                disabled={currentStep === 0}
                            >
                                <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                            </Button>

                            {/* Mobile Step Content Placeholder if needed or simple text */}
                            <div className="md:hidden font-bold text-sm">
                                {STEPS[currentStep].label}
                            </div>

                            <Button
                                className="rounded-full h-10 px-6 md:h-12 md:px-8 font-bold bg-foreground text-background hover:bg-foreground/90 transition-all shadow-lg hover:shadow-xl"
                                onClick={nextStep}
                                disabled={!uploadedModel || currentStep === STEPS.length - 1}
                            >
                                {currentStep === STEPS.length - 1 ? "Finish" : "Next"}
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>

                        {/* Step Content Swapper */}
                        <div className="flex-1 w-full md:w-auto flex items-center justify-center overflow-hidden">
                            <AnimatePresence mode="popLayout">
                                {currentStep === 0 && (
                                    <motion.div
                                        key="step-0"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        className="hidden md:flex items-center gap-4 text-center"
                                    >
                                        <span className="text-muted-foreground">Upload a 3D model to get started</span>
                                    </motion.div>
                                )}

                                {currentStep === 1 && (
                                    <motion.div
                                        key="step-1"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-2 no-scrollbar w-full justify-start md:justify-center px-2 mask-linear-fade"
                                    >
                                        {["Hero Shot", "Grid", "Lifestyle", "360 Video", "Exploded"].map((preset) => (
                                            <button
                                                key={preset}
                                                onClick={() => setActivePreset(preset)}
                                                className={cn(
                                                    "flex flex-col items-center gap-2 min-w-[70px] md:min-w-[80px] group transition-all p-2 rounded-xl",
                                                    activePreset === preset ? "bg-muted/50" : "hover:bg-muted/30"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-10 h-10 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-all shadow-sm",
                                                    activePreset === preset
                                                        ? "border-primary bg-primary text-primary-foreground scale-110"
                                                        : "border-border bg-background group-hover:border-primary/50"
                                                )}>
                                                    {preset.includes("Video") ? <Video className="w-4 h-4 md:w-5 md:h-5" /> : <Camera className="w-4 h-4 md:w-5 md:h-5" />}
                                                </div>
                                                <span className="text-[10px] md:text-xs font-semibold whitespace-nowrap opacity-80">{preset}</span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}

                                {currentStep === 2 && (
                                    <motion.div
                                        key="step-2"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        className="flex flex-col md:flex-row items-center gap-3 justify-center w-full"
                                    >
                                        <Button className="rounded-full w-full md:w-auto h-12 px-8 font-bold text-md" disabled>
                                            <ShoppingBag className="w-4 h-4 mr-2" />
                                            Connect Shopify
                                        </Button>
                                        <Button variant="outline" className="rounded-full w-full md:w-auto h-12 px-8 font-bold text-md" disabled>
                                            <Share2 className="w-4 h-4 mr-2" />
                                            WooCommerce
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
