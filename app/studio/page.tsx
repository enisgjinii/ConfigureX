"use client";

import { useState, useCallback, useRef, useEffect } from "react";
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
    Check,
    X,
    ArrowRight,
    RotateCcw,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Minimize2,
    Grid3X3,
    Layers,
    Sun,
    Download,
    Sparkles,
    Eye,
    EyeOff,
    Move3D,
    Axis3D,
    Square,
    Circle,
    Play,
    Pause,
    SunDim,
    Lightbulb,
    Image,
    Palette,
    Ruler,
    Info,
    Settings2,
    Undo,
    Redo,
    History,
    FolderOpen,
    Star,
    Lock,
    Unlock,
    MousePointer2,
    Hand,
    Crosshair,
    Focus,
    FlipHorizontal,
    FlipVertical,
    RotateCw,
    Scissors,
    Copy,
    Trash2,
    PanelLeftClose,
    PanelLeftOpen,
    PanelRightClose,
    PanelRightOpen,
    ChevronDown,
    ChevronUp,
    Smartphone,
    Monitor,
    Tablet,
    Cuboid,
    Boxes,
    Workflow,
    Blend,
    Search,
    Settings,
    HelpCircle,
    Heart,
    Type
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";

// Steps configuration
const STEPS = [
    { id: "upload", label: "Upload", icon: Box },
    { id: "visuals", label: "Studio", icon: Camera },
    { id: "decorate", label: "Decorate", icon: Palette },
    { id: "export", label: "Finish", icon: Check },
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
    { name: "Hoodie", url: "/models/Hoodie.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Jacket", url: "/models/Jacket_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "T-Shirt", url: "/models/Shirt_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Tanktop", url: "/models/Tanktop_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Shorts", url: "/models/Shorts_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Pants", url: "/models/Pants_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Skirt", url: "/models/Skirt_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Trench Coat", url: "/models/Trench_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Shoes", url: "/models/Shoes_1.glb", category: "Fashion", image: "/placeholder.jpg" },
    { name: "Backpack", url: "/models/Backpack.glb", category: "Accessories", image: "/placeholder.jpg" },
    { name: "Duffle Bag", url: "/models/duffle-bag.glb", category: "Accessories", image: "/placeholder.jpg" },
    { name: "Baseball Cap", url: "/models/Baseball Cap.glb", category: "Accessories", image: "/placeholder.jpg" },
    { name: "Cuban Chain", url: "/models/cuban-chain.glb", category: "Accessories", image: "/placeholder.jpg" },
    { name: "Cup", url: "/models/cup.glb", category: "Kitchen", image: "/placeholder.jpg" },
    { name: "Plain Mug", url: "/models/Plain Mug.glb", category: "Kitchen", image: "/placeholder.jpg" },
    { name: "Chair", url: "/models/Chair model.glb", category: "Furniture", image: "/placeholder.jpg" },
];

const COLORS = [
    { name: "White", value: "#ffffff" },
    { name: "Black", value: "#1a1a1a" },
    { name: "Red", value: "#ef4444" },
    { name: "Blue", value: "#3b82f6" },
    { name: "Green", value: "#22c55e" },
    { name: "Yellow", value: "#eab308" },
    { name: "Purple", value: "#a855f7" },
    { name: "Orange", value: "#f97316" },
];

const BG_COLORS = [
    { name: "Studio", value: "#f3f4f6" },
    { name: "Dark", value: "#0f172a" },
    { name: "Warm", value: "#fff7ed" },
    { name: "Cool", value: "#f0f9ff" },
    { name: "Mint", value: "#f0fdf4" },
];

// Toolbar button component
function ToolButton({
    icon: Icon,
    label,
    onClick,
    active = false,
    disabled = false,
    size = "sm"
}: {
    icon: React.ElementType;
    label: string;
    onClick?: () => void;
    active?: boolean;
    disabled?: boolean;
    size?: "sm" | "xs";
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            title={label}
            className={cn(
                "flex items-center justify-center rounded-lg transition-all",
                size === "sm" ? "h-8 w-8" : "h-6 w-6",
                active
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground",
                disabled && "opacity-40 cursor-not-allowed"
            )}
        >
            <Icon className={size === "sm" ? "w-4 h-4" : "w-3.5 h-3.5"} />
        </button>
    );
}

// Divider component
function ToolDivider() {
    return <div className="h-px w-full bg-border/50 my-1" />;
}

export default function StudioPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [uploadedModel, setUploadedModel] = useState<{
        url: string;
        name: string;
        extension: string;
    } | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [activePreset, setActivePreset] = useState<string>("hero");
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showSamples, setShowSamples] = useState(false);
    const [studioMode, setStudioMode] = useState<"camera" | "color">("camera");

    // Sidebar states
    const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
    const [rightSidebarOpen, setRightSidebarOpen] = useState(true);

    // Feature States
    const [activeTool, setActiveTool] = useState<'select' | 'pan' | 'transform'>('select');
    const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [favorites, setFavorites] = useState<string[]>([]);

    // Viewer Toggles
    const [isAutoRotating, setIsAutoRotating] = useState(false);
    const [isWireframe, setIsWireframe] = useState(false);
    const [showGrid, setShowGrid] = useState(false);
    const [showAxes, setShowAxes] = useState(false);
    const [showGround, setShowGround] = useState(false);
    const [isPerspective, setIsPerspective] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");
    const [libraryTab, setLibraryTab] = useState<'all' | 'favorites'>('all');

    const viewerRef = useRef<BabylonViewerRef>(null);

    const [modelStats, setModelStats] = useState({
        meshes: 0,
        vertices: 0,
        faces: 0,
    });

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
        setShowSamples(false); // This might be redundant if library is used instead
    };

    // Tool Handlers
    const setTool = (tool: 'select' | 'pan' | 'transform') => {
        setActiveTool(tool);
        viewerRef.current?.setInteraction(tool);
    };

    const toggleFavorite = (modelName: string) => {
        setFavorites(prev =>
            prev.includes(modelName)
                ? prev.filter(n => n !== modelName)
                : [...prev, modelName]
        );
    };

    const filteredModels = SAMPLE_MODELS.filter(m =>
        (libraryTab === 'all' || favorites.includes(m.name)) &&
        (m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Get model stats when model loads
    useEffect(() => {
        if (uploadedModel && viewerRef.current) {
            const timer = setTimeout(() => {
                const stats = viewerRef.current?.getStats();
                if (stats) setModelStats(stats);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [uploadedModel]);

    const nextStep = () => {
        if (currentStep < STEPS.length - 1) setCurrentStep((p) => p + 1);
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep((p) => p - 1);
    };

    const clearModel = () => {
        if (uploadedModel) {
            if (uploadedModel.url.startsWith("blob:")) {
                URL.revokeObjectURL(uploadedModel.url);
            }
            setUploadedModel(null);
            setCurrentStep(0);
            setStudioMode("camera");
            setModelStats({ meshes: 0, vertices: 0, faces: 0 });
        }
    };

    const handlePresetChange = (presetId: string) => {
        setActivePreset(presetId);
        viewerRef.current?.setPreset(presetId);
    };

    const handleColorChange = (color: string) => {
        viewerRef.current?.setModelColor(color);
    };

    const handleBgChange = (color: string) => {
        viewerRef.current?.setBackgroundColor(color);
    };

    // Toggle handlers
    const toggleAutoRotate = () => {
        setIsAutoRotating(!isAutoRotating);
        viewerRef.current?.toggleAutoRotate();
    };

    const toggleWireframe = () => {
        setIsWireframe(!isWireframe);
        viewerRef.current?.toggleWireframe();
    };

    const toggleGrid = () => {
        setShowGrid(!showGrid);
        viewerRef.current?.toggleGrid();
    };

    const toggleAxes = () => {
        setShowAxes(!showAxes);
        viewerRef.current?.toggleAxes();
    };

    const toggleGround = () => {
        setShowGround(!showGround);
        viewerRef.current?.toggleGround();
    };

    const togglePerspective = () => {
        setIsPerspective(!isPerspective);
        viewerRef.current?.togglePerspective();
    };

    // Decorate Handlers
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && viewerRef.current) {
            const url = URL.createObjectURL(file);
            viewerRef.current.addImageLayer(url);
            // Auto-switch to transform mode so gizmos appear
            setActiveTool('transform');
            viewerRef.current.setInteraction('transform');
        }
    };

    const handleAddText = () => {
        const text = prompt("Enter text to add:");
        if (text && viewerRef.current) {
            const color = prompt("Enter text color (hex or name):", "black") || "black";
            viewerRef.current.addTextLayer(text, color);
            // Auto-switch to transform mode so gizmos appear
            setActiveTool('transform');
            viewerRef.current.setInteraction('transform');
        }
    };

    return (
        <div className={cn(
            "flex flex-col bg-muted/30 dark:bg-background transition-all",
            isFullscreen ? "fixed inset-0 z-50" : "h-[calc(100vh-3rem)]"
        )}>
            {/* Library Modal */}
            <AnimatePresence>
                {isLibraryOpen && (
                    <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-4xl h-[80vh] bg-background border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden"
                        >
                            <div className="p-4 border-b border-border flex items-center justify-between">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <Boxes className="w-5 h-5" /> Model Library
                                </h2>
                                <Button variant="ghost" size="icon" onClick={() => setIsLibraryOpen(false)}><X className="w-5 h-5" /></Button>
                            </div>
                            <div className="p-4 border-b border-border flex gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Search models..."
                                        className="w-full pl-9 h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex bg-muted rounded-md p-1">
                                    <button
                                        onClick={() => setLibraryTab('all')}
                                        className={cn("px-3 py-1 text-sm font-medium rounded-sm transition-all", libraryTab === 'all' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground")}
                                    >
                                        All Models
                                    </button>
                                    <button
                                        onClick={() => setLibraryTab('favorites')}
                                        className={cn("px-3 py-1 text-sm font-medium rounded-sm transition-all", libraryTab === 'favorites' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground")}
                                    >
                                        Favorites ({favorites.length})
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {filteredModels.map((model) => (
                                    <div key={model.name} className="group relative bg-muted/30 rounded-lg border border-border overflow-hidden hover:border-primary/50 transition-all">
                                        <div className="aspect-square bg-muted/50 flex items-center justify-center relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-300">
                                            {(model as any).image ? (
                                                <img
                                                    src={(model as any).image}
                                                    alt={model.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Box className="w-8 h-8 text-muted-foreground" />
                                            )}
                                            <button
                                                onClick={(e) => { e.stopPropagation(); toggleFavorite(model.name); }}
                                                className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-background transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Heart className={cn("w-3.5 h-3.5", favorites.includes(model.name) ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
                                            </button>
                                        </div>
                                        <div className="p-3">
                                            <h3 className="font-medium text-sm truncate">{model.name}</h3>
                                            <p className="text-xs text-muted-foreground">{model.category}</p>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                className="w-full mt-2 h-7 text-xs"
                                                onClick={() => {
                                                    loadSampleModel(model);
                                                    setIsLibraryOpen(false);
                                                }}
                                            >
                                                Load
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Canvas Area with Sidebars */}
            <div className="flex-1 relative flex overflow-hidden">
                {/* LEFT SIDEBAR */}
                <AnimatePresence>
                    {uploadedModel && leftSidebarOpen && (
                        <motion.div
                            initial={{ x: -60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -60, opacity: 0 }}
                            className="w-14 bg-background/80 backdrop-blur-xl border-r border-border/50 flex flex-col py-2 z-20 shrink-0"
                        >
                            {/* Decorate Tools */}
                            {STEPS[currentStep].id === 'decorate' && (
                                <>
                                    <div className="px-2 flex flex-col gap-1">
                                        <ToolButton icon={Image} label="Add Image" onClick={() => imageInputRef.current?.click()} />
                                        <ToolButton icon={Type} label="Add Text" onClick={handleAddText} />
                                    </div>
                                    <ToolDivider />
                                </>
                            )}

                            {/* Selection Tools */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={MousePointer2} label="Select" active={activeTool === 'select'} onClick={() => setTool('select')} />
                                <ToolButton icon={Hand} label="Pan" active={activeTool === 'pan'} onClick={() => setTool('pan')} />
                                <ToolButton icon={Move3D} label="Transform" active={activeTool === 'transform'} onClick={() => { setTool('transform'); viewerRef.current?.toggleGizmo('position'); }} />
                            </div>
                            <ToolDivider />

                            {/* History */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Undo} label="Undo" disabled />
                                <ToolButton icon={Redo} label="Redo" disabled />
                                <ToolButton icon={History} label="History" />
                            </div>
                            <ToolDivider />

                            {/* View */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Focus} label="Frame Model" onClick={() => viewerRef.current?.frameModel()} />
                                <ToolButton icon={Crosshair} label="Center" onClick={() => viewerRef.current?.resetView()} />
                            </div>
                            <ToolDivider />

                            {/* Scene Elements */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Grid3X3} label="Toggle Grid" active={showGrid} onClick={() => { setShowGrid(!showGrid); viewerRef.current?.toggleGrid(); }} />
                                <ToolButton icon={Axis3D} label="Toggle Axes" active={showAxes} onClick={() => { setShowAxes(!showAxes); viewerRef.current?.toggleAxes(); }} />
                                <ToolButton icon={Square} label="Toggle Ground" active={showGround} onClick={() => { setShowGround(!showGround); viewerRef.current?.toggleGround(); }} />
                            </div>
                            <ToolDivider />

                            {/* Samples */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Boxes} label="Model Library" onClick={() => setIsLibraryOpen(true)} />
                                <ToolButton icon={Star} label="Favorites" onClick={() => { setLibraryTab('favorites'); setIsLibraryOpen(true); }} />
                            </div>

                            <div className="flex-1" />

                            {/* Bottom Actions */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Settings} label="Settings" onClick={() => setIsSettingsOpen(!isSettingsOpen)} />
                                <ToolButton icon={HelpCircle} label="Help" onClick={() => setIsHelpOpen(!isHelpOpen)} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Toggle Left Sidebar */}
                {uploadedModel && (
                    <button
                        onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-30 bg-background/80 backdrop-blur-xl border border-border/50 rounded-r-lg p-1 hover:bg-muted transition-colors"
                        style={{ left: leftSidebarOpen ? '56px' : '0' }}
                    >
                        {leftSidebarOpen ? <PanelLeftClose className="w-3 h-3" /> : <PanelLeftOpen className="w-3 h-3" />}
                    </button>
                )}

                {/* Main Viewer Area (Device Preview) */}
                <div className="flex-1 relative bg-muted/10 flex items-center justify-center p-4 overflow-hidden">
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
                                <div className="w-full max-w-2xl mt-8 text-center">
                                    <Button variant="link" onClick={() => setIsLibraryOpen(true)}>
                                        Allow me to browse the library instead
                                    </Button>
                                    <div className="grid grid-cols-4 gap-2 mt-4">
                                        {SAMPLE_MODELS.slice(0, 4).map((m) => (
                                            <button key={m.name} onClick={() => loadSampleModel(m)} className="text-xs p-2 bg-muted/50 rounded-lg hover:bg-primary/10 transition-colors">
                                                {m.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            // DEVICE FRAME
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className={cn(
                                    "relative shadow-2xl transition-all duration-500 bg-background overflow-hidden flex flex-col",
                                    deviceMode === 'desktop' && "w-full h-full rounded-none border-0",
                                    deviceMode === 'tablet' && "w-[768px] h-[1024px] max-h-full rounded-[24px] border-8 border-gray-800",
                                    deviceMode === 'mobile' && "w-[375px] h-[812px] max-h-full rounded-[40px] border-8 border-gray-800"
                                )}
                            >
                                {/* StatusBar for Mobile/Tablet */}
                                {(deviceMode === 'mobile' || deviceMode === 'tablet') && (
                                    <div className="h-6 w-full bg-gray-800 flex justify-center">
                                        <div className="h-4 w-32 bg-black rounded-b-xl" />
                                    </div>
                                )}

                                <div className="flex-1 relative">
                                    {/* Model Name Badge */}
                                    <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-background/80 backdrop-blur-xl rounded-full px-3 py-1.5 border border-border/50 shadow-lg pointer-events-none">
                                        <Box className="w-3.5 h-3.5 text-primary" />
                                        <span className="text-xs font-medium truncate max-w-[150px]">
                                            {uploadedModel.name}
                                        </span>
                                        {modelStats && (
                                            <span className="text-[10px] text-muted-foreground border-l border-border pl-2 ml-1">
                                                {modelStats.meshes} meshes • {(modelStats.vertices / 1000).toFixed(1)}k verts
                                            </span>
                                        )}
                                    </div>

                                    <BabylonViewer
                                        ref={viewerRef}
                                        modelUrl={uploadedModel.url}
                                        pluginExtension={uploadedModel.extension}
                                        className="w-full h-full"
                                        autoRotate={false}
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* RIGHT SIDEBAR - Enhanced */}
                <AnimatePresence>
                    {uploadedModel && rightSidebarOpen && (
                        <motion.div
                            initial={{ x: 60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 60, opacity: 0 }}
                            className="w-14 bg-background/80 backdrop-blur-xl border-l border-border/50 flex flex-col py-2 z-20 shrink-0"
                        >
                            {/* Close/Clear */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={X} label="Close Model" onClick={clearModel} />
                            </div>
                            <ToolDivider />

                            {/* Camera Controls */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={ZoomIn} label="Zoom In" onClick={() => viewerRef.current?.zoomIn()} />
                                <ToolButton icon={ZoomOut} label="Zoom Out" onClick={() => viewerRef.current?.zoomOut()} />
                                <ToolButton icon={RotateCcw} label="Reset View" onClick={() => viewerRef.current?.resetView()} />
                                <ToolButton icon={isAutoRotating ? Pause : Play} label="Auto Rotate" active={isAutoRotating} onClick={() => { setIsAutoRotating(!isAutoRotating); viewerRef.current?.toggleAutoRotate(); }} />
                            </div>
                            <ToolDivider />

                            {/* View Modes */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Cuboid} label="Perspective/Ortho" active={!isPerspective} onClick={() => { setIsPerspective(!isPerspective); viewerRef.current?.togglePerspective(); }} />
                                <ToolButton icon={Workflow} label="Wireframe" active={isWireframe} onClick={() => { setIsWireframe(!isWireframe); viewerRef.current?.toggleWireframe(); }} />
                            </div>
                            <ToolDivider />

                            {/* Lighting */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Sun} label="Bright Light" onClick={() => viewerRef.current?.setLightIntensity(1.5)} />
                                <ToolButton icon={Lightbulb} label="Normal Light" onClick={() => viewerRef.current?.setLightIntensity(1)} />
                            </div>
                            <ToolDivider />

                            {/* Backgrounds */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Image} label="Studio BG" onClick={() => handleBgChange("#f3f4f6")} />
                                <ToolButton icon={Circle} label="Dark BG" onClick={() => handleBgChange("#0f172a")} />
                            </div>
                            <ToolDivider />

                            {/* Export */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Download} label="Screenshot" onClick={() => viewerRef.current?.captureScreenshot()} />
                                <ToolButton icon={Share2} label="Share" />
                            </div>
                            <ToolDivider />

                            {/* Fullscreen */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton
                                    icon={isFullscreen ? Minimize2 : Maximize2}
                                    label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                                    onClick={() => setIsFullscreen(!isFullscreen)}
                                />
                            </div>

                            <div className="flex-1" />

                            {/* Device Preview */}
                            <div className="px-2 flex flex-col gap-1">
                                <ToolButton icon={Monitor} label="Desktop View" active={deviceMode === 'desktop'} onClick={() => setDeviceMode('desktop')} />
                                <ToolButton icon={Tablet} label="Tablet View" active={deviceMode === 'tablet'} onClick={() => setDeviceMode('tablet')} />
                                <ToolButton icon={Smartphone} label="Mobile View" active={deviceMode === 'mobile'} onClick={() => setDeviceMode('mobile')} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Toggle Right Sidebar */}
                {uploadedModel && (
                    <button
                        onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-30 bg-background/80 backdrop-blur-xl border border-border/50 rounded-l-lg p-1 hover:bg-muted transition-colors"
                        style={{ right: rightSidebarOpen ? '56px' : '0' }}
                    >
                        {rightSidebarOpen ? <PanelRightClose className="w-3 h-3" /> : <PanelRightOpen className="w-3 h-3" />}
                    </button>
                )}
            </div>

            {/* Bottom Control Bar - Auto Height */}
            <div className="bg-background border-t border-border/20 relative z-30 shrink-0">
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

                    {/* Controls - py instead of fixed height for auto-height */}
                    <div className="py-3 flex items-center justify-between px-4 gap-4">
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
                                            Upload a model to start
                                        </span>
                                    </motion.div>
                                )}

                                {currentStep === 1 && uploadedModel && (
                                    <motion.div
                                        key="studio-controls"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="flex flex-col items-center gap-2 w-full max-w-3xl px-2"
                                    >
                                        {/* Mode Toggles */}
                                        <div className="flex bg-muted/50 rounded-lg p-0.5">
                                            <button
                                                onClick={() => setStudioMode("camera")}
                                                className={cn("px-3 py-1 rounded-md text-[10px] font-medium transition-all", studioMode === "camera" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground")}
                                            >
                                                Camera
                                            </button>
                                            <button
                                                onClick={() => setStudioMode("color")}
                                                className={cn("px-3 py-1 rounded-md text-[10px] font-medium transition-all", studioMode === "color" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground")}
                                            >
                                                Color & Material
                                            </button>
                                        </div>

                                        {studioMode === "camera" ? (
                                            <div className="flex items-center gap-1 flex-wrap justify-center">
                                                {PRESETS.map((preset) => (
                                                    <button
                                                        key={preset.id}
                                                        onClick={() => handlePresetChange(preset.id)}
                                                        className={cn(
                                                            "flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg transition-all min-w-[50px]",
                                                            activePreset === preset.id
                                                                ? "bg-primary/10 text-primary"
                                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "w-7 h-7 rounded-md flex items-center justify-center transition-all",
                                                            activePreset === preset.id
                                                                ? "bg-primary text-primary-foreground"
                                                                : "bg-muted"
                                                        )}>
                                                            <preset.icon className="w-3.5 h-3.5" />
                                                        </div>
                                                        <span className="text-[9px] font-medium">{preset.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-4 flex-wrap justify-center">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold text-center">Model</span>
                                                    <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/50">
                                                        {COLORS.map((color) => (
                                                            <button
                                                                key={color.name}
                                                                onClick={() => handleColorChange(color.value)}
                                                                className="w-5 h-5 rounded-full border border-border/20 shadow-sm hover:scale-110 transition-transform"
                                                                style={{ backgroundColor: color.value }}
                                                                title={color.name}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="w-px h-6 bg-border hidden sm:block" />
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold text-center">Background</span>
                                                    <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/50">
                                                        {BG_COLORS.map((color) => (
                                                            <button
                                                                key={color.name}
                                                                onClick={() => handleBgChange(color.value)}
                                                                className="w-5 h-5 rounded-full border border-border/20 shadow-sm hover:scale-110 transition-transform"
                                                                style={{ backgroundColor: color.value }}
                                                                title={color.name}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {currentStep === 3 && (
                                    <motion.div
                                        key="export"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="flex items-center gap-2 flex-wrap justify-center"
                                    >
                                        <Button
                                            variant="outline"
                                            className="gap-2 h-9"
                                            onClick={() => viewerRef.current?.captureScreenshot()}
                                        >
                                            <Download className="w-4 h-4" />
                                            Download
                                        </Button>
                                        <Button variant="outline" className="gap-2 h-9">
                                            <Share2 className="w-4 h-4" />
                                            Share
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

            <input
                type="file"
                ref={imageInputRef}
                hidden
                accept="image/*"
                onChange={handleImageUpload}
            />
        </div>
    );
}
