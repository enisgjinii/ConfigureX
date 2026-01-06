"use client";

import { useState, useEffect, useMemo } from "react";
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
    ImageIcon,
    Sparkles,
    Camera,
    Filter,
    ChevronDown,
    MoreVertical,
    Check,
    Archive,
    Share2,
    ZoomIn,
    Calendar,
    SortAsc,
    SortDesc,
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

// Types
interface StudioImage {
    id: string;
    name: string;
    url: string;
    thumbnail?: string;
    type: "screenshot" | "ai-texture" | "render" | "upload";
    createdAt: Date;
    size: number; // bytes
    width: number;
    height: number;
    favorite: boolean;
    tags?: string[];
}

// Mock data for demonstration
const MOCK_IMAGES: StudioImage[] = [
    {
        id: "1",
        name: "Product Shot 1",
        url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        type: "screenshot",
        createdAt: new Date(Date.now() - 3600000),
        size: 245000,
        width: 1920,
        height: 1080,
        favorite: true,
        tags: ["product", "watch"],
    },
    {
        id: "2",
        name: "AI Texture - Marble",
        url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
        type: "ai-texture",
        createdAt: new Date(Date.now() - 7200000),
        size: 512000,
        width: 1024,
        height: 1024,
        favorite: false,
        tags: ["marble", "texture"],
    },
    {
        id: "3",
        name: "Sneaker Render",
        url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        type: "render",
        createdAt: new Date(Date.now() - 86400000),
        size: 890000,
        width: 3840,
        height: 2160,
        favorite: true,
        tags: ["sneaker", "product"],
    },
    {
        id: "4",
        name: "Wood Grain Texture",
        url: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400",
        type: "ai-texture",
        createdAt: new Date(Date.now() - 172800000),
        size: 356000,
        width: 1024,
        height: 1024,
        favorite: false,
        tags: ["wood", "texture"],
    },
    {
        id: "5",
        name: "Headphones 360",
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        type: "screenshot",
        createdAt: new Date(Date.now() - 259200000),
        size: 423000,
        width: 1920,
        height: 1080,
        favorite: false,
        tags: ["headphones", "audio"],
    },
    {
        id: "6",
        name: "Ceramic Vase",
        url: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=1200",
        thumbnail: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=400",
        type: "render",
        createdAt: new Date(Date.now() - 345600000),
        size: 678000,
        width: 2560,
        height: 1440,
        favorite: true,
        tags: ["ceramic", "vase"],
    },
];

// Type icons and colors
const TYPE_CONFIG = {
    screenshot: { icon: Camera, color: "bg-blue-500/10 text-blue-500", label: "Screenshot" },
    "ai-texture": { icon: Sparkles, color: "bg-purple-500/10 text-purple-500", label: "AI Texture" },
    render: { icon: ImageIcon, color: "bg-green-500/10 text-green-500", label: "Render" },
    upload: { icon: ImageIcon, color: "bg-orange-500/10 text-orange-500", label: "Upload" },
};

