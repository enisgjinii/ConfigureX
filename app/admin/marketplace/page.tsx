"use client"

import { useState, useEffect } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { MarketplaceModelViewer } from "@/components/admin/marketplace-model-viewer"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
    ShoppingBag, Star, Check, Loader2, LayoutGrid, List, Table as TableIcon,
    Image as ImageIcon, Grid3X3, ChevronLeft, ChevronRight, Eye, X
} from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"

interface Asset {
    id: number
    title: string
    price: string
    modelUrl: string
    category: string
    format?: string
}

type ViewMode = "grid" | "compact" | "list" | "table" | "gallery"

export default function MarketplacePage() {
    const [purchasing, setPurchasing] = useState<number | null>(null)
    const [assets, setAssets] = useState<Asset[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [viewMode, setViewMode] = useState<ViewMode>("grid")
    const [currentPage, setCurrentPage] = useState(1)
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
    const itemsPerPage = viewMode === "compact" ? 24 : 12

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                const response = await fetch('/api/models')
                const data = await response.json()
                if (data.assets) {
                    setAssets(data.assets)
                }
            } catch (error) {
                console.error("Failed to load models:", error)
                toast.error("Failed to load marketplace models")
            } finally {
                setIsLoading(false)
            }
        }

        fetchAssets()
    }, [])

    const handleBuy = (id: number, title: string) => {
        setPurchasing(id)
        setTimeout(() => {
            setPurchasing(null)
            toast.success(`Purchased ${title}`, {
                description: "Added to your library"
            })
        }, 1500)
    }

    // Pagination Logic
    const totalPages = Math.ceil(assets.length / itemsPerPage)
    const currentAssets = assets.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const Pagination = () => (
        <div className="flex items-center justify-center space-x-2 mt-8 py-4">
            <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground mx-2">
                Page {currentPage} of {totalPages}
            </span>
            <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
            >
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    )

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div className="w-full">
                    <AdminHeader title="3D Assets Marketplace" description="High-quality 3D models for your configurators." />
                </div>

                {/* View Switcher */}
                <div className="flex bg-muted p-1 rounded-lg border border-border mb-6 shrink-0">
                    <Button
                        variant={viewMode === "grid" ? "default" : "ghost"} size="sm"
                        onClick={() => setViewMode("grid")} className="px-3"
                    >
                        <LayoutGrid className="h-4 w-4 mr-2" /> Grid
                    </Button>
                    <Button
                        variant={viewMode === "compact" ? "default" : "ghost"} size="sm"
                        onClick={() => setViewMode("compact")} className="px-3"
                    >
                        <Grid3X3 className="h-4 w-4 mr-2" /> Compact
                    </Button>
                    <Button
                        variant={viewMode === "list" ? "default" : "ghost"} size="sm"
                        onClick={() => setViewMode("list")} className="px-3"
                    >
                        <List className="h-4 w-4 mr-2" /> List
                    </Button>
                    <Button
                        variant={viewMode === "table" ? "default" : "ghost"} size="sm"
                        onClick={() => setViewMode("table")} className="px-3"
                    >
                        <TableIcon className="h-4 w-4 mr-2" /> Table
                    </Button>
                    <Button
                        variant={viewMode === "gallery" ? "default" : "ghost"} size="sm"
                        onClick={() => setViewMode("gallery")} className="px-3"
                    >
                        <ImageIcon className="h-4 w-4 mr-2" /> Gallery
                    </Button>
                </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide py-2">
                {["All", "Furniture", "Fashion", "Accessories", "Electronics", "Vehicles", "Sports", "Food & Drink", "Architecture", "Misc"].map((category) => (
                    <Button key={category} variant="outline" className="rounded-full whitespace-nowrap">
                        {category}
                    </Button>
                ))}
            </div>

            {/* VIEWS */}

            {/* 1. STANDARD GRID */}
            {viewMode === "grid" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {currentAssets.map((asset) => (
                        <Card key={asset.id} className="overflow-hidden group hover:shadow-xl transition-all duration-300 border-muted bg-card">
                            <div
                                className="relative h-56 bg-gradient-to-br from-muted/30 to-muted/60 cursor-pointer"
                                onClick={() => setSelectedAsset(asset)}
                            >
                                <MarketplaceModelViewer modelUrl={asset.modelUrl} />
                                <div className="absolute inset-0 bg-transparent z-10" /> {/* Overlay to capture click, preventing viewer interaction in grid */}
                                <div className="absolute top-2 right-2 flex gap-2 z-20">
                                    {asset.format && <Badge variant="secondary" className="opacity-80">{asset.format}</Badge>}
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                                    <span className="bg-black/60 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm flex items-center gap-1">
                                        <Eye className="w-3 h-3" /> Preview
                                    </span>
                                </div>
                            </div>
                            <CardHeader className="p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-lg">{asset.title}</CardTitle>
                                        <p className="text-xs text-muted-foreground mt-1 capitalize">{asset.category}</p>
                                    </div>
                                    <span className="font-bold text-lg text-primary">{asset.price}</span>
                                </div>
                            </CardHeader>
                            <CardFooter className="p-4 pt-0">
                                <Button
                                    className="w-full gap-2 transition-all hover:scale-105"
                                    onClick={() => handleBuy(asset.id, asset.title)}
                                    disabled={purchasing === asset.id}
                                >
                                    {purchasing === asset.id ? (
                                        <>
                                            <Check className="w-4 h-4" /> Purchasing...
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingBag className="w-4 h-4" /> Buy Now
                                        </>
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            {/* 2. COMPACT GRID */}
            {viewMode === "compact" && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {currentAssets.map((asset) => (
                        <Card key={asset.id} className="overflow-hidden group hover:shadow-md transition-all border-muted bg-card">
                            <div
                                className="relative h-32 bg-muted/30 cursor-pointer"
                                onClick={() => setSelectedAsset(asset)}
                            >
                                <MarketplaceModelViewer modelUrl={asset.modelUrl} />
                                <div className="absolute inset-0 bg-transparent z-10" />
                            </div>
                            <div className="p-3">
                                <h3 className="font-medium text-sm truncate">{asset.title}</h3>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs text-muted-foreground">{asset.price}</span>
                                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleBuy(asset.id, asset.title)}>
                                        <ShoppingBag className="w-3 h-3" />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* 3. LIST VIEW */}
            {viewMode === "list" && (
                <div className="space-y-4">
                    {currentAssets.map((asset) => (
                        <Card key={asset.id} className="overflow-hidden flex flex-col md:flex-row hover:bg-muted/30 transition-colors">
                            <div className="w-full md:w-48 h-48 md:h-auto relative bg-muted/20">
                                <MarketplaceModelViewer modelUrl={asset.modelUrl} />
                            </div>
                            <div className="flex-1 p-6 flex flex-col justify-center">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold">{asset.title}</h3>
                                        <p className="text-muted-foreground text-sm mt-1">{asset.category} • {asset.format || 'GLB'}</p>
                                    </div>
                                    <span className="text-xl font-bold text-primary">{asset.price}</span>
                                </div>
                                <div className="flex items-center gap-4 mt-6">
                                    <Button onClick={() => handleBuy(asset.id, asset.title)} className="gap-2">
                                        <ShoppingBag className="w-4 h-4" /> Buy License
                                    </Button>
                                    <Button variant="outline" onClick={() => setSelectedAsset(asset)}>Preview Details</Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* 4. TABLE VIEW */}
            {viewMode === "table" && (
                <div className="rounded-md border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Asset Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Format</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentAssets.map((asset) => (
                                <TableRow key={asset.id}>
                                    <TableCell className="font-medium">{asset.title}</TableCell>
                                    <TableCell>{asset.category}</TableCell>
                                    <TableCell><Badge variant="outline">{asset.format || 'GLB'}</Badge></TableCell>
                                    <TableCell>{asset.price}</TableCell>
                                    <TableCell className="text-right flex gap-2 justify-end">
                                        <Button size="sm" variant="ghost" onClick={() => setSelectedAsset(asset)}>
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                        <Button size="sm" variant="default" onClick={() => handleBuy(asset.id, asset.title)}>
                                            Buy
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* 5. GALLERY VIEW */}
            {viewMode === "gallery" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {currentAssets.map((asset) => (
                        <Card key={asset.id} className="overflow-hidden border-none shadow-none bg-transparent">
                            <div
                                className="relative h-96 rounded-2xl overflow-hidden bg-gradient-to-t from-black/20 to-transparent border border-white/10 shadow-2xl cursor-pointer group"
                                onClick={() => setSelectedAsset(asset)}
                            >
                                <MarketplaceModelViewer modelUrl={asset.modelUrl} />
                                <div className="absolute inset-0 bg-transparent z-10" /> {/* Overlay */}

                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                                    <span className="bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-full text-lg font-medium flex items-center gap-2 border border-white/30">
                                        <Eye className="w-5 h-5" /> Quick Look
                                    </span>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent pt-20 z-30 pointer-events-none">
                                    <h3 className="text-2xl font-bold text-white mb-2">{asset.title}</h3>
                                    <div className="flex justify-between items-center pointer-events-auto">
                                        <p className="text-white/80">{asset.price}</p>
                                        <Button size="sm" className="bg-white text-black hover:bg-white/90" onClick={(e) => { e.stopPropagation(); handleBuy(asset.id, asset.title); }}>
                                            Add to Cart
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Pagination />

            {/* PREVIEW MODAL */}
            <Dialog open={!!selectedAsset} onOpenChange={(open) => !open && setSelectedAsset(null)}>
                <DialogContent className="max-w-4xl w-[90vw] h-[85vh] p-0 gap-0 overflow-hidden bg-background/95 backdrop-blur-xl border-none shadow-2xl rounded-3xl outline-none">
                    <div className="flex flex-col w-full h-full">

                        {/* TOP: Immersive 3D Viewer Area */}
                        <div className="relative flex-1 bg-muted/5 w-full min-h-0">
                            {selectedAsset && (
                                <MarketplaceModelViewer modelUrl={selectedAsset.modelUrl} />
                            )}

                            {/* Overlay Badge */}
                            <div className="absolute top-6 left-6 z-20">
                                <Badge variant="secondary" className="bg-white/90 backdrop-blur-md text-foreground border border-black/5 shadow-sm px-3 py-1.5 font-medium">
                                    {selectedAsset?.category}
                                </Badge>
                            </div>

                            {/* Center Controls Hint */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 pointer-events-none opacity-60">
                                <div className="bg-white/80 backdrop-blur-md text-xs px-3 py-1.5 rounded-full border border-black/5 flex items-center gap-1.5 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Rotate
                                </div>
                                <div className="bg-white/80 backdrop-blur-md text-xs px-3 py-1.5 rounded-full border border-black/5 flex items-center gap-1.5 shadow-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Zoom
                                </div>
                            </div>
                        </div>

                        {/* BOTTOM: Footer Details Panel */}
                        <div className="w-full bg-card border-t border-border/50 flex flex-col shrink-0 h-auto">

                            {/* Main Info Row */}
                            <div className="p-6 pb-4 flex justify-between items-start">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight">{selectedAsset?.title}</h2>
                                    <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                                        <Badge variant="outline" className="font-normal">{selectedAsset?.format || 'GLB'}</Badge>
                                        <span>24.5 MB</span>
                                        <span>Standard License</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-3xl font-bold text-primary">{selectedAsset?.price}</div>
                                </div>
                            </div>

                            {/* Tags + Button Row */}
                            <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row gap-6 items-center justify-between mt-auto">
                                <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                    <span className="font-medium mr-2">Compatible:</span>
                                    {["Unity", "Unreal", "Blender", "Web"].map(tag => (
                                        <span key={tag} className="bg-muted px-2 py-1 rounded text-xs">{tag}</span>
                                    ))}
                                </div>

                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto px-8 h-12 text-base shadow-lg shadow-primary/20"
                                    onClick={() => selectedAsset && handleBuy(selectedAsset.id, selectedAsset.title)}
                                >
                                    <ShoppingBag className="w-4 h-4 mr-2" />
                                    {purchasing === selectedAsset?.id ? "Processing..." : "Purchase License"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
