"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { QrCode, X, Copy, Download, Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ARQRCodeProps {
    modelUrl: string;
    modelName: string;
    onClose?: () => void;
}

export function ARQRCode({ modelUrl, modelName, onClose }: ARQRCodeProps) {
    const [size, setSize] = useState<"128" | "256" | "512">("256");
    const [copied, setCopied] = useState(false);
    const [format, setFormat] = useState<"png" | "svg">("png");

    // Generate AR viewer URL
    const arViewerUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/ar?model=${encodeURIComponent(modelUrl)}`;

    // Generate QR code URL using a public API
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(arViewerUrl)}&format=${format}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(arViewerUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    const handleDownload = async () => {
        try {
            const response = await fetch(qrCodeUrl);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${modelName.replace(/\s+/g, "-").toLowerCase()}-ar-qr.${format}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Failed to download:", err);
        }
    };

    return (
        <Card className="w-80 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <QrCode className="h-4 w-4" />
                        AR QR Code
                    </CardTitle>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                            <X className="h-3 w-3" />
                        </Button>
                    )}
                </div>
                <CardDescription className="text-xs">
                    Scan to view in Augmented Reality
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* QR Code Preview */}
                <div className="flex justify-center">
                    <div className="p-3 bg-white rounded-xl shadow-inner">
                        <Image
                            src={qrCodeUrl}
                            alt="AR QR Code"
                            width={Number(size)}
                            height={Number(size)}
                            className="w-40 h-40"
                            crossOrigin="anonymous"
                        />
                    </div>
                </div>

                {/* Model Name */}
                <div className="text-center">
                    <p className="text-sm font-medium">{modelName}</p>
                    <p className="text-xs text-muted-foreground">Scan with phone camera</p>
                </div>

                {/* Options */}
                <div className="flex gap-2">
                    <div className="flex-1">
                        <label className="text-xs text-muted-foreground mb-1 block">Size</label>
                        <Select value={size} onValueChange={(v) => setSize(v as typeof size)}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="128">128px</SelectItem>
                                <SelectItem value="256">256px</SelectItem>
                                <SelectItem value="512">512px</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex-1">
                        <label className="text-xs text-muted-foreground mb-1 block">Format</label>
                        <Select value={format} onValueChange={(v) => setFormat(v as typeof format)}>
                            <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="png">PNG</SelectItem>
                                <SelectItem value="svg">SVG</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* AR Link */}
                <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">AR Viewer Link</label>
                    <div className="flex gap-2">
                        <Input
                            value={arViewerUrl}
                            readOnly
                            className="h-8 text-xs font-mono"
                        />
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={handleCopyLink}
                        >
                            {copied ? (
                                <Check className="h-3 w-3 text-green-500" />
                            ) : (
                                <Copy className="h-3 w-3" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={handleDownload}>
                        <Download className="h-3 w-3" />
                        Download QR
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-1"
                        onClick={() => window.open(arViewerUrl, "_blank")}
                    >
                        <ExternalLink className="h-3 w-3" />
                        Test Link
                    </Button>
                </div>

                {/* Instructions */}
                <div className="p-2 bg-muted/50 rounded-lg text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">How to use:</p>
                    <ol className="list-decimal list-inside space-y-0.5">
                        <li>Open camera on your phone</li>
                        <li>Point at the QR code</li>
                        <li>Tap the notification to open AR</li>
                        <li>Point phone at a flat surface</li>
                    </ol>
                </div>
            </CardContent>
        </Card>
    );
}
