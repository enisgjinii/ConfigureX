"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { MarketplaceModelViewer } from "@/components/admin/marketplace-model-viewer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Star, Download, Search, Check } from "lucide-react"
import { toast } from "sonner"

const assets = [
    // Existing Assets
    { id: 1, title: "Premium Leather Pack", price: "$12", rating: 4.9, sales: 120, image: "https://images.unsplash.com/photo-1550254478-ead40cc54513?q=80&w=600&auto=format&fit=crop", category: "Materials" },
    { id: 2, title: "Carbon Fiber Set", price: "$15", rating: 5.0, sales: 85, image: "https://images.unsplash.com/photo-1618423450325-132d7515a452?q=80&w=600&auto=format&fit=crop", category: "Materials" },
    { id: 3, title: "Studio Lighting Rig", price: "$25", rating: 4.8, sales: 200, image: "https://images.unsplash.com/photo-1550920400-34d28470a133?q=80&w=600&auto=format&fit=crop", category: "Environments" },
    { id: 4, title: "4K HDRi Collection", price: "$40", rating: 4.7, sales: 50, image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop", category: "Environments" },
    { id: 5, title: "Wood Textures Vol 1", price: "Free", rating: 4.5, sales: 500, image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop", category: "Materials" },
    { id: 6, title: "Realistic Cloth Shader", price: "$10", rating: 4.9, sales: 150, image: "https://images.unsplash.com/photo-1520052203542-d309559db695?q=80&w=600&auto=format&fit=crop", category: "Shaders" },

    // New 3D Models
    { id: 7, title: "Modern Sofa", price: "$35", rating: 4.8, sales: 42, image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/Sofa-MODEL.glb" },
    { id: 8, title: "Classic Backpack", price: "$20", rating: 4.6, sales: 89, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/Backpack.glb" },
    { id: 9, title: "Porsche Chair", price: "$45", rating: 4.9, sales: 25, image: "https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/CHAIR-of-porche-MODEL.glb" },
    { id: 10, title: "Baseball Cap", price: "$15", rating: 4.5, sales: 150, image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/cap.glb" },
    { id: 11, title: "Ceramic Mug", price: "Free", rating: 4.4, sales: 300, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/Plain Mug.glb" },
    { id: 12, title: "Cuban Chain", price: "$50", rating: 4.9, sales: 15, image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/CubanChain-MODEL.glb" },
    { id: 13, title: "Air Conditioner", price: "$25", rating: 4.2, sales: 10, image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/AirCondictioner-MODEL.glb" },
    { id: 14, title: "Fashion Skirt", price: "$30", rating: 4.7, sales: 55, image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=600&auto=format&fit=crop", category: "Models", modelUrl: "/models/Asymmetrical Sleeve Flounce Skirt.glb" },
]

export default function MarketplacePage() {
    const [selectedCategory, setSelectedCategory] = useState("All")
    const [purchasing, setPurchasing] = useState<number | null>(null)

    const filteredAssets = selectedCategory === "All"
        ? assets
        : assets.filter(asset => asset.category === selectedCategory)

    const handleBuy = (id: number, title: string) => {
        setPurchasing(id)
        setTimeout(() => {
            toast.success(`Purchase successful!`, {
                description: `${title} has been added to your library.`,
                icon: <Check className="w-4 h-4 text-green-500" />
            })
            setPurchasing(null)
        }, 1500)
    }

    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Asset Marketplace</h1>
                    <p className="text-muted-foreground mt-1">Premium materials, environments, and models to enhance your configurators.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <ShoppingBag className="w-4 h-4" />
                        My Purchases
                    </Button>
                </div>
            </div>

            {/* Featured Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-600 to-blue-600 h-64 flex items-center p-8 md:p-12 shadow-2xl">
                <div className="relative z-10 max-w-lg">
                    <Badge variant="secondary" className="mb-2 bg-white/20 text-white border-none backdrop-blur-sm">New Arrival</Badge>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Ultimate Automotive Pack</h2>
                    <p className="text-white/80 mb-6 text-lg">Includes 50+ car paint shaders, carbon fibers, and studio environments.</p>
                    <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90">View Collection</Button>
                </div>
                {/* Abstract bg pattern */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide">
                {["All", "Materials", "Environments", "Shaders", "Models"].map((category) => (
                    <Button
                        key={category}
                        variant={selectedCategory === category ? "default" : "outline"}
                        className="rounded-full"
                        onClick={() => setSelectedCategory(category)}
                    >
                        {category}
                    </Button>
                ))}
            </div>

            {/* Asset Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAssets.map((asset) => (
                    <Card key={asset.id} className="overflow-hidden border-border/50 shadow-sm hover:shadow-lg transition-all group hover:-translate-y-1">
                        <div className="relative h-48 overflow-hidden bg-muted">
                            {asset.modelUrl ? (
                                <MarketplaceModelViewer modelUrl={asset.modelUrl} />
                            ) : (
                                <img src={asset.image} alt={asset.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            )}
                            <Badge className="absolute top-3 left-3 bg-black/50 backdrop-blur-md text-white border-0">{asset.category}</Badge>
                        </div>
                        <CardHeader className="p-4 pb-0">
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-lg">{asset.title}</CardTitle>
                                    <div className="flex items-center gap-1 text-yellow-500 text-sm mt-1">
                                        <Star className="w-3 h-3 fill-current" />
                                        <span className="font-medium text-foreground">{asset.rating}</span>
                                        <span className="text-muted-foreground ml-1">({asset.sales})</span>
                                    </div>
                                </div>
                                <span className={`font-bold text-lg ${asset.price === "Free" ? "text-green-500" : "text-primary"}`}>
                                    {asset.price}
                                </span>
                            </div>
                        </CardHeader>
                        <CardFooter className="p-4 pt-4">
                            <Button
                                className="w-full bg-secondary/50 text-secondary-foreground hover:bg-primary hover:text-primary-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                                onClick={() => handleBuy(asset.id, asset.title)}
                                disabled={purchasing === asset.id}
                            >
                                {purchasing === asset.id ? "Processing..." : (asset.price === "Free" ? "Download Now" : "Buy Now")}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {filteredAssets.length === 0 && (
                <div className="text-center py-20">
                    <p className="text-muted-foreground text-lg">No items found in this category.</p>
                </div>
            )}
        </div>
    )
}
