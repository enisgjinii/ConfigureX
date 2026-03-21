"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Download,
    Trash2,
    Search,
    Grid3X3,
    List,
    Star,
    StarOff,
    X,
    Video,
    Play,
    Pause,
    Film,
    Camera,
    Filter,
    ChevronDown,
    MoreVertical,
    Check,
    Archive,
    Share2,
    Calendar,
    SortAsc,
    SortDesc,
    Clock,
    Scissors,
    RotateCcw,
    Sparkles,
    Upload,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";

// Types
interface StudioVideo {
    id: string;
    name: string;
    url: string;
    thumbnail: string;
    type: "360" | "animation" | "custom" | "recording";
    createdAt: Date;
    duration: number; // seconds
    size: number; // bytes
    width: number;
    height: number;
    favorite: boolean;
    fps?: number;
}

// Mock data for demonstration
const MOCK_VIDEOS: StudioVideo[] = [
    {
        id: "1",
        name: "Product Turntable",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        type: "360",
        createdAt: new Date(Date.now() - 3600000),
        duration: 8,
        size: 2450000,
        width: 1920,
        height: 1080,
        favorite: true,
        fps: 30,
    },
    {
        id: "2",
        name: "Zoom Animation",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        type: "animation",
        createdAt: new Date(Date.now() - 7200000),
        duration: 5,
        size: 1820000,
        width: 1920,
        height: 1080,
        favorite: false,
        fps: 60,
    },
    {
        id: "3",
        name: "Sneaker Showcase",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        type: "custom",
        createdAt: new Date(Date.now() - 86400000),
        duration: 15,
        size: 8900000,
        width: 3840,
        height: 2160,
        favorite: true,
        fps: 30,
    },
    {
        id: "4",
        name: "Quick Recording",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400",
        type: "recording",
        createdAt: new Date(Date.now() - 172800000),
        duration: 22,
        size: 12560000,
        width: 1920,
        height: 1080,
        favorite: false,
        fps: 30,
    },
    {
        id: "5",
        name: "Headphones 360",
        url: "https://www.w3schools.com/html/mov_bbb.mp4",
        thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
        type: "360",
        createdAt: new Date(Date.now() - 259200000),
        duration: 10,
        size: 4230000,
        width: 1920,
        height: 1080,
        favorite: false,
        fps: 30,
    },
];

// Type icons and colors
const TYPE_CONFIG = {
    "360": { icon: RotateCcw, color: "bg-blue-500/10 text-blue-500", label: "360°" },
    animation: { icon: Film, color: "bg-purple-500/10 text-purple-500", label: "Animation" },
    custom: { icon: Video, color: "bg-green-500/10 text-green-500", label: "Custom" },
    recording: { icon: Camera, color: "bg-orange-500/10 text-orange-500", label: "Recording" },
};

