"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BabylonViewerRef } from "@/components/viewer/babylon-viewer";
import modelsData from "@/lib/models-data.json";
import { cn } from "@/lib/utils";
import {
  Archive,
  Boxes,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Download,
  Film,
  Filter,
  Grid3X3,
  List,
  Loader2,
  MoreVertical,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Search,
  Share2,
  SortAsc,
  SortDesc,
  Sparkles,
  Star,
  StarOff,
  Trash2,
  Video,
} from "lucide-react";

interface StudioVideo {
  id: string;
  name: string;
  url: string;
  thumbnail: string;
  type: "360" | "animation" | "custom" | "recording";
  createdAt: Date;
  duration: number;
  size: number;
  width: number;
  height: number;
  favorite: boolean;
  fps?: number;
}

const MOCK_VIDEOS: StudioVideo[] = [
  {
    id: "1",
    name: "Product Turntable",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnail:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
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
    thumbnail:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    type: "animation",
    createdAt: new Date(Date.now() - 7200000),
    duration: 5,
    size: 1820000,
    width: 1920,
    height: 1080,
    favorite: false,
    fps: 60,
  },
];

const TYPE_CONFIG = {
  "360": { icon: RotateCcw, color: "bg-blue-500/10 text-blue-500", label: "360°" },
  animation: { icon: Film, color: "bg-purple-500/10 text-purple-500", label: "Animation" },
  custom: { icon: Video, color: "bg-green-500/10 text-green-500", label: "Custom" },
  recording: { icon: Video, color: "bg-orange-500/10 text-orange-500", label: "Recording" },
};

