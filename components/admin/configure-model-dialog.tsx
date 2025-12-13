"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { toast } from "sonner";

interface ConfigureModelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  model: { id: string; name: string } | null;
  onSave: (config: ModelConfiguration) => void;
}

export interface MaterialConfig {
  id: string;
  name: string;
  meshName: string;
  colors: { id: string; name: string; hex: string }[];
}

export interface SafeAreaConfig {
  id: string;
  name: string;
  meshName: string;
  width: number;
  height: number;
}

export interface ModelConfiguration {
  materials: MaterialConfig[];
  safeAreas: SafeAreaConfig[];
  maxTextLength: number;
}

const DEFAULT_COLORS = [
  { id: "1", name: "Black", hex: "#1a1a1a" },
  { id: "2", name: "White", hex: "#f5f5f5" },
  { id: "3", name: "Silver", hex: "#c0c0c0" },
];

export function ConfigureModelDialog({
  open,
  onOpenChange,
  model,
  onSave,
}: ConfigureModelDialogProps) {
  const [materials, setMaterials] = useState<MaterialConfig[]>([
    { id: "1", name: "Body", meshName: "body", colors: [...DEFAULT_COLORS] },
  ]);
  const [safeAreas, setSafeAreas] = useState<SafeAreaConfig[]>([]);
  const [maxTextLength, setMaxTextLength] = useState(30);
  const [newColorHex, setNewColorHex] = useState("#10b981");
  const [newColorName, setNewColorName] = useState("");

  const addMaterial = () => {
    const newMaterial: MaterialConfig = {
      id: Date.now().toString(),
      name: `Material ${materials.length + 1}`,
      meshName: `mesh_${materials.length + 1}`,
      colors: [...DEFAULT_COLORS],
    };
    setMaterials([...materials, newMaterial]);
  };

  const removeMaterial = (id: string) => {
    setMaterials(materials.filter((m) => m.id !== id));
  };

  const updateMaterial = (id: string, updates: Partial<MaterialConfig>) => {
    setMaterials(
      materials.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    );
  };

  const addColorToMaterial = (materialId: string) => {
    if (!newColorName.trim()) {
      toast.error("Please enter a color name");
      return;
    }
    setMaterials(
      materials.map((m) =>
        m.id === materialId
          ? {
              ...m,
              colors: [
                ...m.colors,
                {
                  id: Date.now().toString(),
                  name: newColorName,
                  hex: newColorHex,
                },
              ],
            }
          : m,
      ),
    );
    setNewColorName("");
  };

  const removeColorFromMaterial = (materialId: string, colorId: string) => {
    setMaterials(
      materials.map((m) =>
        m.id === materialId
          ? { ...m, colors: m.colors.filter((c) => c.id !== colorId) }
          : m,
      ),
    );
  };

  const addSafeArea = () => {
    const newSafeArea: SafeAreaConfig = {
      id: Date.now().toString(),
      name: `Safe Area ${safeAreas.length + 1}`,
      meshName: `safe_area_${safeAreas.length + 1}`,
      width: 100,
      height: 50,
    };
    setSafeAreas([...safeAreas, newSafeArea]);
  };

  const removeSafeArea = (id: string) => {
    setSafeAreas(safeAreas.filter((s) => s.id !== id));
  };

  const handleSave = () => {
    onSave({ materials, safeAreas, maxTextLength });
    toast.success("Model configuration saved");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure Model: {model?.name}</DialogTitle>
          <DialogDescription>
            Set up materials, colors, and text safe areas for this 3D model.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="materials" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="materials">Materials</TabsTrigger>
            <TabsTrigger value="safe-areas">Safe Areas</TabsTrigger>
            <TabsTrigger value="text">Text Options</TabsTrigger>
          </TabsList>

          <TabsContent value="materials" className="space-y-4 mt-4">
            {materials.map((material) => (
              <Card key={material.id} className="bg-secondary border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">
                      {material.name}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeMaterial(material.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Display Name</Label>
                      <Input
                        value={material.name}
                        onChange={(e) =>
                          updateMaterial(material.id, { name: e.target.value })
                        }
                        className="h-8 bg-card border-border"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Mesh Name</Label>
                      <Input
                        value={material.meshName}
                        onChange={(e) =>
                          updateMaterial(material.id, {
                            meshName: e.target.value,
                          })
                        }
                        className="h-8 bg-card border-border font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Colors</Label>
                    <div className="flex flex-wrap gap-2">
                      {material.colors.map((color) => (
                        <div
                          key={color.id}
                          className="group relative w-8 h-8 rounded-md cursor-pointer"
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        >
                          <button
                            className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            onClick={() =>
                              removeColorFromMaterial(material.id, color.id)
                            }
                          >
                            <span className="text-xs">×</span>
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 items-end">
                      <div className="space-y-1">
                        <Label className="text-xs">New Color</Label>
                        <Input
                          type="color"
                          value={newColorHex}
                          onChange={(e) => setNewColorHex(e.target.value)}
                          className="h-8 w-12 p-1 bg-card border-border cursor-pointer"
                        />
                      </div>
                      <Input
                        placeholder="Color name"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        className="h-8 bg-card border-border flex-1"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addColorToMaterial(material.id)}
                        className="h-8"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button
              variant="outline"
              className="w-full bg-transparent"
              onClick={addMaterial}
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Material
            </Button>
          </TabsContent>

          <TabsContent value="safe-areas" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Define areas on the model where text engraving is allowed.
            </p>

            {safeAreas.map((area) => (
              <Card key={area.id} className="bg-secondary border-border">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                      <div className="space-y-1">
                        <Label className="text-xs">Area Name</Label>
                        <Input
                          value={area.name}
                          onChange={(e) =>
                            setSafeAreas(
                              safeAreas.map((s) =>
                                s.id === area.id
                                  ? { ...s, name: e.target.value }
                                  : s,
                              ),
                            )
                          }
                          className="h-8 bg-card border-border"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Mesh Name</Label>
                        <Input
                          value={area.meshName}
                          onChange={(e) =>
                            setSafeAreas(
                              safeAreas.map((s) =>
                                s.id === area.id
                                  ? { ...s, meshName: e.target.value }
                                  : s,
                              ),
                            )
                          }
                          className="h-8 bg-card border-border font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Width (px)</Label>
                        <Input
                          type="number"
                          value={area.width}
                          onChange={(e) =>
                            setSafeAreas(
                              safeAreas.map((s) =>
                                s.id === area.id
                                  ? {
                                      ...s,
                                      width:
                                        Number.parseInt(e.target.value) || 0,
                                    }
                                  : s,
                              ),
                            )
                          }
                          className="h-8 bg-card border-border"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Height (px)</Label>
                        <Input
                          type="number"
                          value={area.height}
                          onChange={(e) =>
                            setSafeAreas(
                              safeAreas.map((s) =>
                                s.id === area.id
                                  ? {
                                      ...s,
                                      height:
                                        Number.parseInt(e.target.value) || 0,
                                    }
                                  : s,
                              ),
                            )
                          }
                          className="h-8 bg-card border-border"
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeSafeArea(area.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button
              variant="outline"
              className="w-full bg-transparent"
              onClick={addSafeArea}
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Safe Area
            </Button>
          </TabsContent>

          <TabsContent value="text" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Maximum Text Length</Label>
              <Input
                type="number"
                value={maxTextLength}
                onChange={(e) =>
                  setMaxTextLength(Number.parseInt(e.target.value) || 0)
                }
                className="bg-secondary border-border"
                min={1}
                max={100}
              />
              <p className="text-xs text-muted-foreground">
                Maximum number of characters allowed for text engraving.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
