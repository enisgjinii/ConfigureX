"use client";

import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { BabylonViewer, type BabylonViewerRef } from "@/components/viewer/babylon-viewer";
import {
    Upload,
    Box,
    Camera,
    Video,
    ShoppingBag,
    Share2,
    ChevronLeft,
    ChevronRight,
    Play,
    Check,
    X,
    ArrowRight,
    RotateCcw,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Grid3X3,
    Layers,
    Palette,
    Sun,
    Download,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";

// Steps configuration
const STEPS = [
    { id: "upload", label: "Upload", icon: Box },
    { id: "visuals", label: "Studio", icon: Camera },
    { id: "export", label: "Export", icon: Check },
];

const PRESETS = [
    { id: "hero", label: "Hero Shot", icon: Camera },
    { id: "grid", label: "Grid View", icon: Grid3X3 },
    { id: "lifestyle", label: "Lifestyle", icon: Sun },
    { id: "video", label: "360° Video", icon: Video },
    { id: "exploded", label: "Exploded", icon: Layers },
];

// Sample models that users can try
const SAMPLE_MODELS = [
    { name: "Hoodie", url: "/models/Hoodie.glb", category: "Fashion" },
    { name: "Jacket", url: "/models/Jacket_1.glb", category: "Fashion" },
    { name: "T-Shirt", url: "/models/Shirt_1.glb", category: "Fashion" },
    { name: "Tanktop", url: "/models/Tanktop_1.glb", category: "Fashion" },
    { name: "Shorts", url: "/models/Shorts_1.glb", category: "Fashion" },
    { name: "Pants", url: "/models/Pants_1.glb", category: "Fashion" },
    { name: "Skirt", url: "/models/Skirt_1.glb", category: "Fashion" },
    { name: "Trench Coat", url: "/models/Trench_1.glb", category: "Fashion" },
    { name: "Shoes", url: "/models/Shoes_1.glb", category: "Fashion" },
    { name: "Backpack", url: "/models/Backpack.glb", category: "Accessories" },
    { name: "Duffle Bag", url: "/models/duffle-bag.glb", category: "Accessories" },
    { name: "Baseball Cap", url: "/models/Baseball Cap.glb", category: "Accessories" },
    { name: "Cuban Chain", url: "/models/cuban-chain.glb", category: "Accessories" },
    { name: "Cup", url: "/models/cup.glb", category: "Kitchen" },
    { name: "Plain Mug", url: "/models/Plain Mug.glb", category: "Kitchen" },
    { name: "Chair", url: "/models/Chair model.glb", category: "Furniture" },
];

export default function StudioPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [uploadedModel, setUploadedModel] = useState<{
        url: string;
        name: string;
        extension: string;
    } | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [activePreset, setActivePreset] = useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showSamples, setShowSamples] = useState(false);

    const viewerRef = useRef<BabylonViewerRef>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setIsUploading(true);
            const extension = "." + file.name.split(".").pop()?.toLowerCase();
            const url = URL.createObjectURL(file);
            setTimeout(() => {
                setUploadedModel({ url, name: file.name, extension });
                setIsUploading(false);
                setCurrentStep(1);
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

    const loadSampleModel = (model: typeof SAMPLE_MODELS[0]) => {
        setUploadedModel({
            url: model.url,
            name: model.name,
            extension: ".glb",
        });
        setCurrentStep(1);
        setShowSamples(false);
    };

    const nextStep = () => {
        if (currentStep < STEPS.length - 1) setCurrentStep((p) => p + 1);
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep((p) => p - 1);
    };

    const clearModel = () => {
        if (uploadedModel) {
            // Only revoke if it's a blob URL (user upload)
            if (uploadedModel.url.startsWith("blob:")) {
                URL.revokeObjectURL(uploadedModel.url);
            }
            setUploadedModel(null);
            setCurrentStep(0);
        }
    };

    const handlePresetChange = (presetId: string) => {
        setActivePreset(presetId);
        viewerRef.current?.setPreset(presetId);
    };

    return (
        <div className={cn(
            "flex flex-col bg-muted/30 dark:bg-background transition-all",
            isFullscreen ? "fixed inset-0 z-50" : "h-[calc(100vh-3rem)]"
        )}>
            {/* Main Canvas Area */}
            <div className="flex-1 relative">
                <AnimatePresence mode="wait">
                    {!uploadedModel ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 flex flex-col items-center justify-center p-4 overflow-y-auto"
                        >
                            {/* Upload Area */}
                            <div
                                {...getRootProps()}
                                className={cn(
                                    "w-full max-w-md aspect-[4/3] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 transition-all duration-300 cursor-pointer group",
                                    isDragActive
                                        ? "border-primary bg-primary/10 scale-[1.02]"
                                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                                )}
                            >
                                <input {...getInputProps()} />
                                <div className="w-14 h-14 rounded-2xl bg-background shadow-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-border">
                                    {isUploading ? (
                                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Upload className="w-5 h-5 text-primary" />
                                    )}
                                </div>
                                <h3 className="text-lg font-bold mb-1 text-center">
                                    {isUploading ? "Processing..." : "Drop your 3D model"}
                                </h3>
                                <p className="text-xs text-muted-foreground text-center">
                                    GLB, GLTF, OBJ, STL, FBX
                                </p>
                            </div>

                            {/* OR Divider */}
                            <div className="flex items-center gap-3 my-4 w-full max-w-md">
                                <div className="flex-1 h-px bg-border" />
                                <span className="text-xs text-muted-foreground font-medium">OR</span>
                                <div className="flex-1 h-px bg-border" />
                            </div>

                            {/* Sample Models Section */}
                            <div className="w-full max-w-2xl">
                                <button
                                    onClick={() => setShowSamples(!showSamples)}
                                    className="flex items-center gap-2 text-sm font-medium text-primary hover:underline mx-auto mb-4"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    {showSamples ? "Hide sample models" : "Try with sample models"}
                                </button>

                                <AnimatePresence>
                                    {showSamples && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                                {SAMPLE_MODELS.map((model, i) => (
                                                    <motion.button
                                                        key={model.name}
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: i * 0.05 }}
                                                        onClick={() => loadSampleModel(model)}
                                                        className="group p-3 rounded-xl bg-background border border-border hover:border-primary/50 hover:bg-muted/50 transition-all text-left"
                                                    >
                                                        <div className="w-full aspect-square rounded-lg bg-muted/50 mb-2 flex items-center justify-center">
                                                            <Box className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                                                        </div>
                                                        <p className="text-xs font-medium truncate">{model.name}</p>
                                                        <p className="text-[10px] text-muted-foreground">{model.category}</p>
                                                    </motion.button>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-full h-full relative"
                        >
                            {/* Floating Toolbar */}
                            <div className="absolute top-4 right-4 z-20 flex flex-col gap-1 bg-background/80 backdrop-blur-xl rounded-xl p-1 border border-border/50 shadow-lg">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={clearModel}>
                                    <X className="w-4 h-4" />
                                </Button>
                                <div className="h-px bg-border my-0.5" />
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => viewerRef.current?.zoomIn()}>
                                    <ZoomIn className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => viewerRef.current?.zoomOut()}>
                                    <ZoomOut className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => viewerRef.current?.resetView()}>
                                    <RotateCcw className="w-4 h-4" />
                                </Button>
                                <div className="h-px bg-border my-0.5" />
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsFullscreen(!isFullscreen)}>
                                    <Maximize2 className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Model Name Badge */}
                            <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-background/80 backdrop-blur-xl rounded-full px-3 py-1.5 border border-border/50 shadow-lg">
                                <Box className="w-3.5 h-3.5 text-primary" />
                                <span className="text-xs font-medium truncate max-w-[150px]">
                                    {uploadedModel.name}
                                </span>
                            </div>

                            <BabylonViewer
                                ref={viewerRef}
                                modelUrl={uploadedModel.url}
                                pluginExtension={uploadedModel.extension}
                                className="w-full h-full"
                                autoRotate
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Control Bar */}
            <div className="bg-background border-t border-border/20 relative z-30">
                <div className="max-w-6xl mx-auto">
                    {/* Step Indicator */}
                    <div className="flex items-center justify-center py-2 border-b border-border/10">
                        <div className="flex items-center gap-6">
                            {STEPS.map((step, i) => (
                                <button
                                    key={step.id}
                                    onClick={() => uploadedModel && setCurrentStep(i)}
                                    className={cn(
                                        "flex items-center gap-2 text-xs font-medium transition-all",
                                        currentStep === i
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <span className={cn(
                                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all",
                                        currentStep >= i
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground"
                                    )}>
                                        {currentStep > i ? <Check className="w-3 h-3" /> : i + 1}
                                    </span>
                                    <span className="hidden sm:inline">{step.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="h-20 flex items-center justify-between px-4 gap-4">
                        {/* Left: Navigation */}
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-9 w-9 rounded-full"
                                onClick={prevStep}
                                disabled={currentStep === 0}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                        </div>

                        {/* Center: Step-specific controls */}
                        <div className="flex-1 flex items-center justify-center overflow-x-auto">
                            <AnimatePresence mode="popLayout">
                                {currentStep === 0 && !uploadedModel && (
                                    <motion.div
                                        key="info"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="text-center"
                                    >
                                        <span className="text-sm text-muted-foreground">
                                            Upload a model or try a sample
                                        </span>
                                    </motion.div>
                                )}

                                {currentStep === 1 && (
                                    <motion.div
                                        key="presets"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="flex items-center gap-1 px-2"
                                    >
                                        {PRESETS.map((preset) => (
                                            <button
                                                key={preset.id}
                                                onClick={() => handlePresetChange(preset.id)}
                                                className={cn(
                                                    "flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl transition-all min-w-[60px]",
                                                    activePreset === preset.id
                                                        ? "bg-primary/10 text-primary"
                                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-9 h-9 rounded-lg flex items-center justify-center transition-all",
                                                    activePreset === preset.id
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-muted"
                                                )}>
                                                    <preset.icon className="w-4 h-4" />
                                                </div>
                                                <span className="text-[10px] font-medium">{preset.label}</span>
                                            </button>
                                        ))}
                                    </motion.div>
                                )}

                                {currentStep === 2 && (
                                    <motion.div
                                        key="export"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="flex items-center gap-2"
                                    >
                                        <Button
                                            variant="outline"
                                            className="gap-2 h-10"
                                            onClick={() => viewerRef.current?.captureScreenshot()}
                                        >
                                            <Download className="w-4 h-4" />
                                            Download
                                        </Button>
                                        <Button variant="outline" className="gap-2 h-10">
                                            <Share2 className="w-4 h-4" />
                                            Share
                                        </Button>
                                        <Button className="gap-2 h-10" disabled>
                                            <ShoppingBag className="w-4 h-4" />
                                            Shopify
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Right: Main CTA */}
                        <div className="flex items-center gap-2">
                            <Button
                                className="h-9 px-4 rounded-full font-semibold gap-2"
                                onClick={nextStep}
                                disabled={!uploadedModel || currentStep === STEPS.length - 1}
                            >
                                {currentStep === STEPS.length - 1 ? "Done" : "Next"}
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
