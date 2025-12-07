"use client"

import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Download, Image as ImageIcon, Video, Film, Sparkles } from "lucide-react"

export default function ExportPage() {
    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Export Studio</h1>
                    <p className="text-muted-foreground mt-1">Generate high-fidelity renders and video assets.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* 4K Image Render */}
                <Card className="relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <CardHeader>
                        <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
                            <ImageIcon className="w-6 h-6" />
                        </div>
                        <CardTitle>4K Still Render</CardTitle>
                        <CardDescription>High-resolution ray-traced snapshot.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-sm space-y-2 text-muted-foreground">
                            <li className="flex items-center gap-2">✓ 4096 x 2160 Resolution</li>
                            <li className="flex items-center gap-2">✓ Transparent Background</li>
                            <li className="flex items-center gap-2">✓ Perfect for Print</li>
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full">Start Render</Button>
                    </CardFooter>
                </Card>

                {/* 360 Turntable */}
                <Card className="relative overflow-hidden group border-primary/50 shadow-lg shadow-primary/5">
                    <div className="absolute top-4 right-4"><Badge>Most Popular</Badge></div>
                    <CardHeader>
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary">
                            <Video className="w-6 h-6" />
                        </div>
                        <CardTitle>360° Turntable</CardTitle>
                        <CardDescription>Rotating video loop for e-commerce.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-sm space-y-2 text-muted-foreground">
                            <li className="flex items-center gap-2">✓ MP4 or WebM Format</li>
                            <li className="flex items-center gap-2">✓ 60 FPS Smooth Motion</li>
                            <li className="flex items-center gap-2">✓ Auto-Rotate Animation</li>
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" variant="default">Generate Video</Button>
                    </CardFooter>
                </Card>

                {/* Cinematic Video */}
                <Card className="relative overflow-hidden group opacity-75 hover:opacity-100 transition-opacity">
                    <CardHeader>
                        <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400">
                            <Film className="w-6 h-6" />
                        </div>
                        <CardTitle>Cinematic Trailer</CardTitle>
                        <CardDescription>AI-generated camera movements.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-sm space-y-2 text-muted-foreground">
                            <li className="flex items-center gap-2">✓ Dynamic Camera Angles</li>
                            <li className="flex items-center gap-2">✓ Music Sync</li>
                            <li className="flex items-center gap-2">✓ <Sparkles className="w-3 h-3" /> AI Enhancement</li>
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" variant="secondary" disabled>Coming Soon</Button>
                    </CardFooter>
                </Card>
            </div>

            <div className="bg-muted/50 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-4 border border-dashed border-muted-foreground/20">
                <div className="p-3 bg-secondary rounded-full">
                    <Download className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                    <h3 className="font-semibold text-lg">Looking for basic exports?</h3>
                    <p className="text-sm text-muted-foreground max-w-sm">You can always take quick snapshots directly from the 3D viewer toolbar.</p>
                </div>
            </div>
        </div>
    )
}