export default function ImagesPage() {
    const [images, setImages] = useState<StudioImage[]>(MOCK_IMAGES);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
    const [filterType, setFilterType] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<"date" | "name" | "size">("date");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
    const [lightboxImage, setLightboxImage] = useState<StudioImage | null>(null);

    // Filtered and sorted images
    const filteredImages = useMemo(() => {
        let result = [...images];

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                (img) =>
                    img.name.toLowerCase().includes(query) ||
                    img.tags?.some((tag) => tag.toLowerCase().includes(query))
            );
        }

        // Type filter
        if (filterType) {
            result = result.filter((img) => img.type === filterType);
        }

        // Favorites filter
        if (showFavoritesOnly) {
            result = result.filter((img) => img.favorite);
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
                case "size":
                    comparison = a.size - b.size;
                    break;
            }
            return sortOrder === "asc" ? comparison : -comparison;
        });

        return result;
    }, [images, searchQuery, filterType, sortBy, sortOrder, showFavoritesOnly]);

    // Toggle selection
    const toggleSelection = (id: string) => {
        setSelectedImages((prev) => {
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
        if (selectedImages.size === filteredImages.length) {
            setSelectedImages(new Set());
        } else {
            setSelectedImages(new Set(filteredImages.map((img) => img.id)));
        }
    };

    // Toggle favorite
    const toggleFavorite = (id: string) => {
        setImages((prev) =>
            prev.map((img) => (img.id === id ? { ...img, favorite: !img.favorite } : img))
        );
    };

    // Delete image(s)
    const deleteImages = (ids: string[]) => {
        setImages((prev) => prev.filter((img) => !ids.includes(img.id)));
        setSelectedImages((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.delete(id));
            return next;
        });
    };

    // Download image
    const downloadImage = async (image: StudioImage) => {
        const link = document.createElement("a");
        link.href = image.url;
        link.download = `${image.name}.png`;
        link.click();
    };

    // Format file size
    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

    return (
        <div className="h-[calc(100vh-3rem)] flex flex-col bg-muted/30 dark:bg-background">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-background/80 backdrop-blur-sm">
                {/* Left: Search + Filters */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                        <Input
                            placeholder="Search images..."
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
                    {/* Bulk Actions */}
                    {selectedImages.size > 0 && (
                        <div className="flex items-center gap-1 mr-2 pr-2 border-r border-border/40">
                            <span className="text-xs text-muted-foreground">{selectedImages.size} selected</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => deleteImages(Array.from(selectedImages))}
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
                                {sortBy === "date" ? "Date" : sortBy === "name" ? "Name" : "Size"}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSortBy("date")}>
                                <Calendar className="w-3.5 h-3.5 mr-2" /> Date
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSortBy("name")}>
                                <span className="w-3.5 h-3.5 mr-2 text-center font-bold">A</span> Name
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
                {filteredImages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <ImageIcon className="w-16 h-16 text-muted-foreground/30 mb-4" />
                        <h3 className="text-lg font-semibold text-muted-foreground">No images found</h3>
                        <p className="text-sm text-muted-foreground/70 max-w-xs mt-1">
                            {searchQuery || filterType
                                ? "Try adjusting your filters or search query."
                                : "Capture screenshots or generate AI textures in the Studio to see them here."}
                        </p>
                    </div>
                ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {filteredImages.map((image) => {
                            const config = TYPE_CONFIG[image.type];
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={image.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className={cn(
                                        "group relative rounded-lg overflow-hidden border border-border/50 bg-card cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                                        selectedImages.has(image.id) && "ring-2 ring-primary"
                                    )}
                                >
                                    {/* Checkbox */}
                                    <div
                                        className={cn(
                                            "absolute top-2 left-2 z-10 transition-opacity",
                                            selectedImages.has(image.id) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                        )}
                                    >
                                        <Checkbox
                                            checked={selectedImages.has(image.id)}
                                            onCheckedChange={() => toggleSelection(image.id)}
                                            className="bg-background/80 backdrop-blur-sm"
                                        />
                                    </div>

                                    {/* Favorite */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleFavorite(image.id);
                                        }}
                                        className={cn(
                                            "absolute top-2 right-2 z-10 p-1 rounded-full transition-all",
                                            image.favorite
                                                ? "opacity-100 text-yellow-500"
                                                : "opacity-0 group-hover:opacity-100 text-white/70 hover:text-yellow-500"
                                        )}
                                    >
                                        <Star className={cn("w-4 h-4", image.favorite && "fill-current")} />
                                    </button>

                                    {/* Image */}
                                    <div
                                        className="aspect-square bg-muted"
                                        onClick={() => setLightboxImage(image)}
                                    >
                                        <img
                                            src={image.thumbnail || image.url}
                                            alt={image.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Info */}
                                    <div className="p-2 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium truncate flex-1">{image.name}</span>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1">
                                                        <MoreVertical className="w-3.5 h-3.5" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => setLightboxImage(image)}>
                                                        <ZoomIn className="w-3.5 h-3.5 mr-2" /> View
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => downloadImage(image)}>
                                                        <Download className="w-3.5 h-3.5 mr-2" /> Download
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Share2 className="w-3.5 h-3.5 mr-2" /> Share
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-destructive"
                                                        onClick={() => deleteImages([image.id])}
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
                                            <span className="text-[10px] text-muted-foreground">{formatDate(image.createdAt)}</span>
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
                                    checked={selectedImages.size === filteredImages.length && filteredImages.length > 0}
                                    onCheckedChange={selectAll}
                                />
                            </div>
                            <div className="w-10" />
                            <div className="flex-1">Name</div>
                            <div className="w-24">Type</div>
                            <div className="w-20 text-right">Size</div>
                            <div className="w-24 text-right">Created</div>
                            <div className="w-8" />
                        </div>
                        {filteredImages.map((image) => {
                            const config = TYPE_CONFIG[image.type];
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={image.id}
                                    layout
                                    className={cn(
                                        "flex items-center gap-4 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors",
                                        selectedImages.has(image.id) && "bg-primary/5"
                                    )}
                                >
                                    <div className="w-6">
                                        <Checkbox
                                            checked={selectedImages.has(image.id)}
                                            onCheckedChange={() => toggleSelection(image.id)}
                                        />
                                    </div>
                                    <div
                                        className="w-10 h-10 rounded-md overflow-hidden bg-muted cursor-pointer"
                                        onClick={() => setLightboxImage(image)}
                                    >
                                        <img src={image.thumbnail || image.url} alt={image.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 flex items-center gap-2">
                                        <span className="text-sm font-medium truncate">{image.name}</span>
                                        {image.favorite && <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />}
                                    </div>
                                    <div className="w-24">
                                        <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0", config.color)}>
                                            <Icon className="w-2.5 h-2.5 mr-1" />
                                            {config.label}
                                        </Badge>
                                    </div>
                                    <div className="w-20 text-right text-xs text-muted-foreground">{formatSize(image.size)}</div>
                                    <div className="w-24 text-right text-xs text-muted-foreground">{formatDate(image.createdAt)}</div>
                                    <div className="w-8">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                                    <MoreVertical className="w-3.5 h-3.5" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => toggleFavorite(image.id)}>
                                                    {image.favorite ? <StarOff className="w-3.5 h-3.5 mr-2" /> : <Star className="w-3.5 h-3.5 mr-2" />}
                                                    {image.favorite ? "Unfavorite" : "Favorite"}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => downloadImage(image)}>
                                                    <Download className="w-3.5 h-3.5 mr-2" /> Download
                                                </DropdownMenuItem>
                                                <DropdownMenuItem>
                                                    <Share2 className="w-3.5 h-3.5 mr-2" /> Share
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive" onClick={() => deleteImages([image.id])}>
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

            {/* Lightbox */}
            <Dialog open={!!lightboxImage} onOpenChange={() => setLightboxImage(null)}>
                <DialogContent className="max-w-4xl p-0 overflow-hidden">
                    {lightboxImage && (
                        <>
                            <div className="relative bg-black/90 flex items-center justify-center min-h-[60vh]">
                                <img
                                    src={lightboxImage.url}
                                    alt={lightboxImage.name}
                                    className="max-w-full max-h-[70vh] object-contain"
                                />
                            </div>
                            <div className="p-4 bg-background">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold">{lightboxImage.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {lightboxImage.width} × {lightboxImage.height} • {formatSize(lightboxImage.size)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" onClick={() => toggleFavorite(lightboxImage.id)}>
                                            <Star className={cn("w-4 h-4 mr-2", lightboxImage.favorite && "fill-current text-yellow-500")} />
                                            {lightboxImage.favorite ? "Favorited" : "Favorite"}
                                        </Button>
                                        <Button size="sm" onClick={() => downloadImage(lightboxImage)}>
                                            <Download className="w-4 h-4 mr-2" /> Download
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
