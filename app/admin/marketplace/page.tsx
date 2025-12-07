"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { MarketplaceModelViewer } from "@/components/admin/marketplace-model-viewer"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Star, Check } from "lucide-react"
import { toast } from "sonner"

const assets = [
    { id: 7, title: "Modern Sofa", price: "25 EUR", rating: 4.8, sales: 42, modelUrl: "/models/sofa.glb" },
    { id: 8, title: "Classic Backpack", price: "25 EUR", rating: 4.6, sales: 89, modelUrl: "/models/backpack.glb" },
    { id: 9, title: "Porsche Chair", price: "25 EUR", rating: 4.9, sales: 25, modelUrl: "/models/porsche-chair.glb" },
    { id: 10, title: "Baseball Cap", price: "25 EUR", rating: 4.5, sales: 150, modelUrl: "/models/baseball-cap.glb" },
    { id: 11, title: "Ceramic Mug", price: "25 EUR", rating: 4.4, sales: 300, modelUrl: "/models/plain-mug.glb" },
    { id: 12, title: "Cuban Chain", price: "25 EUR", rating: 4.9, sales: 15, modelUrl: "/models/cuban-chain.glb" },
    { id: 13, title: "Air Conditioner", price: "25 EUR", rating: 4.2, sales: 10, modelUrl: "/models/air-conditioner.glb" },
    { id: 14, title: "Fashion Skirt", price: "25 EUR", rating: 4.7, sales: 55, modelUrl: "/models/skirt.glb" },
]

export default function MarketplacePage() {
    const [purchasing, setPurchasing] = useState<number | null>(null)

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
                    <h1 className="text-3xl font-bold tracking-tight">3D Models Marketplace</h1>
                    <p className="text-muted-foreground mt-1">Browse and purchase high-quality 3D assets for your projects.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <ShoppingBag className="w-4 h-4" />
                        My Purchases
                    </Button>
                </div>
            </div>

            {/* Asset Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {assets.map((asset) => (
                    <Card
                        key={asset.id}
                        className="overflow-hidden border-border/50 shadow-sm hover:shadow-lg transition-all group hover:-translate-y-1"
                    >
                        <div className="relative h-56 overflow-hidden bg-gradient-to-br from-muted/30 to-muted/60">
                            <MarketplaceModelViewer modelUrl={asset.modelUrl} />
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
                                <span className="font-bold text-lg text-primary">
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
                                {purchasing === asset.id ? "Processing..." : "Buy Now"}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
