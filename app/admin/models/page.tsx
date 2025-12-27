"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Box, Upload, MoreVertical, Trash, FileBox } from "lucide-react";

// Mock data (replace with real Firestore/Blob storage later)
const MOCK_MODELS = [
    { id: "1", name: "Modern Chair", type: "glb", size: "2.4 MB", uploadedAt: "2024-02-15", status: "public" },
    { id: "2", name: "Office Desk", type: "gltf", size: "5.1 MB", uploadedAt: "2024-02-14", status: "public" },
    { id: "3", name: "Leather Sofa", type: "obj", size: "12.8 MB", uploadedAt: "2024-02-10", status: "private" },
];

export default function ModelsPage() {
    const [models, setModels] = useState(MOCK_MODELS);
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = () => {
        setIsUploading(true);
        // Simulate upload
        setTimeout(() => {
            setIsUploading(false);
            alert("This is a UI placeholder. You'll need to connect this to your actual blob storage bucket.");
        }, 1500);
    };

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">3D Models</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your 3D asset library
                    </p>
                </div>
                <Button onClick={handleUpload} disabled={isUploading}>
                    {isUploading ? "Uploading..." : (
                        <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload New Model
                        </>
                    )}
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Library Assets</CardTitle>
                    <CardDescription>
                        Supported formats: .glb, .gltf, .obj, .stl
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Format</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Uploaded</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {models.map((model) => (
                                <TableRow key={model.id}>
                                    <TableCell className="font-medium flex items-center gap-3">
                                        <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                                            <Box className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                        {model.name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="uppercase text-[10px]">
                                            {model.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{model.size}</TableCell>
                                    <TableCell>
                                        <Badge variant={model.status === 'public' ? 'default' : 'secondary'} className="capitalize">
                                            {model.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {model.uploadedAt}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon">
                                            <MoreVertical className="w-4 h-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-lg border border-dashed flex flex-col items-center justify-center text-center h-48 bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer">
                    <FileBox className="h-10 w-10 text-muted-foreground mb-3" />
                    <h3 className="font-semibold">Drag & Drop Models</h3>
                    <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                        Drop .glb or .gltf files here to quick upload to your library
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Storage Usage</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Used Space</span>
                                <span className="font-medium">20.3 MB</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full w-[15%] bg-primary rounded-full" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Limit depends on your hosting provider configuration.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