const BabylonViewer = dynamic(
  () => import("@/components/viewer/babylon-viewer").then((m) => m.BabylonViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground">
        Loading 3D viewer...
      </div>
    ),
  },
);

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
  const videoRef = useRef<HTMLVideoElement>(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);
  const [customModel, setCustomModel] = useState<{
    url: string;
    name: string;
    extension: string;
  } | null>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const composerViewerRef = useRef<BabylonViewerRef>(null);

  const [videoDuration, setVideoDuration] = useState(8);
  const [videoTurns, setVideoTurns] = useState(1);
  const [videoDirection, setVideoDirection] = useState<"cw" | "ccw">("cw");
  const [videoBg, setVideoBg] = useState("#0b1020");
  const [videoTemplate, setVideoTemplate] = useState<"studio" | "hero" | "dramatic">("studio");
  const [videoLightIntensity, setVideoLightIntensity] = useState(1.2);
  const [isGenerating3DVideo, setIsGenerating3DVideo] = useState(false);

  useEffect(() => {
    return () => {
      if (customModel?.url?.startsWith("blob:")) {
        URL.revokeObjectURL(customModel.url);
      }
    };
  }, [customModel]);

  const availableModels = useMemo(
    () =>
      (modelsData as any[]).map((m) => ({
        name: m.title as string,
        url: m.modelUrl as string,
        extension: "." + ((m.format as string) || "glb").toLowerCase(),
        thumbnail: m.image as string,
      })),
    [],
  );

  const activeModel: {
    url: string;
    name: string;
    extension: string;
    thumbnail?: string;
  } | null = customModel || availableModels[selectedModelIndex] || null;

  const filteredVideos = useMemo(() => {
    let result = [...videos];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((v) => v.name.toLowerCase().includes(query));
    }

    if (filterType) {
      result = result.filter((v) => v.type === filterType);
    }

    if (showFavoritesOnly) {
      result = result.filter((v) => v.favorite);
    }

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
  }, [videos, searchQuery, filterType, showFavoritesOnly, sortBy, sortOrder]);

  const toggleSelection = (id: string) => {
    setSelectedVideos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedVideos.size === filteredVideos.length) setSelectedVideos(new Set());
    else setSelectedVideos(new Set(filteredVideos.map((v) => v.id)));
  };

  const toggleFavorite = (id: string) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, favorite: !v.favorite } : v)));
  };

  const deleteVideos = (ids: string[]) => {
    setVideos((prev) => prev.filter((v) => !ids.includes(v.id)));
    setSelectedVideos((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  };

  const downloadVideo = (video: StudioVideo) => {
    const link = document.createElement("a");
    link.href = video.url;
    link.download = `${video.name}.webm`;
    link.click();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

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

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) videoRef.current.pause();
    else videoRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
  };

  const handleSeek = (value: number[]) => {
    if (!videoRef.current || !playerVideo) return;
    videoRef.current.currentTime = (value[0] / 100) * playerVideo.duration;
  };

  const handleCustomModelUpload = (file: File) => {
    if (customModel?.url?.startsWith("blob:")) {
      URL.revokeObjectURL(customModel.url);
    }
    const extension = "." + (file.name.split(".").pop()?.toLowerCase() || "glb");
    const url = URL.createObjectURL(file);
    setCustomModel({
      url,
      extension,
      name: file.name.replace(/\.[^/.]+$/, "") || "Custom Model",
    });
  };

  const generate3DCommercialVideo = async () => {
    if (!activeModel || !composerViewerRef.current || isGenerating3DVideo) return;

    setIsGenerating3DVideo(true);
    try {
      const viewer = composerViewerRef.current;
      viewer.setBackgroundColor(videoBg);
      viewer.setLightIntensity(videoLightIntensity);
      viewer.setDoubleSided(true);

      if (videoTemplate === "hero") {
        viewer.setPreset("hero");
        viewer.setCameraAngle(Math.PI / 4, Math.PI / 2.5);
      } else if (videoTemplate === "dramatic") {
        viewer.setPreset("hero");
        viewer.setCameraAngle(Math.PI / 8, Math.PI / 2.9);
      } else {
        viewer.setPreset("grid");
        viewer.setCameraAngle(0, Math.PI / 2.4);
      }

      let alpha = 0;
      const beta = videoTemplate === "dramatic" ? Math.PI / 2.9 : Math.PI / 2.45;
      viewer.setCameraAngle(alpha, beta);

      const direction = videoDirection === "cw" ? 1 : -1;
      const frameMs = 1000 / 30;
      const totalFrames = Math.max(2, Math.floor((videoDuration * 1000) / frameMs));
      const alphaStep = ((Math.PI * 2 * videoTurns) / totalFrames) * direction;

      const spinTimer = window.setInterval(() => {
        alpha += alphaStep;
        viewer.setCameraAngle(alpha, beta);
      }, frameMs);

      const generatedUrl = await new Promise<string>((resolve) => {
        viewer.recordVideo(videoDuration, (url) => resolve(url));
      });

      window.clearInterval(spinTimer);

      let blobSize = 0;
      try {
        const blob = await fetch(generatedUrl).then((r) => r.blob());
        blobSize = blob.size;
      } catch {
        blobSize = 0;
      }

      const generatedVideo: StudioVideo = {
        id: crypto.randomUUID(),
        name: `${activeModel.name} Commercial Spin`,
        url: generatedUrl,
        thumbnail:
          activeModel.thumbnail ||
          `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&sig=${Date.now()}`,
        type: "360",
        createdAt: new Date(),
        duration: videoDuration,
        size: blobSize,
        width: 1920,
        height: 1080,
        favorite: false,
        fps: 30,
      };

      setVideos((prev) => [generatedVideo, ...prev]);
      setPlayerVideo(generatedVideo);
      setComposerOpen(false);
    } catch (error) {
      console.error("Failed generating 3D commercial video", error);
    } finally {
      setIsGenerating3DVideo(false);
    }
  };

  return (
    <div className="h-[calc(100vh-3rem)] flex flex-col bg-muted/30 dark:bg-background">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/40 bg-background/80 backdrop-blur-sm">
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

        <div className="flex items-center gap-2">
          <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => setComposerOpen(true)}>
            <Sparkles className="w-3.5 h-3.5" />
            3D Commercial Video
          </Button>

          {selectedVideos.size > 0 && (
            <div className="flex items-center gap-1 mr-2 pr-2 border-r border-border/40">
              <span className="text-xs text-muted-foreground">{selectedVideos.size} selected</span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteVideos(Array.from(selectedVideos))}>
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
              <DropdownMenuItem onClick={() => setSortBy("date")}><Calendar className="w-3.5 h-3.5 mr-2" /> Date</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("name")}><span className="w-3.5 h-3.5 mr-2 text-center font-bold">A</span> Name</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("duration")}><Clock className="w-3.5 h-3.5 mr-2" /> Duration</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("size")}><Archive className="w-3.5 h-3.5 mr-2" /> Size</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>
                {sortOrder === "asc" ? <SortDesc className="w-3.5 h-3.5 mr-2" /> : <SortAsc className="w-3.5 h-3.5 mr-2" />}
                {sortOrder === "asc" ? "Descending" : "Ascending"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center border rounded-md overflow-hidden">
            <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="icon" className="h-8 w-8 rounded-none" onClick={() => setViewMode("grid")}>
              <Grid3X3 className="w-3.5 h-3.5" />
            </Button>
            <Button variant={viewMode === "list" ? "secondary" : "ghost"} size="icon" className="h-8 w-8 rounded-none" onClick={() => setViewMode("list")}>
              <List className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {filteredVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Video className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground">No videos found</h3>
            <p className="text-sm text-muted-foreground/70 max-w-xs mt-1">Try adjusting your filters or generate a new commercial video.</p>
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
                  className={cn(
                    "group relative rounded-lg overflow-hidden border border-border/50 bg-card cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                    selectedVideos.has(video.id) && "ring-2 ring-primary",
                  )}
                >
                  <div className={cn("absolute top-2 left-2 z-10 transition-opacity", selectedVideos.has(video.id) ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                    <Checkbox checked={selectedVideos.has(video.id)} onCheckedChange={() => toggleSelection(video.id)} className="bg-background/80 backdrop-blur-sm" />
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(video.id);
                    }}
                    aria-label={video.favorite ? "Remove favorite" : "Add favorite"}
                    title={video.favorite ? "Remove favorite" : "Add favorite"}
                    className={cn(
                      "absolute top-2 right-2 z-10 p-1 rounded-full transition-all",
                      video.favorite ? "opacity-100 text-yellow-500" : "opacity-0 group-hover:opacity-100 text-white/70 hover:text-yellow-500",
                    )}
                  >
                    <Star className={cn("w-4 h-4", video.favorite && "fill-current")} />
                  </button>

                  <div className="aspect-video bg-muted relative" onClick={() => setPlayerVideo(video)}>
                    <Image src={video.thumbnail} alt={video.name} fill sizes="(max-width: 768px) 50vw, 20vw" className="object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                        <Play className="w-5 h-5 text-black ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                      {formatDuration(video.duration)}
                    </div>
                  </div>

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
                          <DropdownMenuItem onClick={() => setPlayerVideo(video)}><Play className="w-3.5 h-3.5 mr-2" /> Play</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => downloadVideo(video)}><Download className="w-3.5 h-3.5 mr-2" /> Download</DropdownMenuItem>
                          <DropdownMenuItem><Share2 className="w-3.5 h-3.5 mr-2" /> Share</DropdownMenuItem>
                          <DropdownMenuItem><Scissors className="w-3.5 h-3.5 mr-2" /> Trim</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => deleteVideos([video.id])}>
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
            <div className="flex items-center gap-4 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground border-b">
              <div className="w-6"><Checkbox checked={selectedVideos.size === filteredVideos.length && filteredVideos.length > 0} onCheckedChange={selectAll} /></div>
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
                  className={cn("flex items-center gap-4 px-3 py-2 rounded-md hover:bg-muted/50 transition-colors", selectedVideos.has(video.id) && "bg-primary/5")}
                >
                  <div className="w-6"><Checkbox checked={selectedVideos.has(video.id)} onCheckedChange={() => toggleSelection(video.id)} /></div>
                  <div className="w-24 h-14 rounded-md overflow-hidden bg-muted cursor-pointer relative group" onClick={() => setPlayerVideo(video)}>
                    <Image src={video.thumbnail} alt={video.name} fill sizes="160px" className="object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity"><Play className="w-5 h-5 text-white" /></div>
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-sm font-medium truncate">{video.name}</span>
                    {video.favorite && <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />}
                  </div>
                  <div className="w-20">
                    <Badge variant="secondary" className={cn("text-[9px] px-1.5 py-0", config.color)}><Icon className="w-2.5 h-2.5 mr-1" />{config.label}</Badge>
                  </div>
                  <div className="w-16 text-right text-xs text-muted-foreground font-mono">{formatDuration(video.duration)}</div>
                  <div className="w-20 text-right text-xs text-muted-foreground">{formatSize(video.size)}</div>
                  <div className="w-24 text-right text-xs text-muted-foreground">{formatDate(video.createdAt)}</div>
                  <div className="w-8">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7"><MoreVertical className="w-3.5 h-3.5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => toggleFavorite(video.id)}>
                          {video.favorite ? <StarOff className="w-3.5 h-3.5 mr-2" /> : <Star className="w-3.5 h-3.5 mr-2" />}
                          {video.favorite ? "Unfavorite" : "Favorite"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadVideo(video)}><Download className="w-3.5 h-3.5 mr-2" /> Download</DropdownMenuItem>
                        <DropdownMenuItem><Share2 className="w-3.5 h-3.5 mr-2" /> Share</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => deleteVideos([video.id])}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!playerVideo} onOpenChange={() => { setPlayerVideo(null); setIsPlaying(false); }}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          {playerVideo && (
            <>
              <div className="relative bg-black flex items-center justify-center">
                <video ref={videoRef} src={playerVideo.url} className="max-w-full max-h-[70vh]" onTimeUpdate={handleTimeUpdate} onEnded={() => setIsPlaying(false)} />
              </div>
              <div className="p-4 bg-background space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground font-mono w-10">{formatDuration(currentTime)}</span>
                  <Slider value={[(currentTime / playerVideo.duration) * 100]} max={100} step={0.1} onValueChange={handleSeek} className="flex-1" />
                  <span className="text-xs text-muted-foreground font-mono w-10">{formatDuration(playerVideo.duration)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{playerVideo.name}</h3>
                    <p className="text-sm text-muted-foreground">{playerVideo.width} × {playerVideo.height} • {playerVideo.fps}fps • {formatSize(playerVideo.size)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={togglePlayPause}>{isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</Button>
                    <Button variant="outline" size="sm" onClick={() => toggleFavorite(playerVideo.id)}>
                      <Star className={cn("w-4 h-4 mr-2", playerVideo.favorite && "fill-current text-yellow-500")} />
                      {playerVideo.favorite ? "Favorited" : "Favorite"}
                    </Button>
                    <Button size="sm" onClick={() => downloadVideo(playerVideo)}><Download className="w-4 h-4 mr-2" /> Download</Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              3D Commercial Video Composer
            </DialogTitle>
          </DialogHeader>

          <div className="grid lg:grid-cols-[1.25fr_1fr] gap-5">
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-muted/20 overflow-hidden h-[420px]">
                {activeModel ? (
                  <BabylonViewer
                    ref={composerViewerRef}
                    modelUrl={activeModel.url}
                    pluginExtension={activeModel.extension}
                    className="w-full h-full"
                    autoRotate={false}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Select a model to preview</div>
                )}
              </div>

              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground mb-2">Model source</p>
                <div className="grid sm:grid-cols-[1fr_auto] gap-2">
                  <select
                    title="Select model"
                    aria-label="Select model"
                    className="h-9 rounded-md border border-border bg-background px-3 text-sm"
                    value={selectedModelIndex}
                    onChange={(e) => {
                      setSelectedModelIndex(Number(e.target.value));
                      if (customModel?.url?.startsWith("blob:")) {
                        URL.revokeObjectURL(customModel.url);
                      }
                      setCustomModel(null);
                    }}
                  >
                    {availableModels.map((model, idx) => (
                      <option key={`${model.name}-${idx}`} value={idx}>{model.name}</option>
                    ))}
                  </select>

                  <Button variant="outline" onClick={() => modelInputRef.current?.click()} className="gap-2">
                    <Boxes className="w-4 h-4" />
                    Upload model
                  </Button>
                </div>

                <input
                  ref={modelInputRef}
                  type="file"
                  accept=".glb,.gltf,.obj,.stl,.fbx"
                  title="Upload 3D model"
                  aria-label="Upload 3D model"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCustomModelUpload(file);
                  }}
                />

                {customModel && <p className="mt-2 text-xs text-primary">Using uploaded model: {customModel.name}</p>}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-background p-3 space-y-3">
                <p className="text-sm font-medium">Commercial motion</p>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Template</label>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant={videoTemplate === "studio" ? "default" : "outline"} size="sm" onClick={() => setVideoTemplate("studio")}>Studio</Button>
                    <Button variant={videoTemplate === "hero" ? "default" : "outline"} size="sm" onClick={() => setVideoTemplate("hero")}>Hero</Button>
                    <Button variant={videoTemplate === "dramatic" ? "default" : "outline"} size="sm" onClick={() => setVideoTemplate("dramatic")}>Dramatic</Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Duration: {videoDuration}s</label>
                  <Slider value={[videoDuration]} min={3} max={20} step={1} onValueChange={(v) => setVideoDuration(v[0])} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Revolutions: {videoTurns}</label>
                  <Slider value={[videoTurns]} min={1} max={5} step={1} onValueChange={(v) => setVideoTurns(v[0])} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Light intensity: {videoLightIntensity.toFixed(1)}</label>
                  <Slider value={[videoLightIntensity]} min={0.6} max={2.2} step={0.1} onValueChange={(v) => setVideoLightIntensity(v[0])} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Background</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={videoBg}
                      onChange={(e) => setVideoBg(e.target.value)}
                      title="Choose background color"
                      aria-label="Choose background color"
                      className="h-8 w-10 rounded border border-border bg-transparent"
                    />
                    <Input value={videoBg} onChange={(e) => setVideoBg(e.target.value)} className="h-8 text-xs" />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-background p-3 space-y-3">
                <p className="text-sm font-medium">Spin direction</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant={videoDirection === "cw" ? "default" : "outline"} size="sm" onClick={() => setVideoDirection("cw")}>Clockwise</Button>
                  <Button variant={videoDirection === "ccw" ? "default" : "outline"} size="sm" onClick={() => setVideoDirection("ccw")}>Counter</Button>
                </div>

                <Button className="w-full" onClick={generate3DCommercialVideo} disabled={!activeModel || isGenerating3DVideo}>
                  {isGenerating3DVideo ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Rendering commercial video...
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4 mr-2" />
                      Render 3D video
                    </>
                  )}
                </Button>

                <p className="text-[11px] text-muted-foreground">Generates a real recording from the 3D viewer (WebM, 30fps).</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
