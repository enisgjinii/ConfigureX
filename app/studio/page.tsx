"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import {
    Upload,
    Box,
    ImageIcon,
    Video,
    ShoppingBag,
    BarChart3,
    Sparkles,
    X,
    FileBox,
    Camera,
    Play,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";

export default function StudioPage() {
    const [uploadedModel, setUploadedModel] = useState<{
        url: string;
        name: string;
        extension: string;
    } | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            setIsUploading(true);
            // Get extension from filename
            const extension = "." + file.name.split(".").pop()?.toLowerCase();
            // Create object URL for the model
            const url = URL.createObjectURL(file);
            setTimeout(() => {
                setUploadedModel({ url, name: file.name, extension });
                setIsUploading(false);
            }, 500);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "model/gltf-binary": [".glb"],
            "model/gltf+json": [".gltf"],
            "model/obj": [".obj"],
            "model/stl": [".stl"],
            "model/fbx": [".fbx"],
        },
        multiple: false,
    });

    const clearModel = () => {
        if (uploadedModel) {
            URL.revokeObjectURL(uploadedModel.url);
            setUploadedModel(null);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-background">
            {/* Hero Section */}
            <section className="relative py-16 px-4 border-b border-border/40 bg-gradient-to-b from-primary/5 to-transparent">
                <div className="container mx-auto text-center">
                    <Badge variant="outline" className="mb-4 gap-2">
                        <Sparkles className="w-3 h-3" />
                        Creative Studio
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
                        Create Stunning Product Visuals
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Upload your 3D models, generate dynamic marketing images, and create
                        engaging product videos — all in one place.
                    </p>
                </div>
            </section>

            <div className="container mx-auto px-4 py-12 space-y-12">
                {/* 3D Model Upload Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-xl bg-primary/10">
                            <Box className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">3D Model Upload</h2>
                            <p className="text-muted-foreground text-sm">
                                Upload and visualize your 3D models in real-time
                            </p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Upload Zone */}
                        <Card className="border-dashed border-2 hover:border-primary/50 transition-colors">
                            <CardContent className="p-6">
                                {!uploadedModel ? (
                                    <div
                                        {...getRootProps()}
                                        className={cn(
                                            "flex flex-col items-center justify-center py-16 cursor-pointer rounded-xl transition-colors",
                                            isDragActive && "bg-primary/5"
                                        )}
                                    >
                                        <input {...getInputProps()} />
                                        <div className="p-4 rounded-full bg-primary/10 mb-4">
                                            <Upload
                                                className={cn(
                                                    "w-8 h-8 text-primary",
                                                    isUploading && "animate-bounce"
                                                )}
                                            />
                                        </div>
                                        <p className="font-medium mb-2">
                                            {isDragActive
                                                ? "Drop your model here..."
                                                : "Drag & drop your 3D model"}
                                        </p>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Supports GLB, GLTF, OBJ, STL, FBX
                                        </p>
                                        <Button variant="outline" size="sm">
                                            Browse Files
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <FileBox className="w-5 h-5 text-primary" />
                                                <span className="font-medium">{uploadedModel.name}</span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={clearModel}
                                                className="h-8 w-8"
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div className="aspect-square rounded-xl overflow-hidden bg-muted">
                                            <BabylonViewer
                                                modelUrl={uploadedModel.url}
                                                pluginExtension={uploadedModel.extension}
                                                className="w-full h-full"
                                                autoRotate
                                            />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Camera className="w-5 h-5 text-primary" />
                                        Quick Actions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button
                                        className="w-full justify-start gap-3"
                                        variant="outline"
                                        disabled={!uploadedModel}
                                    >
                                        <ImageIcon className="w-4 h-4" />
                                        Generate Marketing Images
                                    </Button>
                                    <Button
                                        className="w-full justify-start gap-3"
                                        variant="outline"
                                        disabled={!uploadedModel}
                                    >
                                        <Video className="w-4 h-4" />
                                        Create 360° Video
                                    </Button>
                                    <Button
                                        className="w-full justify-start gap-3"
                                        variant="outline"
                                        disabled={!uploadedModel}
                                    >
                                        <Play className="w-4 h-4" />
                                        Preview Animation
                                    </Button>
                                </CardContent>
                            </Card>

                            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                                <CardContent className="p-6">
                                    <p className="text-sm text-muted-foreground mb-3">
                                        <strong className="text-foreground">Pro Tip:</strong> Upload
                                        a GLB file with textures for the best visual quality. We
                                        support models up to 100MB.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* Image Generation Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-xl bg-blue-500/10">
                            <ImageIcon className="w-6 h-6 text-blue-500" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Dynamic Product Images</h2>
                            <p className="text-muted-foreground text-sm">
                                Generate high-quality marketing images automatically
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                        {["Hero Shot", "Product Grid", "Lifestyle Context"].map(
                            (preset, i) => (
                                <Card
                                    key={preset}
                                    className="group hover:border-primary/50 transition-all cursor-pointer hover:-translate-y-1"
                                >
                                    <CardContent className="p-6">
                                        <div className="aspect-video rounded-lg bg-gradient-to-br from-muted to-muted/50 mb-4 flex items-center justify-center">
                                            <ImageIcon className="w-8 h-8 text-muted-foreground/30 group-hover:text-primary/50 transition-colors" />
                                        </div>
                                        <h3 className="font-semibold mb-1">{preset}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {i === 0 && "Single product with dramatic lighting"}
                                            {i === 1 && "Multiple angles in a grid layout"}
                                            {i === 2 && "Product placed in realistic scenes"}
                                        </p>
                                    </CardContent>
                                </Card>
                            )
                        )}
                    </div>
                </section>

                {/* Video Generation Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-xl bg-purple-500/10">
                            <Video className="w-6 h-6 text-purple-500" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Video Generation</h2>
                            <p className="text-muted-foreground text-sm">
                                Create engaging product videos for marketing campaigns
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        {[
                            {
                                title: "360° Turntable",
                                desc: "Smooth rotating view of your product",
                            },
                            {
                                title: "Exploded View",
                                desc: "Animated breakdown of components",
                            },
                        ].map((video) => (
                            <Card
                                key={video.title}
                                className="group hover:border-primary/50 transition-all cursor-pointer hover:-translate-y-1"
                            >
                                <CardContent className="p-6 flex items-center gap-4">
                                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 flex items-center justify-center shrink-0">
                                        <Play className="w-8 h-8 text-purple-500/50 group-hover:text-purple-500 transition-colors" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1">{video.title}</h3>
                                        <p className="text-sm text-muted-foreground">{video.desc}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Coming Soon Section */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-xl bg-amber-500/10">
                            <Sparkles className="w-6 h-6 text-amber-500" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Coming Soon</h2>
                            <p className="text-muted-foreground text-sm">
                                Exciting integrations and features on the roadmap
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                        {/* Shopify Integration */}
                        <Card className="relative overflow-hidden border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                            <div className="absolute top-4 right-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-amber-500/10 text-amber-600 border-amber-500/20"
                                >
                                    Coming Soon
                                </Badge>
                            </div>
                            <CardHeader className="pt-12">
                                <div className="w-12 h-12 rounded-xl bg-[#96bf48]/10 flex items-center justify-center mb-4">
                                    <ShoppingBag className="w-6 h-6 text-[#96bf48]" />
                                </div>
                                <CardTitle>Shopify Integration</CardTitle>
                                <CardDescription>
                                    Connect your Shopify store to sync products automatically.
                                    Generate and publish product images directly to your store.
                                </CardDescription>
                            </CardHeader>
                        </Card>

                        {/* WooCommerce Integration */}
                        <Card className="relative overflow-hidden border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                            <div className="absolute top-4 right-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-amber-500/10 text-amber-600 border-amber-500/20"
                                >
                                    Coming Soon
                                </Badge>
                            </div>
                            <CardHeader className="pt-12">
                                <div className="w-12 h-12 rounded-xl bg-[#7f54b3]/10 flex items-center justify-center mb-4">
                                    <ShoppingBag className="w-6 h-6 text-[#7f54b3]" />
                                </div>
                                <CardTitle>WooCommerce Integration</CardTitle>
                                <CardDescription>
                                    Integrate with WooCommerce for seamless product updates and
                                    automatic visual generation for your WordPress store.
                                </CardDescription>
                            </CardHeader>
                        </Card>

                        {/* Configuration Analytics */}
                        <Card className="relative overflow-hidden border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                            <div className="absolute top-4 right-4">
                                <Badge
                                    variant="secondary"
                                    className="bg-amber-500/10 text-amber-600 border-amber-500/20"
                                >
                                    Coming Soon
                                </Badge>
                            </div>
                            <CardHeader className="pt-12">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                                    <BarChart3 className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle>Configuration Analytics</CardTitle>
                                <CardDescription>
                                    Track popular configurations to gain data insights. Understand
                                    what your customers prefer and optimize your offerings.
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                </section>
            </div>
        </div>
    );
}
