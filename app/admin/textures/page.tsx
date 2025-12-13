"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Filter, MoreHorizontal, Image as ImageIcon, Trash2 } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

const initialTextures = [
    { id: 1, name: "Oak Wood", type: "Wood", url: "https://images.unsplash.com/photo-1543442387-5784a0d9225c?auto=format&fit=crop&q=80&w=300&h=300", size: "2.4MB" },
    { id: 2, name: "Brushed Steel", type: "Metal", url: "https://images.unsplash.com/photo-1504198266287-16599a8cbd8f?auto=format&fit=crop&q=80&w=300&h=300", size: "4.1MB" },
    { id: 3, name: "Linen Fabric", type: "Fabric", url: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&q=80&w=300&h=300", size: "1.8MB" },
    { id: 4, name: "Concrete", type: "Stone", url: "https://images.unsplash.com/photo-1518691340140-512e668ed37f?auto=format&fit=crop&q=80&w=300&h=300", size: "3.2MB" },
    { id: 5, name: "Leather", type: "Fabric", url: "https://images.unsplash.com/photo-1550254478-ead40cc54513?auto=format&fit=crop&q=80&w=300&h=300", size: "2.9MB" },
]

export default function TexturesPage() {
    const [textures, setTextures] = useState(initialTextures)
    const [search, setSearch] = useState("")

    const filteredTextures = textures.filter(t => t.name.toLowerCase().includes(search.toLowerCase()))

    const handleDelete = (id: number) => {
        setTextures(textures.filter(t => t.id !== id))
        toast.success("Texture deleted")
    }

    return (
        <div className="space-y-6">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Texture Library</h1>
                    <p className="text-muted-foreground mt-1">Manage materials and textures for your models.</p>
                </div>
                <Button className="gap-2"><Plus className="w-4 h-4" /> Upload Texture</Button>
            </div>

            <div className="flex items-center gap-4 bg-muted/40 p-4 rounded-lg">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search textures..."
                        className="pl-9 bg-background"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Button variant="outline" className="gap-2"><Filter className="w-4 h-4" /> Filter</Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredTextures.map((texture) => (
                    <Card key={texture.id} className="overflow-hidden group hover:shadow-lg transition-all">
                        <div className="relative aspect-square">
                            <img src={texture.url} alt={texture.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full"><ImageIcon className="w-4 h-4" /></Button>
                            </div>
                        </div>
                        <CardContent className="p-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-medium truncate" title={texture.name}>{texture.name}</h3>
                                    <p className="text-xs text-muted-foreground">{texture.type} • {texture.size}</p>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-6 w-6"><MoreHorizontal className="w-3 h-3" /></Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>Edit Details</DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(texture.id)}>
                                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
