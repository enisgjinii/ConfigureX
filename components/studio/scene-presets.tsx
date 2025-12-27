"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Badge } from "@/components/ui/badge";
import {
    Layout,
    X,
    Save,
    Trash2,
    Download,
    Upload,
    Settings2,
    Grid3X3,
    Axis3D,
    Square,
    Sun,
    Camera,
    Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScenePreset {
    id: string;
    name: string;
    description?: string;
    settings: {
        backgroundColor: string;
        showGrid: boolean;
        showAxes: boolean;
        showGround: boolean;
        lightIntensity: number;
        cameraPosition: { x: number; y: number; z: number };
        autoRotate: boolean;
        environment: string;
    };
    createdAt: Date;
    isDefault?: boolean;
}

interface ScenePresetsProps {
    presets: ScenePreset[];
    currentSettings: ScenePreset["settings"];
    onApplyPreset: (preset: ScenePreset) => void;
    onSavePreset: (name: string, settings: ScenePreset["settings"]) => void;
    onDeletePreset: (id: string) => void;
    onExportPreset: (preset: ScenePreset) => void;
    onImportPreset: (file: File) => void;
    onClose?: () => void;
}

const DEFAULT_PRESETS: ScenePreset[] = [
    {
        id: "studio-light",
        name: "Studio Light",
        description: "Clean white studio setup",
        settings: {
            backgroundColor: "#f3f4f6",
            showGrid: false,
            showAxes: false,
            showGround: true,
            lightIntensity: 1.2,
            cameraPosition: { x: 0, y: 1, z: 3 },
            autoRotate: false,
            environment: "studio",
        },
        createdAt: new Date(),
        isDefault: true,
    },
    {
        id: "dark-mode",
        name: "Dark Mode",
        description: "Dark dramatic lighting",
        settings: {
            backgroundColor: "#0f172a",
            showGrid: false,
            showAxes: false,
            showGround: false,
            lightIntensity: 0.8,
            cameraPosition: { x: 0, y: 1, z: 3 },
            autoRotate: true,
            environment: "none",
        },
        createdAt: new Date(),
        isDefault: true,
    },
    {
        id: "technical",
        name: "Technical View",
        description: "Grid and axes for precision",
        settings: {
            backgroundColor: "#f3f4f6",
            showGrid: true,
            showAxes: true,
            showGround: true,
            lightIntensity: 1.5,
            cameraPosition: { x: 2, y: 2, z: 2 },
            autoRotate: false,
            environment: "none",
        },
        createdAt: new Date(),
        isDefault: true,
    },
    {
        id: "presentation",
        name: "Presentation",
        description: "Clean look with rotation",
        settings: {
            backgroundColor: "#ffffff",
            showGrid: false,
            showAxes: false,
            showGround: false,
            lightIntensity: 1.0,
            cameraPosition: { x: 0, y: 0.5, z: 4 },
            autoRotate: true,
            environment: "studio",
        },
        createdAt: new Date(),
        isDefault: true,
    },
];

export function ScenePresets({
    presets,
    currentSettings,
    onApplyPreset,
    onSavePreset,
    onDeletePreset,
    onExportPreset,
    onImportPreset,
    onClose,
}: ScenePresetsProps) {
    const [newPresetName, setNewPresetName] = useState("");
    const [showSaveForm, setShowSaveForm] = useState(false);

    const allPresets = [...DEFAULT_PRESETS, ...presets];

    const handleSave = () => {
        if (!newPresetName.trim()) return;
        onSavePreset(newPresetName, currentSettings);
        setNewPresetName("");
        setShowSaveForm(false);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onImportPreset(file);
        }
    };

    return (
        <Card className="w-80 shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Layout className="h-4 w-4" />
                        Scene Presets
                    </CardTitle>
                    {onClose && (
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
                            <X className="h-3 w-3" />
                        </Button>
                    )}
                </div>
                <CardDescription className="text-xs">
                    Quick scene environment setups
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Save Current Button */}
                {!showSaveForm ? (
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2"
                        onClick={() => setShowSaveForm(true)}
                    >
                        <Save className="h-4 w-4" />
                        Save Current Scene
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Input
                            placeholder="Preset name..."
                            value={newPresetName}
                            onChange={(e) => setNewPresetName(e.target.value)}
                            className="h-8 text-sm flex-1"
                            autoFocus
                        />
                        <Button size="sm" className="h-8" onClick={handleSave} disabled={!newPresetName.trim()}>
                            Save
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                                setShowSaveForm(false);
                                setNewPresetName("");
                            }}
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    </div>
                )}

                {/* Presets List */}
                <div className="space-y-2 max-h-64 overflow-y-auto">
                    {allPresets.map((preset) => (
                        <div
                            key={preset.id}
                            className="p-2 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer group"
                            onClick={() => onApplyPreset(preset)}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-medium truncate">{preset.name}</p>
                                        {preset.isDefault && (
                                            <Badge variant="secondary" className="text-[9px] h-4">
                                                Default
                                            </Badge>
                                        )}
                                    </div>
                                    {preset.description && (
                                        <p className="text-xs text-muted-foreground truncate">
                                            {preset.description}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-2 mt-1">
                                        {preset.settings.showGrid && (
                                            <Grid3X3 className="h-3 w-3 text-muted-foreground" />
                                        )}
                                        {preset.settings.showAxes && (
                                            <Axis3D className="h-3 w-3 text-muted-foreground" />
                                        )}
                                        {preset.settings.showGround && (
                                            <Square className="h-3 w-3 text-muted-foreground" />
                                        )}
                                        {preset.settings.autoRotate && (
                                            <Camera className="h-3 w-3 text-muted-foreground" />
                                        )}
                                        <div
                                            className="w-3 h-3 rounded-sm border"
                                            style={{ backgroundColor: preset.settings.backgroundColor }}
                                        />
                                    </div>
                                </div>
                                {!preset.isDefault && (
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onExportPreset(preset);
                                            }}
                                        >
                                            <Download className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 hover:bg-destructive/10 hover:text-destructive"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeletePreset(preset.id);
                                            }}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Import */}
                <div className="pt-2 border-t">
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleImport}
                        className="hidden"
                        id="preset-import"
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-full gap-2 text-xs"
                        onClick={() => document.getElementById("preset-import")?.click()}
                    >
                        <Upload className="h-3 w-3" />
                        Import Preset
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
