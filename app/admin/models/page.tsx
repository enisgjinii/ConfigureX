"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Box, Upload, MoreVertical, Trash, FileBox, Download, Eye, Edit, Search } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Model3D {
    id: string;
    name: string;
    type: string;
    size: string;
    sizeBytes: number;
    uploadedAt: any;
    status: "public" | "private";
    category?: string;
    description?: string;
}

export default function ModelsPage() {
    const [models, setModels] = useState<Model3D[]>([]);
    const [filteredModels, setFilteredModels] = useState<Model3D[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchModels();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const filtered = models.filter(m => 
                m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                m.type.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredModels(filtered);
        } else {
            setFilteredModels(models);
        }
    }, [models, searchQuery]);

    const fetchModels = async () => {
        try {
            const modelsSnapshot = await getDocs(collection(db, "models"));
            const modelsData: Model3D[] = [];
            modelsSnapshot.forEach((doc) => {
                modelsData.push({ id: doc.id, ...doc.data() } as Model3D);
            });
            setModels(modelsData);
            setFilteredModels(modelsData);
        } catch (error) {
            console.error("Error fetching models:", error);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            const validTypes = ['.glb', '.gltf', '.obj', '.stl', '.fbx'];
            const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
            
            if (!validTypes.includes(fileExt)) {
                toast.error(`Invalid file type. Supported: ${validTypes.join(', ')}`);
                return;
            }

            setSelectedFile(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error("Please select a file");
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);

        try {
            // Simulate upload progress
            const progressInterval = setInterval(() => {
                setUploadProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(progressInterval);
                        return 90;
                    }
                    return prev + 10;
                });
            }, 200);

            // In production, upload to Firebase Storage or your blob storage
            // For now, just create a Firestore entry
            const fileType = selectedFile.name.split('.').pop() || 'unknown';
            const fileSizeBytes = selectedFile.size;
            const fileSizeMB = (fileSizeBytes / (1024 * 1024)).toFixed(2);

            await addDoc(collection(db, "models"), {
                name: selectedFile.name.replace(/\.[^/.]+$/, ""),
                type: fileType,
                size: `${fileSizeMB} MB`,
                sizeBytes: fileSizeBytes,
                uploadedAt: new Date(),
                status: "public",
                category: "general",
                description: ""
            });

            clearInterval(progressInterval);
            setUploadProgress(100);

            toast.success("Model uploaded successfully!");
            setUploadDialogOpen(false);
            setSelectedFile(null);
            setUploadProgress(0);
            fetchModels();
        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Failed to upload model");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (modelId: string) => {
        if (!confirm("Are you sure you want to delete this model?")) return;

        try {
            await deleteDoc(doc(db, "models", modelId));
            toast.success("Model deleted");
            fetchModels();
        } catch (error) {
            console.error("Delete error:", error);
            toast.error("Failed to delete model");
        }
    };

    const handleStatusToggle = async (modelId: string, currentStatus: string) => {
        const newStatus = currentStatus === "public" ? "private" : "public";
        
        try {
            await updateDoc(doc(db, "models", modelId), {
                status: newStatus
            });
            toast.success(`Model set to ${newStatus}`);
            fetchModels();
        } catch (error) {
            console.error("Status update error:", error);
            toast.error("Failed to update status");
        }
    };

    const totalSize = models.reduce((acc, m) => acc + (m.sizeBytes || 0), 0);
    const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
    const storageLimit = 1024; // 1GB limit for example
    const storagePercentage = (parseFloat(totalSizeMB) / storageLimit) * 100;

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">3D Models</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your 3D asset library
                    </p>
                </div>
                
                <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Model
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Upload 3D Model</DialogTitle>
                            <DialogDescription>
                                Supported formats: .glb, .gltf, .obj, .stl, .fbx
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="file">Select File</Label>
                                <Input
                                    id="file"
                                    type="file"
                                    ref={fileInputRef}
                                    accept=".glb,.gltf,.obj,.stl,.fbx"
                                    onChange={handleFileSelect}
                                    disabled={isUploading}
                                />
                                {selectedFile && (
                                    <p className="text-sm text-muted-foreground">
                                        Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                                    </p>
                                )}
                            </div>
                            
                            {isUploading && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span>Uploading...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <Progress value={uploadProgress} />
                                </div>
                            )}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setUploadDialogOpen(false)} disabled={isUploading}>
                                Cancel
                            </Button>
                            <Button onClick={handleUpload} disabled={!selectedFile || isUploading}>
                                {isUploading ? "Uploading..." : "Upload"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Search and Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search models..."
                            className="pl-9"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
                <Card className="p-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-muted-foreground">Storage</span>
                        <span className="text-sm font-medium">{totalSizeMB} MB / {storageLimit} MB</span>
                    </div>
                    <Progress value={storagePercentage} className={cn(
                        storagePercentage > 80 && "bg-red-100 [&>div]:bg-red-500"
                    )} />
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Library Assets</CardTitle>
                    <CardDescription>
                        {filteredModels.length} models • {totalSizeMB} MB total
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {filteredModels.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Box className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>No models found</p>
                        </div>
                    ) : (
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
                                {filteredModels.map((model) => (
                                    <TableRow key={model.id}>
                                        <TableCell className="font-medium flex items-center gap-3">
                                            <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                                                <Box className="h-5 w-5 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <p>{model.name}</p>
                                                {model.description && (
                                                    <p className="text-xs text-muted-foreground">{model.description}</p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="uppercase text-[10px]">
                                                {model.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{model.size}</TableCell>
                                        <TableCell>
                                            <Badge 
                                                variant={model.status === 'public' ? 'default' : 'secondary'} 
                                                className="capitalize cursor-pointer"
                                                onClick={() => handleStatusToggle(model.id, model.status)}
                                            >
                                                {model.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {model.uploadedAt?.toDate?.().toLocaleDateString() || "Unknown"}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem>
                                                        <Eye className="w-4 h-4 mr-2" />
                                                        Preview
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem>
                                                        <Download className="w-4 h-4 mr-2" />
                                                        Download
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusToggle(model.id, model.status)}>
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Toggle Status
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem 
                                                        onClick={() => handleDelete(model.id)}
                                                        className="text-red-600"
                                                    >
                                                        <Trash className="w-4 h-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div 
                    className="p-6 rounded-lg border border-dashed flex flex-col items-center justify-center text-center h-48 bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <FileBox className="h-10 w-10 text-muted-foreground mb-3" />
                    <h3 className="font-semibold">Drag & Drop Models</h3>
                    <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                        Drop .glb, .gltf or other 3D files here to quick upload
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Model Statistics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Total Models</span>
                            <span className="font-semibold">{models.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Public</span>
                            <span className="font-semibold">{models.filter(m => m.status === 'public').length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Private</span>
                            <span className="font-semibold">{models.filter(m => m.status === 'private').length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Avg. Size</span>
                            <span className="font-semibold">
                                {models.length > 0 ? (parseFloat(totalSizeMB) / models.length).toFixed(2) : 0} MB
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
                                    
    