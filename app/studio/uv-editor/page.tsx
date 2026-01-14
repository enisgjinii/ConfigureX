"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Stage, Layer, Line, Rect, Circle, Text, Image as KonvaImage, Transformer, Group } from "react-konva";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ArrowLeft,
  Pencil,
  Square,
  Circle as CircleIcon,
  Type,
  ImageIcon,
  Eraser,
  Undo2,
  Redo2,
  Download,
  Save,
  Layers,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  Palette,
  Upload,
  Box,
  GripVertical,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BabylonViewer, BabylonViewerRef } from "@/components/viewer/babylon-viewer";
import { MODELS } from "@/lib/model-registry";
import { FadeIn, SlideIn } from "@/components/ui/motion-wrapper";
import Konva from "konva";

// Types
type Tool = "select" | "pen" | "rect" | "circle" | "text" | "image" | "eraser";

interface DrawElement {
  id: string;
  tool: Tool;
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  image?: HTMLImageElement;
}

const COLORS = [
  "#000000", "#ffffff", "#ef4444", "#f97316", "#eab308", 
  "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"
];

export default function UVEditorPage() {
  // State
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#000000");
  const [fillColor, setFillColor] = useState("transparent");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [elements, setElements] = useState<DrawElement[]>([]);
  const [history, setHistory] = useState<DrawElement[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const [textInput, setTextInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [textureDataUrl, setTextureDataUrl] = useState<string | null>(null);
  const [uvBackgroundImage, setUvBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [isLoadingUV, setIsLoadingUV] = useState(false);
  
  const stageRef = useRef<Konva.Stage>(null);
  const layerRef = useRef<Konva.Layer>(null);
  const bgLayerRef = useRef<Konva.Layer>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<BabylonViewerRef>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  
  const [canvasSize, setCanvasSize] = useState({ width: 512, height: 512 });

  // Fetch UV wireframe from the 3D viewer
  const loadUVWireframe = useCallback(() => {
    if (!viewerRef.current) return;
    
    setIsLoadingUV(true);
    
    // Small delay to ensure model is fully loaded
    setTimeout(() => {
      const uvUrl = viewerRef.current?.getModelTextureUrl({ forceGenerate: true });
      
      if (uvUrl && uvUrl.startsWith("data:")) {
        const img = new window.Image();
        img.onload = () => {
          setUvBackgroundImage(img);
          setIsLoadingUV(false);
        };
        img.onerror = () => {
          console.error("Failed to load UV wireframe image");
          setIsLoadingUV(false);
        };
        img.src = uvUrl;
      } else {
        setIsLoadingUV(false);
      }
    }, 1000); // Wait for model to load
  }, []);

  // Load UV when model changes
  // Load UV when model changes
  useEffect(() => {
    setUvBackgroundImage(null); // Reset when model changes
    loadUVWireframe();
  }, [selectedModel, loadUVWireframe]);

  // Handle Selection & Transformer
  useEffect(() => {
    if (selectedId && transformerRef.current && layerRef.current) {
      const node = layerRef.current.findOne('#' + selectedId);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else if (transformerRef.current) {
      transformerRef.current.nodes([]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [selectedId]);

  // Generate texture from canvas (excluding UV background)
  const generateTexture = useCallback(() => {
    if (stageRef.current && bgLayerRef.current) {
      // Find and hide ONLY the wireframe parts, keep the solid white background
      const wireframeNodes = bgLayerRef.current.find('.uv-wireframe');
      wireframeNodes.forEach(node => node.hide());
      
      const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
      setTextureDataUrl(dataUrl);
      
      // Show UV guide again
      wireframeNodes.forEach(node => node.show());
    }
  }, []);

  // Update texture whenever elements change
  useEffect(() => {
    const timer = setTimeout(() => {
      generateTexture();
    }, 100);
    return () => clearTimeout(timer);
  }, [elements, generateTexture]);

  // Save to history
  const saveHistory = useCallback((newElements: DrawElement[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newElements]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  // Undo/Redo
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements([...history[historyIndex - 1]]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements([...history[historyIndex + 1]]);
    }
  };

  // Drawing handlers
  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (tool === "select") return;
    
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos) return;

    setIsDrawing(true);
    const id = `element-${Date.now()}`;

    if (tool === "pen" || tool === "eraser") {
      const newElement: DrawElement = {
        id,
        tool,
        points: [pos.x, pos.y],
        stroke: tool === "eraser" ? "#ffffff" : color,
        strokeWidth: tool === "eraser" ? strokeWidth * 3 : strokeWidth,
      };
      setElements([...elements, newElement]);
    } else if (tool === "rect") {
      const newElement: DrawElement = {
        id,
        tool,
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        stroke: color,
        strokeWidth,
        fill: fillColor,
      };
      setElements([...elements, newElement]);
    } else if (tool === "circle") {
      const newElement: DrawElement = {
        id,
        tool,
        x: pos.x,
        y: pos.y,
        radius: 0,
        stroke: color,
        strokeWidth,
        fill: fillColor,
      };
      setElements([...elements, newElement]);
    } else if (tool === "text" && textInput) {
      const newElement: DrawElement = {
        id,
        tool,
        x: pos.x,
        y: pos.y,
        text: textInput,
        fill: color,
      };
      const newElements = [...elements, newElement];
      setElements(newElements);
      saveHistory(newElements);
      setTextInput("");
      setIsDrawing(false);
    }
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing) return;

    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (!pos) return;

    const lastElement = elements[elements.length - 1];
    if (!lastElement) return;

    if (tool === "pen" || tool === "eraser") {
      const newPoints = [...(lastElement.points || []), pos.x, pos.y];
      const updatedElements = elements.map((el, i) =>
        i === elements.length - 1 ? { ...el, points: newPoints } : el
      );
      setElements(updatedElements);
    } else if (tool === "rect") {
      const width = pos.x - (lastElement.x || 0);
      const height = pos.y - (lastElement.y || 0);
      const updatedElements = elements.map((el, i) =>
        i === elements.length - 1 ? { ...el, width, height } : el
      );
      setElements(updatedElements);
    } else if (tool === "circle") {
      const dx = pos.x - (lastElement.x || 0);
      const dy = pos.y - (lastElement.y || 0);
      const radius = Math.sqrt(dx * dx + dy * dy);
      const updatedElements = elements.map((el, i) =>
        i === elements.length - 1 ? { ...el, radius } : el
      );
      setElements(updatedElements);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && elements.length > 0) {
      saveHistory(elements);
    }
    setIsDrawing(false);
  };

  // Image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.src = reader.result as string;
      img.onload = () => {
        const newElement: DrawElement = {
          id: `element-${Date.now()}`,
          tool: "image",
          x: 50,
          y: 50,
          width: img.width > 200 ? 200 : img.width,
          height: img.height > 200 ? 200 : img.height,
          image: img,
        };
        const newElements = [...elements, newElement];
        setElements(newElements);
        saveHistory(newElements);
      };
    };
    reader.readAsDataURL(file);
  };

  // Clear canvas
  const clearCanvas = () => {
    setElements([]);
    saveHistory([]);
  };

  // Delete selected
  const deleteSelected = () => {
    if (selectedId) {
      const newElements = elements.filter(el => el.id !== selectedId);
      setElements(newElements);
      saveHistory(newElements);
      setSelectedId(null);
    }
  };

  // Export
  const exportCanvas = () => {
    if (stageRef.current) {
      const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = "uv-texture.png";
      link.href = dataUrl;
      link.click();
    }
  };

  // Zoom
  const zoomIn = () => setStageScale(Math.min(stageScale + 0.1, 3));
  const zoomOut = () => setStageScale(Math.max(stageScale - 0.1, 0.5));
  const resetZoom = () => setStageScale(1);

  // Tool button component
  const ToolButton = ({ 
    toolName, 
    icon: Icon, 
    label 
  }: { 
    toolName: Tool; 
    icon: React.ElementType; 
    label: string;
  }) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={tool === toolName ? "default" : "ghost"}
            size="icon"
            onClick={() => setTool(toolName)}
            className={cn(
              "h-10 w-10 rounded-lg",
              tool === toolName && "bg-primary text-primary-foreground"
            )}
          >
            <Icon className="w-5 h-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="h-14 border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center px-4 gap-4 shrink-0 z-50">
        <Link href="/studio">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Studio
          </Button>
        </Link>
        
        <div className="h-6 w-px bg-border" />
        
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-primary" />
          <span className="font-bold">UV Editor</span>
          <Badge variant="secondary" className="text-xs">Beta</Badge>
        </div>

        <div className="flex-1" />

        {/* Model Selector */}
        <Select 
          value={selectedModel.id} 
          onValueChange={(id) => setSelectedModel(MODELS.find(m => m.id === id) || MODELS[0])}
        >
          <SelectTrigger className="w-[200px] h-9">
            <SelectValue placeholder="Select model" />
          </SelectTrigger>
          <SelectContent>
            {MODELS.map((model) => (
              <SelectItem key={model.id} value={model.id}>
                {model.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Resolution Selector */}
        <Select 
          value={canvasSize.width.toString()} 
          onValueChange={(val) => {
            const size = parseInt(val);
            setCanvasSize({ width: size, height: size });
          }}
        >
          <SelectTrigger className="w-[100px] h-9 ml-2">
            <SelectValue placeholder="Res" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="512">512px</SelectItem>
            <SelectItem value="1024">1K (1024)</SelectItem>
            <SelectItem value="2048">2K (2048)</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCanvas}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button size="sm">
            <Save className="w-4 h-4 mr-2" /> Save
          </Button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="h-14 border-b border-border/50 bg-card/50 flex items-center px-4 gap-2 shrink-0">
        {/* Drawing Tools */}
        <div className="flex gap-1 p-1 bg-secondary/30 rounded-lg">
          <ToolButton toolName="select" icon={Move} label="Select (V)" />
          <ToolButton toolName="pen" icon={Pencil} label="Pen (P)" />
          <ToolButton toolName="rect" icon={Square} label="Rectangle (R)" />
          <ToolButton toolName="circle" icon={CircleIcon} label="Circle (C)" />
          <ToolButton toolName="text" icon={Type} label="Text (T)" />
          <ToolButton toolName="eraser" icon={Eraser} label="Eraser (E)" />
        </div>

        <div className="h-8 w-px bg-border mx-2" />

        {/* Image Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 w-10 rounded-lg"
              >
                <ImageIcon className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Upload Image</TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Text Input (shown when text tool selected) */}
        {tool === "text" && (
          <Input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter text..."
            className="w-40 h-9"
          />
        )}

        <div className="h-8 w-px bg-border mx-2" />

        {/* Stroke Color */}
        <div className="flex flex-col gap-1">
           <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Stroke</span>
           <div className="flex gap-1">
             {COLORS.slice(0, 5).map((c) => (
               <button
                 key={`stroke-${c}`}
                 onClick={() => setColor(c)}
                 className={cn(
                   "w-6 h-6 rounded-md border-2 transition-all",
                   color === c ? "border-primary scale-110" : "border-transparent hover:scale-105"
                 )}
                 style={{ backgroundColor: c }}
               />
             ))}
           </div>
        </div>

        <div className="h-8 w-px bg-border mx-2" />

        {/* Fill Color */}
        <div className="flex flex-col gap-1">
           <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Fill</span>
           <div className="flex gap-1">
             <button
                 onClick={() => setFillColor("transparent")}
                 className={cn(
                   "w-6 h-6 rounded-md border-2 transition-all bg-white relative overflow-hidden",
                   fillColor === "transparent" ? "border-primary scale-110" : "border-transparent hover:scale-105"
                 )}
             >
                <div className="absolute inset-0 border-t border-red-500 rotate-45 transform origin-top-left w-[140%]" />
             </button>
             {COLORS.slice(0, 4).map((c) => (
               <button
                 key={`fill-${c}`}
                 onClick={() => setFillColor(c)}
                 className={cn(
                   "w-6 h-6 rounded-md border-2 transition-all",
                   fillColor === c ? "border-primary scale-110" : "border-transparent hover:scale-105"
                 )}
                 style={{ backgroundColor: c }}
               />
             ))}
           </div>
        </div>

        <div className="h-8 w-px bg-border mx-2" />

        {/* Stroke Width */}
        <div className="flex items-center gap-2 w-32">
          <span className="text-xs text-muted-foreground">Size</span>
          <Slider
            value={[strokeWidth]}
            onValueChange={([v]) => setStrokeWidth(v)}
            min={1}
            max={20}
            step={1}
            className="flex-1"
          />
          <span className="text-xs font-mono w-6">{strokeWidth}</span>
        </div>

        <div className="flex-1" />

        {/* Actions */}
        <div className="flex gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={undo} disabled={historyIndex <= 0}>
                  <Undo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={redo} disabled={historyIndex >= history.length - 1}>
                  <Redo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="h-6 w-px bg-border mx-1" />

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={deleteSelected} disabled={!selectedId}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete Selected</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={clearCanvas}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear All</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="h-6 w-px bg-border mx-1" />

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={zoomOut}>
                  <ZoomOut className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom Out</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <span className="text-xs font-mono w-12 text-center">{Math.round(stageScale * 100)}%</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={zoomIn}>
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom In</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={resetZoom}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset Zoom</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Main Content - Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Konva Canvas */}
        <div 
          ref={containerRef}
          className="flex-1 bg-[#1a1a2e] overflow-auto flex items-center justify-center p-8 relative"
        >
          {/* Canvas Container */}
          <div 
            className="bg-white shadow-2xl rounded-lg overflow-hidden"
            style={{ transform: `scale(${stageScale})`, transformOrigin: 'center' }}
          >
            <Stage
              ref={stageRef}
              width={canvasSize.width}
              height={canvasSize.height}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{ cursor: tool === "select" ? "default" : "crosshair" }}
            >
              <Layer ref={bgLayerRef}>
                {/* 1. Solid Base Color (Always exported to prevent transparency) */}
                <Rect
                  x={0}
                  y={0}
                  width={canvasSize.width}
                  height={canvasSize.height}
                  fill="#ffffff"
                  listening={false}
                />

                {/* 2. UV Wireframe / Grid (Hidden during export) */}
                {uvBackgroundImage ? (
                  <KonvaImage
                    name="uv-wireframe" // Tag for easy finding/hiding
                    image={uvBackgroundImage}
                    x={0}
                    y={0}
                    width={canvasSize.width}
                    height={canvasSize.height}
                    listening={false}
                    opacity={0.5} 
                  />
                ) : (
                  <Group name="uv-wireframe">
                    {/* Fallback Grid */}
                    {Array.from({ length: 17 }).map((_, i) => (
                      <Line
                        key={`grid-h-${i}`}
                        points={[0, i * 32, canvasSize.width, i * 32]}
                        stroke="#e5e5e5"
                        strokeWidth={1}
                      />
                    ))}
                    {Array.from({ length: 17 }).map((_, i) => (
                      <Line
                        key={`grid-v-${i}`}
                        points={[i * 32, 0, i * 32, canvasSize.height]}
                        stroke="#e5e5e5"
                        strokeWidth={1}
                      />
                    ))}
                    {isLoadingUV && (
                      <Text
                        x={canvasSize.width / 2}
                        y={canvasSize.height / 2}
                        text="Loading UV Map..."
                        fontSize={16}
                        fill="#999"
                        align="center"
                        offsetX={60}
                      />
                    )}
                  </Group>
                )}
              </Layer>

              <Layer ref={layerRef}>
                {/* Drawn Elements */}
                {elements.map((el) => {
                  if (el.tool === "pen" || el.tool === "eraser") {
                    return (
                      <Line
                        key={el.id}
                        points={el.points}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth}
                        lineCap="round"
                        lineJoin="round"
                        globalCompositeOperation={
                          el.tool === "eraser" ? "destination-out" : "source-over"
                        }
                      />
                    );
                  }
                  if (el.tool === "rect") {
                    return (
                      <Rect
                        key={el.id}
                        x={el.x}
                        y={el.y}
                        width={el.width}
                        height={el.height}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth}
                        fill={el.fill}
                        draggable={tool === "select"}
                        onClick={() => setSelectedId(el.id)}
                      />
                    );
                  }
                  if (el.tool === "circle") {
                    return (
                      <Circle
                        key={el.id}
                        x={el.x}
                        y={el.y}
                        radius={el.radius}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth}
                        fill={el.fill}
                        draggable={tool === "select"}
                        onClick={() => setSelectedId(el.id)}
                      />
                    );
                  }
                  if (el.tool === "text") {
                    return (
                      <Text
                        key={el.id}
                        x={el.x}
                        y={el.y}
                        text={el.text}
                        fontSize={24}
                        fill={el.fill}
                        draggable={tool === "select"}
                        onClick={() => setSelectedId(el.id)}
                      />
                    );
                  }
                  if (el.tool === "image" && el.image) {
                    return (
                      <KonvaImage
                        key={el.id}
                        x={el.x}
                        y={el.y}
                        width={el.width}
                        height={el.height}
                        image={el.image}
                        draggable={tool === "select"}
                        onClick={() => setSelectedId(el.id)}
                      />
                    );
                  }
                  return null;
                })}
                
                {/* Transformer for Selection */}
                <Transformer
                  ref={transformerRef}
                  boundBoxFunc={(oldBox, newBox) => {
                    // limit resize
                    if (newBox.width < 5 || newBox.height < 5) {
                      return oldBox;
                    }
                    return newBox;
                  }}
                />
              </Layer>
            </Stage>
          </div>

          {/* Canvas Size Label */}
          <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
            {canvasSize.width} × {canvasSize.height}px
          </div>
        </div>

        {/* Resizer */}
        <div className="w-2 bg-border/50 hover:bg-primary/20 cursor-col-resize transition-colors flex items-center justify-center">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* Right: 3D Preview */}
        <div className="flex-1 bg-[#0a0a0f] relative">
          <BabylonViewer
            ref={viewerRef}
            modelUrl={selectedModel.path}
            className="w-full h-full"
            autoRotate
            textureUrl={textureDataUrl || undefined}
          />

          {/* Overlay Info */}
          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-lg space-y-1">
            <div className="font-bold">3D Preview</div>
            <div className="text-white/70">{selectedModel.name}</div>
          </div>

          {/* Live Update Indicator */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Live Preview
          </div>
        </div>
      </div>
    </div>
  );
}
