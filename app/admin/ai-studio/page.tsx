"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles, Image as ImageIcon, Download, Box, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { MarketplaceModelViewer } from "@/components/admin/marketplace-model-viewer"

export default function AIStudioPage() {
    const [isGenerating, setIsGenerating] = useState(false)
    const [generatedModel, setGeneratedModel] = useState<string | null>(null)

    // Text to 3D State
    const [prompt, setPrompt] = useState("")
    const [style, setStyle] = useState("realistic")

    // Image to 3D State
    const [selectedImage, setSelectedImage] = useState<string | null>(null)
    const [base64Image, setBase64Image] = useState<string | null>(null)

    const handleGenerate = async (type: 'text' | 'image') => {
        setIsGenerating(true)
        setGeneratedModel(null)

        try {
            const response = await fetch('/api/ai/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type,
                    prompt: type === 'text' ? prompt : undefined,
                    style: type === 'text' ? style : undefined,
                    image: type === 'image' ? base64Image : undefined // Send Base64
                })
            })

            const data = await response.json()

            if (data.success && data.modelUrl) {
                setGeneratedModel(data.modelUrl)
                toast.success(data.message || "Model generated successfully!")
            } else {
                toast.error(data.error || "Failed to generate model")
            }
        } catch (error) {
            toast.error("Something went wrong")
            console.error(error)
        } finally {
            setIsGenerating(false)
        }
    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Preview
            const url = URL.createObjectURL(file)
            setSelectedImage(url)

            // Convert to Base64 for API
            const reader = new FileReader()
            reader.onloadend = () => {
                setBase64Image(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    return (
        <div className="space-y-8 h-[calc(100vh-8rem)] flex flex-col">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <span className="bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text">AI Studio</span>
                        <Sparkles className="w-6 h-6 text-purple-500" />
                    </h1>
                    <p className="text-muted-foreground mt-1">Generate 3D assets from text or images using advanced AI.</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 flex-1 min-h-0">
                {/* LEFT PANEL: CONTROLS */}
                <Card className="lg:col-span-1 h-full flex flex-col">
                    <Tabs defaultValue="text" className="h-full flex flex-col">
                        <div className="p-6 pb-0">
                            <TabsList className="w-full">
                                <TabsTrigger value="text" className="flex-1">Text to 3D</TabsTrigger>
                                <TabsTrigger value="image" className="flex-1">Image to 3D</TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="flex-1 p-6">
                            <TabsContent value="text" className="space-y-6 mt-0">
                                <div className="space-y-2">
                                    <Label>Prompt</Label>
                                    <Textarea
                                        placeholder="A futuristic chair with neon lights, cyberpunk style..."
                                        className="h-32 resize-none"
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                    />
                                    <p className="text-xs text-muted-foreground text-right">{prompt.length}/200</p>
                                </div>

                                <div className="space-y-2">
                                    <Label>Art Style</Label>
                                    <Select value={style} onValueChange={setStyle}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select style" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="realistic">Realistic</SelectItem>
                                            <SelectItem value="cartoon">Cartoon / Low Poly</SelectItem>
                                            <SelectItem value="cyberpunk">Cyberpunk</SelectItem>
                                            <SelectItem value="clay">Clay / Minimalist</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    className="w-full h-12 text-lg gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-none"
                                    onClick={() => handleGenerate('text')}
                                    disabled={!prompt || isGenerating}
                                >
                                    {isGenerating ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" /> Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5" /> Generate
                                        </>
                                    )}
                                </Button>
                            </TabsContent>

                            <TabsContent value="image" className="space-y-6 mt-0">
                                <div className="space-y-2">
                                    <Label>Source Image</Label>
                                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 flex flex-col items-center justify-center gap-4 text-center cursor-pointer hover:bg-muted/50 transition-colors relative overflow-hidden group">
                                        <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                        {selectedImage ? (
                                            <img src={selectedImage} alt="Upload" className="max-h-48 object-contain" />
                                        ) : (
                                            <>
                                                <div className="p-4 bg-muted rounded-full">
                                                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <p className="font-medium">Click to Upload</p>
                                                    <p className="text-xs text-muted-foreground">JPG, PNG up to 10MB</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    className="w-full h-12 text-lg gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-none"
                                    onClick={() => handleGenerate('image')}
                                    disabled={!selectedImage || isGenerating}
                                >
                                    {isGenerating ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Box className="w-5 h-5" /> Transform to 3D
                                        </>
                                    )}
                                </Button>
                            </TabsContent>
                        </div>
                    </Tabs>
                </Card>

                {/* RIGHT PANEL: PREVIEW */}
                <Card className="lg:col-span-2 h-full flex flex-col overflow-hidden bg-black/5 relative">
                    <CardContent className="p-0 flex-1 flex items-center justify-center min-h-[400px]">
                        {isGenerating ? (
                            <div className="text-center space-y-4">
                                <div className="relative w-24 h-24 mx-auto">
                                    <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full animate-ping"></div>
                                    <div className="absolute inset-0 border-4 border-purple-500 rounded-full animate-spin border-t-transparent"></div>
                                    <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-purple-500 animate-pulse" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text animate-pulse">AI is Dreaming...</h3>
                                    <p className="text-muted-foreground">This usually takes about 30-60 seconds.</p>
                                </div>
                            </div>
                        ) : generatedModel ? (
                            <div className="w-full h-full relative group">
                                <MarketplaceModelViewer modelUrl={generatedModel} />
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => toast.success("Saved to Library")}>
                                        Save to Assets
                                    </Button>
                                    <Button size="sm" className="gap-2">
                                        <Download className="w-4 h-4" /> Download GLB
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center space-y-4 max-w-md mx-auto p-6">
                                <Box className="w-24 h-24 mx-auto text-muted-foreground/20" />
                                <h3 className="text-xl font-medium text-muted-foreground">No Model Generated</h3>
                                <p className="text-sm text-muted-foreground/80">
                                    Use the controls on the left to generate your first 3D model using our advanced AI pipeline.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
