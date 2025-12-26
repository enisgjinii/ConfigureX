"use client";

import { Box, Heart, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState, useMemo, useEffect } from "react";

export interface Model {
    id: number;
    title: string;
    price: string;
    modelUrl: string;
    category: string;
    format: string;
    polarId: string;
    image?: string;
}

interface ThumbnailGridProps {
    models: Model[];
    onSelect: (model: Model) => void;
    favorites: string[];
    onToggleFavorite: (title: string) => void;
}

const ITEMS_PER_PAGE = 10;

export function ThumbnailGrid({
    models,
    onSelect,
    favorites,
    onToggleFavorite
}: ThumbnailGridProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    // Filter models
    const filteredModels = useMemo(() => {
        return models.filter(model =>
            model.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            model.category.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [models, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredModels.length / ITEMS_PER_PAGE);
    const paginatedModels = filteredModels.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Reset page on search
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    return (
        <div className="flex flex-col h-full overflow-hidden bg-background">
            {/* Search Header */}
            <div className="p-4 border-b border-border flex gap-4 items-center bg-muted/10 shrink-0">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search models..."
                        className="w-full pl-9 h-10 rounded-xl border border-border bg-background px-3 py-1 text-sm shadow-sm transition-all focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="text-xs text-muted-foreground font-medium whitespace-nowrap min-w-[80px] text-right">
                    {filteredModels.length} models
                </div>
            </div>

            {/* List View */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-border">
                <div className="flex flex-col gap-3">
                    {paginatedModels.map((model) => (
                        <div
                            key={model.id}
                            className="group flex items-center gap-4 p-3 rounded-xl border border-border/40 hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all cursor-pointer bg-card"
                            onClick={() => onSelect(model)}
                        >
                            <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0 border border-border/50">
                                {model.image ? (
                                    <img src={model.image} alt={model.title} className="w-full h-full object-cover" />
                                ) : (
                                    <Box className="w-8 h-8 text-muted-foreground/40" />
                                )}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors truncate pr-4">
                                        {model.title}
                                    </h3>
                                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                        {model.category}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span>{model.price}</span>
                                    <span>•</span>
                                    <span>{model.format}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pl-2 border-l border-border/50">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(model.title); }}
                                    className={cn(
                                        "p-2 rounded-lg transition-all hover:bg-muted",
                                        favorites.includes(model.title) ? "text-red-500" : "text-muted-foreground hover:text-foreground"
                                    )}
                                    title="Toggle Favorite"
                                >
                                    <Heart className={cn("w-5 h-5", favorites.includes(model.title) && "fill-current")} />
                                </button>
                                <Button
                                    size="sm"
                                    className="hidden sm:flex opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0"
                                >
                                    Load
                                </Button>
                            </div>
                        </div>
                    ))}

                    {paginatedModels.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-2">
                            <Search className="w-8 h-8 opacity-20" />
                            <p>No models found matching "{searchQuery}"</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-border flex items-center justify-between bg-muted/10 shrink-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="w-24 gap-2"
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </Button>

                    <span className="text-sm font-medium text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </span>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="w-24 gap-2"
                    >
                        Next <ChevronRight className="w-4 h-4" />
                    </Button>
                </div>
            )}
        </div>
    );
}
