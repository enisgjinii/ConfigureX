"use client";

import { useState } from "react";
import { useConfiguratorStore } from "@/lib/store";
import { viewerEvents, VIEWER_EVENTS } from "@/lib/viewer-events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PaletteIcon,
  TypeIcon,
  RotateIcon,
  DownloadIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

interface ConfiguratorPanelProps {
  className?: string;
}

const DEMO_COLORS = [
  { id: "emerald", name: "Emerald", hex: "#10b981" },
  { id: "ocean", name: "Ocean Blue", hex: "#0ea5e9" },
  { id: "sunset", name: "Sunset", hex: "#f97316" },
  { id: "rose", name: "Rose", hex: "#f43f5e" },
  { id: "slate", name: "Slate", hex: "#64748b" },
  { id: "gold", name: "Gold", hex: "#eab308" },
];

const DEMO_MATERIALS = [
  { id: "body", name: "Body", meshName: "body" },
  { id: "accent", name: "Accent", meshName: "accent" },
  { id: "trim", name: "Trim", meshName: "trim" },
];

const CAMERA_PRESETS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "top", label: "Top" },
  { id: "reset", label: "Reset" },
] as const;

export function ConfiguratorPanel({ className }: ConfiguratorPanelProps) {
  const {
    selectedMaterials,
    setMaterialColor,
    engravingText,
    setEngravingText,
  } = useConfiguratorStore();
  const [activeMaterial, setActiveMaterial] = useState(DEMO_MATERIALS[0].id);

  const handleColorSelect = (colorId: string) => {
    const material = DEMO_MATERIALS.find((m) => m.id === activeMaterial);
    if (material) {
      setMaterialColor(material.meshName, colorId);
      viewerEvents.emit(VIEWER_EVENTS.SET_COLOR, colorId);
    }
  };

  const handleCameraPreset = (preset: string) => {
    viewerEvents.emit(VIEWER_EVENTS.SET_CAMERA, preset);
  };

  const handleDownloadSnapshot = () => {
    viewerEvents.emit(VIEWER_EVENTS.TAKE_SNAPSHOT);
  };

  return (
    <Card className={cn("bg-card border-border", className)}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Customize</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="colors" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="colors" className="flex items-center gap-2">
              <PaletteIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Colors</span>
            </TabsTrigger>
            <TabsTrigger value="text" className="flex items-center gap-2">
              <TypeIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Text</span>
            </TabsTrigger>
            <TabsTrigger value="view" className="flex items-center gap-2">
              <RotateIcon className="w-4 h-4" />
              <span className="hidden sm:inline">View</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="colors" className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Select Part
              </Label>
              <div className="flex flex-wrap gap-2">
                {DEMO_MATERIALS.map((material) => (
                  <Button
                    key={material.id}
                    variant={
                      activeMaterial === material.id ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setActiveMaterial(material.id)}
                  >
                    {material.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Choose Color
              </Label>
              <div className="grid grid-cols-6 gap-2">
                {DEMO_COLORS.map((color) => {
                  const material = DEMO_MATERIALS.find(
                    (m) => m.id === activeMaterial,
                  );
                  const isSelected =
                    material &&
                    selectedMaterials[material.meshName]?.colorId === color.id;

                  return (
                    <button
                      key={color.id}
                      className={cn(
                        "w-10 h-10 rounded-lg transition-all hover:scale-110",
                        isSelected &&
                          "ring-2 ring-primary ring-offset-2 ring-offset-card",
                      )}
                      style={{ backgroundColor: color.hex }}
                      onClick={() => handleColorSelect(color.id)}
                      title={color.name}
                    />
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="text" className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="engraving"
                className="text-sm text-muted-foreground"
              >
                Engraving Text
              </Label>
              <Input
                id="engraving"
                placeholder="Enter your text..."
                value={engravingText}
                onChange={(e) => setEngravingText(e.target.value)}
                maxLength={30}
                className="bg-secondary border-border"
              />
              <p className="text-xs text-muted-foreground">
                {engravingText.length}/30 characters
              </p>
            </div>

            <div className="p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Preview:</p>
              <p className="font-medium text-lg">
                {engravingText || "Your text here"}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="view" className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Camera Presets
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {CAMERA_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleCameraPreset(preset.id)}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <Button className="w-full" onClick={handleDownloadSnapshot}>
                <DownloadIcon className="w-4 h-4 mr-2" />
                Download Snapshot
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