export default function VideosPage() {
    const [videos, setVideos] = useState<StudioVideo[]>(MOCK_VIDEOS);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());
    const [filterType, setFilterType] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<"date" | "name" | "duration" | "size">("date");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
    const [playerVideo, setPlayerVideo] = useState<StudioVideo | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [turntableOpen, setTurntableOpen] = useState(false);
    const [turntableImage, setTurntableImage] = useState<string | null>(null);
    const [turntableImageName, setTurntableImageName] = useState("Product");
    const [turntableDuration, setTurntableDuration] = useState(8);
    const [turntableFps, setTurntableFps] = useState(30);
    const [turntableTurns, setTurntableTurns] = useState(1);
    const [turntableDirection, setTurntableDirection] = useState<"cw" | "ccw">("cw");
    const [turntableBg, setTurntableBg] = useState("#0b1020");
    const [isGeneratingTurntable, setIsGeneratingTurntable] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const turntableInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (turntableImage?.startsWith("blob:")) {
                URL.revokeObjectURL(turntableImage);
            }
        };
    }, [turntableImage]);

    // Filtered and sorted videos
    const filteredVideos = useMemo(() => {
        let result = [...videos];

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter((vid) => vid.name.toLowerCase().includes(query));
        }

        // Type filter
        if (filterType) {
            result = result.filter((vid) => vid.type === filterType);
        }

        // Favorites filter
        if (showFavoritesOnly) {
            result = result.filter((vid) => vid.favorite);
        }

        // Sort
        result.sort((a, b) => {
            let comparison = 0;
            switch (sortBy) {
                case "date":
                    comparison = a.createdAt.getTime() - b.createdAt.getTime();
                    break;
                case "name":
                    comparison = a.name.localeCompare(b.name);
                    break;
                case "duration":
                    comparison = a.duration - b.duration;
                    break;
                case "size":
                    comparison = a.size - b.size;
                    break;
            }
            return sortOrder === "asc" ? comparison : -comparison;
        });

        return result;
    }, [videos, searchQuery, filterType, sortBy, sortOrder, showFavoritesOnly]);

    // Toggle selection
    const toggleSelection = (id: string) => {
        setSelectedVideos((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    // Select all
    const selectAll = () => {
        if (selectedVideos.size === filteredVideos.length) {
            setSelectedVideos(new Set());
        } else {
            setSelectedVideos(new Set(filteredVideos.map((vid) => vid.id)));
        }
    };

    // Toggle favorite
    const toggleFavorite = (id: string) => {
        setVideos((prev) =>
            prev.map((vid) => (vid.id === id ? { ...vid, favorite: !vid.favorite } : vid))
        );
    };

    // Delete video(s)
    const deleteVideos = (ids: string[]) => {
        setVideos((prev) => prev.filter((vid) => !ids.includes(vid.id)));
        setSelectedVideos((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.delete(id));
            return next;
        });
    };

    // Download video
    const downloadVideo = async (video: StudioVideo) => {
        const link = document.createElement("a");
        link.href = video.url;
        link.download = `${video.name}.mp4`;
        link.click();
    };

    // Format file size
    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    // Format duration
    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    // Format date
    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (hours < 1) return "Just now";
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    // Video player controls
    const togglePlayPause = () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleSeek = (value: number[]) => {
        if (videoRef.current && playerVideo) {
            videoRef.current.currentTime = (value[0] / 100) * playerVideo.duration;
        }
    };

    const handleTurntableUpload = (file: File) => {
        if (turntableImage?.startsWith("blob:")) {
            URL.revokeObjectURL(turntableImage);
        }
        const url = URL.createObjectURL(file);
        setTurntableImage(url);
        setTurntableImageName(file.name.replace(/\.[^/.]+$/, "") || "Product");
    };

    const loadImage = (src: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });

    const generateTurntableVideo = async () => {
        if (!turntableImage || isGeneratingTurntable) return;

        setIsGeneratingTurntable(true);
        try {
            const image = await loadImage(turntableImage);

            const width = 1080;
            const height = 1080;
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas context unavailable");

            const totalFrames = Math.max(2, Math.floor(turntableDuration * turntableFps));
            const stream = canvas.captureStream(turntableFps);

            const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
                ? "video/webm;codecs=vp9"
                : "video/webm;codecs=vp8";

            const chunks: BlobPart[] = [];
            const recorder = new MediaRecorder(stream, { mimeType });
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) chunks.push(event.data);
            };

            const recorderStopped = new Promise<void>((resolve) => {
                recorder.onstop = () => resolve();
            });

            recorder.start();

            for (let frame = 0; frame < totalFrames; frame++) {
                const progress = frame / (totalFrames - 1);
                const dir = turntableDirection === "cw" ? 1 : -1;
                const angle = progress * Math.PI * 2 * turntableTurns * dir;

                ctx.fillStyle = turntableBg;
                ctx.fillRect(0, 0, width, height);

                // Floor glow/shadow
                ctx.save();
                ctx.translate(width / 2, height * 0.72);
                ctx.scale(1, 0.25);
                const shadowRadius = 220 + 25 * Math.sin(angle * 2);
                const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, shadowRadius);
                grad.addColorStop(0, "rgba(0,0,0,0.32)");
                grad.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(0, 0, shadowRadius, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                // Product fake 3D turntable effect
                const absCos = Math.abs(Math.cos(angle));
                const scaleX = 0.28 + absCos * 0.72;
                const bob = Math.sin(progress * Math.PI * 2) * 8;

                const maxW = width * 0.48;
                const maxH = height * 0.56;
                const baseScale = Math.min(maxW / image.width, maxH / image.height);
                const drawW = image.width * baseScale * scaleX;
                const drawH = image.height * baseScale;
                const x = width / 2 - drawW / 2;
                const y = height * 0.5 - drawH / 2 + bob;

                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.filter = "drop-shadow(0 20px 30px rgba(0,0,0,0.35))";
                ctx.drawImage(image, x, y, drawW, drawH);
                ctx.restore();

                // specular shine for motion feel
                const shineX = width / 2 + Math.sin(angle) * 180;
                const shine = ctx.createLinearGradient(shineX - 40, 0, shineX + 60, 0);
                shine.addColorStop(0, "rgba(255,255,255,0)");
                shine.addColorStop(0.5, "rgba(255,255,255,0.08)");
                shine.addColorStop(1, "rgba(255,255,255,0)");
                ctx.fillStyle = shine;
                ctx.fillRect(0, 0, width, height);

                await new Promise((resolve) => setTimeout(resolve, 1000 / turntableFps));
            }

            recorder.stop();
            await recorderStopped;

            const blob = new Blob(chunks, { type: "video/webm" });
            const videoUrl = URL.createObjectURL(blob);
            const thumb = canvas.toDataURL("image/jpeg", 0.82);

            const generatedVideo: StudioVideo = {
                id: crypto.randomUUID(),
                name: `${turntableImageName} Turntable`,
                url: videoUrl,
                thumbnail: thumb,
                type: "360",
                createdAt: new Date(),
                duration: turntableDuration,
                size: blob.size,
                width,
                height,
                favorite: false,
                fps: turntableFps,
            };

            setVideos((prev) => [generatedVideo, ...prev]);
            setPlayerVideo(generatedVideo);
            setTurntableOpen(false);
        } catch (error) {
            console.error("Failed generating turntable video", error);
        } finally {
            setIsGeneratingTurntable(false);
        }
    };

    return (
        <div className="h-[calc(100vh-3rem)] flex flex-col bg-muted/30 dark:bg-background">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-background/80 backdrop-blur-sm">
                {/* Left: Search + Filters */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <Input
                            placeholder="Search videos..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-48 h-8 pl-8 text-xs"
                        />
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                                <Filter className="w-3.5 h-3.5" />
                                {filterType ? TYPE_CONFIG[filterType as keyof typeof TYPE_CONFIG].label : "All Types"}
                                <ChevronDown className="w-3 h-3" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuItem onClick={() => setFilterType(null)}>
                                <Check className={cn("w-3.5 h-3.5 mr-2", !filterType ? "opacity-100" : "opacity-0")} />
                                All Types
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                                <DropdownMenuItem key={key} onClick={() => setFilterType(key)}>
                                    <Check className={cn("w-3.5 h-3.5 mr-2", filterType === key ? "opacity-100" : "opacity-0")} />
                                    <config.icon className="w-3.5 h-3.5 mr-2" />
                                    {config.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                        variant={showFavoritesOnly ? "default" : "outline"}
                        size="sm"
                        className="h-8 text-xs gap-1.5"
                        onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                    >
                        <Star className={cn("w-3.5 h-3.5", showFavoritesOnly && "fill-current")} />
                        Favorites
                    </Button>
                </div>

                {/* Right: Sort + View + Actions */}
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        className="h-8 text-xs gap-1.5"
                        onClick={() => setTurntableOpen(true)}
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        Turntable Video
                    </Button>

                    {/* Bulk Actions */}
                    {selectedVideos.size > 0 && (
                        <div className="flex items-center gap-1 mr-2 pr-2 border-r border-border/40">
                            <span className="text-xs text-muted-foreground">{selectedVideos.size} selected</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => deleteVideos(Array.from(selectedVideos))}
                            >
                                <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                                <Download className="w-3.5 h-3.5" />
                            </Button>
                        </div>
                    )}

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                                {sortOrder === "asc" ? <SortAsc className="w-3.5 h-3.5" /> : <SortDesc className="w-3.5 h-3.5" />}
                                {sortBy === "date" ? "Date" : sortBy === "name" ? "Name" : sortBy === "duration" ? "Duration" : "Size"}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSortBy("date")}>
                                <Calendar className="w-3.5 h-3.5 mr-2" /> Date
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSortBy("name")}>
                                <span className="w-3.5 h-3.5 mr-2 text-center font-bold">A</span> Name
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSortBy("duration")}>
                                <Clock className="w-3.5 h-3.5 mr-2" /> Duration
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSortBy("size")}>
                                <Archive className="w-3.5 h-3.5 mr-2" /> Size
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>
                                {sortOrder === "asc" ? <SortDesc className="w-3.5 h-3.5 mr-2" /> : <SortAsc className="w-3.5 h-3.5 mr-2" />}
                                {sortOrder === "asc" ? "Descending" : "Ascending"}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <div className="flex items-center border rounded-md overflow-hidden">
                        <Button
                            variant={viewMode === "grid" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-8 w-8 rounded-none"
                            onClick={() => setViewMode("grid")}
                        >
                            <Grid3X3 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            variant={viewMode === "list" ? "secondary" : "ghost"}
                            size="icon"
                            className="h-8 w-8 rounded-none"
                            onClick={() => setViewMode("list")}
                        >
                            <List className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {filteredVideos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <Video className="w-16 h-16 text-muted-foreground/30 mb-4" />
                        <h3 className="text-lg font-semibold text-muted-foreground">No videos found</h3>
                        <p className="text-sm text-muted-foreground/70 max-w-xs mt-1">
                            {searchQuery || filterType
                                ? "Try adjusting your filters or search query."
                                : "Record 360° turntables or animations in the Studio to see them here."}
                        </p>
                    </div>
                ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {filteredVideos.map((video) => {
                            const config = TYPE_CONFIG[video.type];
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={video.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={cn(
                                        "group relative rounded-lg overflow-hidden border border-border/50 bg-card cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                                        selectedVideos.has(video.id) && "ring-2 ring-primary"
                                    )}
                                >
                                    {/* Checkbox */}
                                    <div
                                        className={cn(
                                            "absolute top-2 left-2 z-10 transition-opacity",
                                            selectedVideos.has(video.id) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                        )}
                                    >
                                        <Checkbox
                                            checked={selectedVideos.has(video.id)}
                                            onCheckedChange={() => toggleSelection(video.id)}
                                            className="bg-background/80 backdrop-blur-sm"
                                        />
                                    </div>

                                    {/* Favorite */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleFavorite(video.id);
                                        }}
                                        aria-label={video.favorite ? "Remove favorite" : "Add favorite"}
                                        title={video.favorite ? "Remove favorite" : "Add favorite"}
                                        className={cn(
                                            "absolute top-2 right-2 z-10 p-1 rounded-full transition-all",
                                            video.favorite
                                                ? "opacity-100 text-yellow-500"
                                                : "opacity-0 group-hover:opacity-100 text-white/70 hover:text-yellow-500"
                                        )}
                                    >
                                        <Star className={cn("w-4 h-4", video.favorite && "fill-current")} />
                                    </button>

                                    {/* Thumbnail */}
                                    <div
                                        className="aspect-video bg-muted relative"
                                        onClick={() => setPlayerVideo(video)}
                                    >
                                        <img
                                            src={video.thumbnail}
                                            alt={video.name}
                                            className="w-full h-full object-cover"
                                        />
                                        {/* Play overlay */}
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                                                <Play className="w-5 h-5 text-black ml-0.5" />
                                            </div>
                                        </div>
                                        {/* Duration badge */}
                                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                                            {formatDuration(video.duration)}
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-2 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium truncate flex-1">{video.name}</span>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1">
                                                        <MoreVertical className="w-3.5 h-3.5" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => setPlayerVideo(video)}>
                                                        <Play className="w-3.5 h-3.5 mr-2" /> Play
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => downloadVideo(video)}>
                                                        <Download className="w-3.5 h-3.5 mr-2" /> Download
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Share2 className="w-3.5 h-3.5 mr-2" /> Share
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Scissors className="w-3.5 h-3.5 mr-2" /> Trim
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-destructive"
                                                        onClick={() => deleteVideos([video.id])}
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0", config.color)}>
                                                <Icon className="w-2.5 h-2.5 mr-1" />
                                                {config.label}
                                            </Badge>
                                            <span className="text-[10px] text-muted-foreground">{formatDate(video.createdAt)}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="space-y-1">
                        {/* List Header */}
                        <div className="flex items-center gap-4 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground border-b">
                            <div className="w-6">
                                <Checkbox
                                    checked={selectedVideos.size === filteredVideos.length && filteredVideos.length > 0}
                                    onCheckedChange={selectAll}
                                />
                            </div>
                            <div className="w-24" />
                            <div className="flex-1">Name</div>
                            <div className="w-20">Type</div>
                            <div className="w-16 text-right">Duration</div>
                            <div className="w-20 text-right">Size</div>
                            <div className="w-24 text-right">Created</div>
                            <div className="w-8" />
                        </div>
                        {filteredVideos.map((video) => {
                            const config = TYPE_CONFIG[video.type];
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={video.id}
                                    layout
                                    className={cn(
                                        "flex items-center gap-4 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors",
                                        selectedVideos.has(video.id) && "bg-primary/5"
                                    )}
                                >
                                    <div className="w-6">
                                        <Checkbox
                                            checked={selectedVideos.has(video.id)}
                                            onCheckedChange={() => toggleSelection(video.id)}
                                        />
                                    </div>
                                    <div
                                        className="w-24 h-14 rounded-md overflow-hidden bg-muted cursor-pointer relative group"
                                        onClick={() => setPlayerVideo(video)}
                                    >
                                        <img src={video.thumbnail} alt={video.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Play className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/70 text-white text-[9px] font-mono">
                                            {formatDuration(video.duration)}
                                        </div>
                                    </div>
                                    <div className="flex-1 flex items-center gap-2">
                                        <span className="text-sm font-medium truncate">{video.name}</span>
                                        {video.favorite && <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />}
                                    </div>
                                    <div className="w-20">
                                        <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0", config.color)}>
                                            <Icon className="w-2.5 h-2.5 mr-1" />
                                            {config.label}
                                        </Badge>
                                    </div>
                                    <div className="w-16 text-right text-xs text-muted-foreground font-mono">
                                        {formatDuration(video.duration)}
                                    </div>
                                    <div className="w-20 text-right text-xs text-muted-foreground">{formatSize(video.size)}</div>
                                    <div className="w-24 text-right text-xs text-muted-foreground">{formatDate(video.createdAt)}</div>
                                    <div className="w-8">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                                    <MoreVertical className="w-3.5 h-3.5" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => toggleFavorite(video.id)}>
                                                    {video.favorite ? <StarOff className="w-3.5 h-3.5 mr-2" /> : <Star className="w-3.5 h-3.5 mr-2" />}
                                                    {video.favorite ? "Unfavorite" : "Favorite"}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => downloadVideo(video)}>
                                                    <Download className="w-3.5 h-3.5 mr-2" /> Download
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>
                                                    <Share2 className="w-3.5 h-3.5 mr-2" /> Share
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive" onClick={() => deleteVideos([video.id])}>
                                                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Video Player Modal */}
            <Dialog open={!!playerVideo} onOpenChange={() => { setPlayerVideo(null); setIsPlaying(false); }}>
                <DialogContent className="max-w-4xl p-0 overflow-hidden">
                    {playerVideo && (
                        <>
                            <div className="relative bg-black flex items-center justify-center">
                                <video
                                    ref={videoRef}
                                    src={playerVideo.url}
                                    className="max-w-full max-h-[70vh]"
                                    onTimeUpdate={handleTimeUpdate}
                                    onEnded={() => setIsPlaying(false)}
                                />
                            </div>
                            <div className="p-4 bg-background space-y-3">
                                {/* Seek bar */}
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-muted-foreground font-mono w-10">
                                        {formatDuration(currentTime)}
                                    </span>
                                    <Slider
                                        value={[(currentTime / playerVideo.duration) * 100]}
                                        max={100}
                                        step={0.1}
                                        onValueChange={handleSeek}
                                        className="flex-1"
                                    />
                                    <span className="text-xs text-muted-foreground font-mono w-10">
                                        {formatDuration(playerVideo.duration)}
                                    </span>
                                </div>
                                {/* Controls */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold">{playerVideo.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {playerVideo.width} × {playerVideo.height} • {playerVideo.fps}fps • {formatSize(playerVideo.size)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="icon" onClick={togglePlayPause}>
                                            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => toggleFavorite(playerVideo.id)}>
                                            <Star className={cn("w-4 h-4 mr-2", playerVideo.favorite && "fill-current text-yellow-500")} />
                                            {playerVideo.favorite ? "Favorited" : "Favorite"}
                                        </Button>
                                        <Button size="sm" onClick={() => downloadVideo(playerVideo)}>
                                            <Download className="w-4 h-4 mr-2" /> Download
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Turntable Generator Modal */}
            <Dialog open={turntableOpen} onOpenChange={setTurntableOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-primary" />
                            3D Turntable Video Generator
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <input
                            ref={turntableInputRef}
                            type="file"
                            accept="image/*"
                            title="Upload product image"
                            aria-label="Upload product image"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleTurntableUpload(file);
                            }}
                        />

                        {!turntableImage ? (
                            <button
                                type="button"
                                onClick={() => turntableInputRef.current?.click()}
                                className="w-full rounded-xl border border-dashed border-border p-8 text-center hover:border-primary/40 hover:bg-muted/40 transition-colors"
                            >
                                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                <p className="text-sm font-medium">Upload product image</p>
                                <p className="text-xs text-muted-foreground mt-1">PNG/JPG recommended with transparent background</p>
                            </button>
                        ) : (
                            <div className="grid grid-cols-[140px_1fr] gap-4 rounded-xl border border-border p-3">
                                <div className="aspect-square rounded-lg overflow-hidden bg-muted/50">
                                    <img src={turntableImage} alt="Turntable source" className="w-full h-full object-contain" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm font-medium truncate">{turntableImageName}</p>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={() => turntableInputRef.current?.click()}>
                                            Replace image
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                if (turntableImage?.startsWith("blob:")) URL.revokeObjectURL(turntableImage);
                                                setTurntableImage(null);
                                                setTurntableImageName("Product");
                                            }}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Output: 1080×1080 WebM • fake 3D spin effect
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Duration: {turntableDuration}s</label>
                                <Slider value={[turntableDuration]} min={3} max={20} step={1} onValueChange={(v) => setTurntableDuration(v[0])} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">FPS: {turntableFps}</label>
                                <Slider value={[turntableFps]} min={24} max={60} step={6} onValueChange={(v) => setTurntableFps(v[0])} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Revolutions: {turntableTurns}</label>
                                <Slider value={[turntableTurns]} min={1} max={4} step={1} onValueChange={(v) => setTurntableTurns(v[0])} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-muted-foreground">Background</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={turntableBg}
                                        onChange={(e) => setTurntableBg(e.target.value)}
                                        title="Choose background color"
                                        aria-label="Choose background color"
                                        className="h-8 w-10 rounded border border-border bg-transparent"
                                    />
                                    <Input value={turntableBg} onChange={(e) => setTurntableBg(e.target.value)} className="h-8 text-xs" />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Button
                                    variant={turntableDirection === "cw" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setTurntableDirection("cw")}
                                >
                                    Clockwise
                                </Button>
                                <Button
                                    variant={turntableDirection === "ccw" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setTurntableDirection("ccw")}
                                >
                                    Counter-clockwise
                                </Button>
                            </div>

                            <Button
                                onClick={generateTurntableVideo}
                                disabled={!turntableImage || isGeneratingTurntable}
                            >
                                {isGeneratingTurntable ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Video className="w-4 h-4 mr-2" />
                                        Generate video
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
