"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { getModelFile, saveModelFile } from "@/lib/local-model-storage";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BabylonViewer,
  type BabylonViewerRef,
} from "@/components/viewer/babylon-viewer";
import { ThumbnailGrid, type Model } from "@/components/viewer/thumbnail-grid";
import modelsData from "@/lib/models-data.json";
import {
  Upload,
  Box,
  Camera,
  Video,
  ShoppingBag,
  Share2,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  ArrowRight,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Grid3X3,
  Layers,
  Sun,
  Download,
  Sparkles,
  Eye,
  EyeOff,
  Move3D,
  Axis3D,
  Square,
  Circle,
  Play,
  Pause,
  SunDim,
  Image as ImageIcon,
  Palette,
  Ruler,
  Info,
  Settings2,
  Undo,
  Redo,
  History,
  FolderOpen,
  Star,
  Lock,
  Unlock,
  MousePointer2,
  Hand,
  Crosshair,
  Focus,
  FlipHorizontal,
  FlipVertical,
  RotateCw,
  Scissors,
  Copy,
  Trash2,
  BookmarkPlus,
  Bookmark,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Monitor,
  Tablet,
  Cuboid,
  Boxes,
  Workflow,
  Blend,
  Search,
  Settings,
  HelpCircle,
  Heart,
  LayoutGrid,
  List,
  Type,
  ScanFace,
  Building,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { VirtualTryOn } from "@/components/try-on/virtual-try-on";
import { PanelResizeHandle, Panel, PanelGroup } from "react-resizable-panels";
import { SubscriptionProvider, useSubscription } from "@/lib/subscription";
import { LockedToolButton, PremiumBadge } from "@/components/ui/feature-lock";
import { AITexturePanel } from "@/components/studio/ai-texture-panel";
import { ExportPanel } from "@/components/studio/export-panel";
import { HDRILibraryPanel } from "@/components/studio/hdri-library-panel";
import { BatchRenderPanel } from "@/components/studio/batch-render-panel";
import { MaterialPresetsPanel } from "@/components/studio/material-presets-panel";
import { LightingPresetsPanel } from "@/components/studio/lighting-presets-panel";
import { CameraAnimationPanel } from "@/components/studio/camera-animation-panel";
import { PartColorPopup } from "@/components/studio/part-color-popup";
import { ARPreview } from "@/components/studio/ar-preview";
import { SaveDesignDialog } from "@/components/studio/save-design-dialog";
import { useSavedDesigns, type SavedDesign } from "@/hooks/use-saved-designs";
import { useOffline } from "@/hooks/use-offline";
import { useSyncStatus } from "@/hooks/use-sync-status";
import { OfflineWarning } from "@/components/offline-warning";
import { saveDraft, getDraft, DraftData } from "@/lib/draft-storage";

import { TierSwitcher } from "@/components/studio/tier-switcher";
import { AnalyticsPanel } from "@/components/studio/analytics-panel";
import { CollaborationPanel } from "@/components/studio/collaboration-panel";
import {
  Wand2,
  FileBox,
  Crown,
  Zap,
  Sunrise,
  Lightbulb,
  Film,
  BarChart3,
  Users as UsersIcon,
  Keyboard as KeyboardIcon,
  Command,
} from "lucide-react";
import { useMediaQuery, useIsTouchDevice } from "@/hooks/use-media-query";
import { MobileToolbar } from "@/components/studio/mobile-toolbar";
import { useStudioHeaderActions } from "@/components/studio/studio-header-actions";
import {
  KeyboardShortcuts,
  KeyboardShortcutsTrigger,
} from "@/components/studio/keyboard-shortcuts";
import {
  QuickActions,
  createQuickActions,
} from "@/components/studio/quick-actions";
import {
  useRecentModels,
} from "@/components/studio/recent-models";
import { LayerPanel, type Layer } from "@/components/studio/layer-panel";
import { ColorPicker } from "@/components/studio/color-picker";
import { AnnotationTool } from "@/components/studio/annotation-tool";
import { MeasurementTool } from "@/components/studio/measurement-tool";
import { SnapshotComparator } from "@/components/studio/snapshot-comparator";
import { ARQRCode } from "@/components/studio/ar-qr-code";
import { ScenePresets } from "@/components/studio/scene-presets";
import {
  useSessionAutoSave,
  SessionRecoveryDialog,
} from "@/components/studio/session-auto-save";
import { AnimationTimeline } from "@/components/studio/animation-timeline";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

// Steps configuration
const STEPS = [
  { id: "upload", label: "Upload", icon: Box },
  { id: "visuals", label: "Studio", icon: Camera },
  { id: "export", label: "Finish", icon: Check },
];

const PRESETS = [
  { id: "hero", label: "Hero Shot", icon: Camera },
  { id: "grid", label: "Grid View", icon: Grid3X3 },
  { id: "lifestyle", label: "Lifestyle", icon: Sun },
  { id: "video", label: "360° Video", icon: Video },
  { id: "exploded", label: "Exploded", icon: Layers },
];

const COLORS = [
  { name: "White", value: "#ffffff" },
  { name: "Black", value: "#1a1a1a" },
  { name: "Red", value: "#ef4444" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Green", value: "#22c55e" },
  { name: "Yellow", value: "#eab308" },
  { name: "Purple", value: "#a855f7" },
  { name: "Orange", value: "#f97316" },
];

const BG_COLORS = [
  { name: "Studio", value: "#f3f4f6" },
  { name: "Dark", value: "#0f172a" },
  { name: "Warm", value: "#fff7ed" },
  { name: "Cool", value: "#f0f9ff" },
  { name: "Mint", value: "#f0fdf4" },
  { name: "Sunset", value: "#fef2f2" },
  { name: "Midnight", value: "#020617" },
  { name: "Forest", value: "#052e16" },
];

const DEFAULT_BG_COLOR = BG_COLORS[0].value;
const DARK_BG_COLOR = BG_COLORS[1].value;
const DEFAULT_LIGHT_INTENSITY = 1;
const CINEMATIC_LIGHT_INTENSITY = 1.4;

const LIGHTING_PRESETS = [
  {
    id: "balanced",
    label: "Balanced",
    intensity: DEFAULT_LIGHT_INTENSITY,
    background: DEFAULT_BG_COLOR,
    environment: "studio",
  },
  {
    id: "cinematic",
    label: "Cinematic",
    intensity: CINEMATIC_LIGHT_INTENSITY,
    background: DARK_BG_COLOR,
    environment: "room",
  },
];

const ENVIRONMENT_PRESETS = [
  {
    id: "studio",
    label: "Design Stage",
    environment: "studio",
    background: DEFAULT_BG_COLOR,
    ground: "grid",
  },
  {
    id: "night",
    label: "Night Shot",
    environment: "room",
    background: DARK_BG_COLOR,
    ground: "plane",
  },
  {
    id: "product",
    label: "Product Table",
    environment: "none",
    background: "#f8fafc",
    ground: "plane",
  },
];

type CameraBookmark = {
  id: string;
  name: string;
  note?: string;
  state: {
    alpha: number;
    beta: number;
    radius: number;
    target: { x: number; y: number; z: number };
  };
};

// Toolbar button component - Compact Row/Icon variant
function ToolButton({
  icon: Icon,
  label,
  onClick,
  active = false,
  disabled = false,
  size = "sm",
  variant = "row",
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  size?: "sm" | "xs";
  variant?: "icon" | "row";
}) {
  if (variant === "row") {
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "flex items-center gap-1.5 w-full px-1 py-0.5 rounded transition-all text-[10px] text-left group",
          active
            ? "bg-primary/10 text-primary font-medium"
            : "hover:bg-muted text-muted-foreground hover:text-foreground",
          disabled && "opacity-40 cursor-not-allowed",
        )}
      >
        <Icon
          className={cn(
            "w-3 h-3 shrink-0 transition-colors",
            active
              ? "text-primary"
              : "text-muted-foreground group-hover:text-foreground",
          )}
        />
        <span className="truncate">{label}</span>
        {active && (
          <div className="ml-auto w-1 h-1 rounded-full bg-primary shrink-0" />
        )}
      </button>
    );
  }

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            disabled={disabled}
            className={cn(
              "flex items-center justify-center rounded transition-all",
              size === "sm" ? "h-7 w-7" : "h-5 w-5",
              active
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted text-muted-foreground hover:text-foreground",
              disabled && "opacity-40 cursor-not-allowed",
            )}
          >
            <Icon className={size === "sm" ? "w-3.5 h-3.5" : "w-3 h-3"} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right" className="text-[10px] py-1 px-2">
          {label}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Collapsible Sidebar Section
function SidebarSection({
  title,
  children,
  defaultOpen = true,
  icon: Icon,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: React.ElementType;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border/20 last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-1.5 py-1 hover:bg-muted/50 transition-colors group"
      >
        <div className="flex items-center gap-1 text-[9px] font-semibold text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-widest">
          {Icon && <Icon className="w-2.5 h-2.5" />}
          <span>{title}</span>
        </div>
        <ChevronDown className={cn("w-2 h-2 text-muted-foreground transition-transform", !isOpen && "-rotate-90")} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="overflow-hidden"
          >
            <div className="px-1 pb-1 flex flex-col">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Switch Toggle Component for Sidebars
function ToolSwitch({
  icon: Icon,
  label,
  checked,
  onCheckedChange,
  disabled = false,
}: {
  icon: React.ElementType;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between w-full px-1 py-0.5 rounded transition-all text-[10px] group select-none",
        disabled && "opacity-40 cursor-not-allowed",
      )}
    >
      <div className="flex items-center gap-1.5 text-muted-foreground group-hover:text-foreground transition-colors">
        <Icon
          className={cn(
            "w-3 h-3 shrink-0 transition-colors",
            checked ? "text-primary" : "text-muted-foreground",
          )}
        />
        <span className="truncate">{label}</span>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={disabled ? undefined : onCheckedChange}
        disabled={disabled}
        className="scale-[0.55] origin-right data-[state=checked]:bg-primary"
      />
    </div>
  );
}

// Divider component
function ToolDivider() {
  return <div className="h-px w-full bg-border/30 my-0.5" />;
}

function StudioContent() {
  const searchParams = useSearchParams();
  const { setSaveAction, setStatus } = useStudioHeaderActions();
  const [designSaveState, setDesignSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const saveClickRef = useRef<() => void>(() => {});
  const loadedDesignRef = useRef<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedModel, setUploadedModel] = useState<{
    url: string;
    name: string;
    extension: string;
  } | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [modelStoragePath, setModelStoragePath] = useState<string | null>(null);
  const [layers, setLayers] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("hero");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [studioMode, setStudioMode] = useState<"camera" | "color">("camera");

  // Sidebar states
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Feature States
  const [activeTool, setActiveTool] = useState<"select" | "pan" | "transform">(
    "select",
  );
  const [deviceMode, setDeviceMode] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Viewer Toggles
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isWireframe, setIsWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showAxes, setShowAxes] = useState(false);
  const [showGround, setShowGround] = useState(false);
  const [isPerspective, setIsPerspective] = useState(true);
  const [isDoubleSided, setIsDoubleSided] = useState(false);
  const [isUVEditorOpen, setIsUVEditorOpen] = useState(false);
  const [materialProperties, setMaterialProperties] = useState<any | null>(null);

  // Transform States
  const [isMoveEnabled, setIsMoveEnabled] = useState(false);
  const [isRotateEnabled, setIsRotateEnabled] = useState(false);
  const [isScaleEnabled, setIsScaleEnabled] = useState(false);

  const [libraryTab, setLibraryTab] = useState<"all" | "favorites">("all");
  const [isTryOnActive, setIsTryOnActive] = useState(false);
  const [lightIntensity, setLightIntensity] = useState(1);
  const [modelColor, setModelColor] = useState<string | null>(null);
  const [backgroundColor, setBackgroundColor] = useState<string | null>(null);
  const [activeDesignId, setActiveDesignId] = useState<string | null>(null);
  const [isSaveDesignOpen, setIsSaveDesignOpen] = useState(false);

  // Premium feature states
  const [isAITextureOpen, setIsAITextureOpen] = useState(false);
  const [isExportPanelOpen, setIsExportPanelOpen] = useState(false);
  const [isHDRILibraryOpen, setIsHDRILibraryOpen] = useState(false);
  const [isBatchRenderOpen, setIsBatchRenderOpen] = useState(false);
  const [isMaterialPresetsOpen, setIsMaterialPresetsOpen] = useState(false);
  const [isLightingPresetsOpen, setIsLightingPresetsOpen] = useState(false);
  const [isCameraAnimationOpen, setIsCameraAnimationOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isCollaborationOpen, setIsCollaborationOpen] = useState(false);

  // Part color popup state
  const [partColorPopup, setPartColorPopup] = useState<{
    meshName: string;
    currentColor: string;
  } | null>(null);

  // === NEW FEATURE STATES ===
  const { isMobile, isTablet, breakpoint } = useMediaQuery();
  const isTouch = useIsTouchDevice();
  const { recentModels, addRecentModel, removeRecentModel, clearRecentModels } =
    useRecentModels();
  const userId = auth.currentUser?.uid ?? "anonymous";
  const {
    designs: savedDesigns,
    upsertDesign,
    deleteDesign,
    duplicateDesign,
    renameDesign,
  } = useSavedDesigns(userId);

  const existingFolders = useMemo(
    () =>
      Array.from(
        new Set((savedDesigns || []).map((d) => d.folder).filter((f): f is string => !!f))
      ).sort((a, b) => a.localeCompare(b)),
    [savedDesigns]
  );

  // Dialog/Panel States
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isRecentModelsOpen, setIsRecentModelsOpen] = useState(false);
  const [isLayerPanelOpen, setIsLayerPanelOpen] = useState(false);
  const [isAnnotationToolOpen, setIsAnnotationToolOpen] = useState(false);
  const [isMeasurementToolOpen, setIsMeasurementToolOpen] = useState(false);
  const [isSnapshotComparatorOpen, setIsSnapshotComparatorOpen] =
    useState(false);
  const [isARQRCodeOpen, setIsARQRCodeOpen] = useState(false);
  const [isScenePresetsOpen, setIsScenePresetsOpen] = useState(false);
  const [isAnimationTimelineOpen, setIsAnimationTimelineOpen] = useState(false);

  // Data States
  const { isOnline, wasOffline } = useOffline();
  const { syncState, markPending, syncChanges } = useSyncStatus();
  const [showOfflineWarning, setShowOfflineWarning] = useState(false);
  const [showOnlineWarning, setShowOnlineWarning] = useState(false);
  const hasShownOfflineRef = useRef(false);
  const hasShownOnlineRef = useRef(false);
  const [annotations, setAnnotations] = useState<any[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<
    string | null
  >(null);
  const [isAddingAnnotation, setIsAddingAnnotation] = useState(false);

  const [measurements, setMeasurements] = useState<any[]>([]);
  const [activeMeasurement, setActiveMeasurement] = useState<any | null>(null);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measurementUnit, setMeasurementUnit] = useState<any>("mm");

  const [cameraBookmarks, setCameraBookmarks] = useState<CameraBookmark[]>([]);
  const [activeCameraBookmark, setActiveCameraBookmark] = useState<
    string | null
  >(null);
  const [lightingPresetId, setLightingPresetId] = useState<string>("balanced");
  const [lightTemperature, setLightTemperature] = useState<number | null>(null);
  const [environmentPresetId, setEnvironmentPresetId] =
    useState<string>("studio");
  const [environmentCustomId, setEnvironmentCustomId] = useState<string | null>(null);
  const [groundVariant, setGroundVariant] = useState<"grid" | "plane" | "none">(
    "none",
  );

  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [animationTracks, setAnimationTracks] = useState<any[]>([]);
  const [animationTime, setAnimationTime] = useState(0);
  const [isAnimationPlaying, setIsAnimationPlaying] = useState(false);
  const [scenePresets, setScenePresets] = useState<any[]>([]);
  const [partColors, setPartColors] = useState<Record<string, string>>({});

  const sessionData = useMemo(
    () => ({
      currentStep,
      uploadedModel,
      modelStoragePath,
      layers,
      activePreset,
      annotations,
      measurements,
      studioMode,
      // UI state
      isFullscreen,
      showSamples,
      isSidebarOpen,
      activeTool,
      deviceMode,
      isLibraryOpen,
      isSettingsOpen,
      isHelpOpen,
      favorites,
      isUVEditorOpen,
      libraryTab,
      isTryOnActive,
      // Panels
      isQuickActionsOpen,
      isShortcutsOpen,
      isRecentModelsOpen,
      isLayerPanelOpen,
      isAnnotationToolOpen,
      isMeasurementToolOpen,
      isSnapshotComparatorOpen,
      isARQRCodeOpen,
      isScenePresetsOpen,
      isAnimationTimelineOpen,
      isAITextureOpen,
      isExportPanelOpen,
      isHDRILibraryOpen,
      isBatchRenderOpen,
      isMaterialPresetsOpen,
      isLightingPresetsOpen,
      isCameraAnimationOpen,
      isAnalyticsOpen,
      isCollaborationOpen,
      selectedAnnotationId,
      isAddingAnnotation,
      snapshots,
      animationTracks,
      animationTime,
      isAnimationPlaying,
      scenePresets,
      // Viewer settings
      isAutoRotating,
      isWireframe,
      showGrid,
      showAxes,
      showGround,
      isPerspective,
      isDoubleSided,
      // Gizmos
      isMoveEnabled,
      isRotateEnabled,
      isScaleEnabled,
      // Colors
      modelColor,
      backgroundColor,
      // Lighting / Environment
      lightIntensity,
      lightTemperature,
      lightingPresetId,
      environmentPresetId,
      environmentCustomId,
      groundVariant,
      // Camera
      cameraBookmarks,
      activeCameraBookmark,
      materialProperties,
      modelStoragePath,
      partColors,
    }),
    [
      currentStep,
      uploadedModel,
      modelStoragePath,
      layers,
      activePreset,
      annotations,
      measurements,
      studioMode,
      isAutoRotating,
      isWireframe,
      showGrid,
      showAxes,
      showGround,
      isPerspective,
      isDoubleSided,
      isMoveEnabled,
      isFullscreen,
      showSamples,
      isSidebarOpen,
      activeTool,
      deviceMode,
      isLibraryOpen,
      isSettingsOpen,
      isHelpOpen,
      favorites,
      isUVEditorOpen,
      libraryTab,
      isTryOnActive,
      isQuickActionsOpen,
      isShortcutsOpen,
      isRecentModelsOpen,
      isLayerPanelOpen,
      isAnnotationToolOpen,
      isMeasurementToolOpen,
      isSnapshotComparatorOpen,
      isARQRCodeOpen,
      isScenePresetsOpen,
      isAnimationTimelineOpen,
      isAITextureOpen,
      isExportPanelOpen,
      isHDRILibraryOpen,
      isBatchRenderOpen,
      isMaterialPresetsOpen,
      isLightingPresetsOpen,
      isCameraAnimationOpen,
      isAnalyticsOpen,
      isCollaborationOpen,
      selectedAnnotationId,
      isAddingAnnotation,
      snapshots,
      animationTracks,
      animationTime,
      isAnimationPlaying,
      scenePresets,
      isRotateEnabled,
      isScaleEnabled,
      modelColor,
      backgroundColor,
      lightIntensity,
      lightTemperature,
      lightingPresetId,
      environmentPresetId,
      environmentCustomId,
      groundVariant,
      cameraBookmarks,
      activeCameraBookmark,
      materialProperties,
      partColors,
    ],
  );

  const viewerRef = useRef<BabylonViewerRef>(null);
  const uvEditorContainerRef = useRef<HTMLDivElement>(null);

  const captureTextureSnapshot = useCallback(
    (forceGenerate = false) => {
      if (!viewerRef.current) return null;
      if (!forceGenerate && layers.length === 0 && !isUVEditorOpen) return null;
      return (
        viewerRef.current.getModelTextureUrl?.({ forceGenerate }) || null
      );
    },
    [layers.length, isUVEditorOpen],
  );

  const uploadLocalModelIfNeeded = useCallback(async () => {
    if (!uploadedModel || !uploadedFile) {
      return { url: uploadedModel?.url || null, storagePath: modelStoragePath };
    }

    if (!uploadedModel.url.startsWith("blob:")) {
      return { url: uploadedModel.url, storagePath: modelStoragePath };
    }

    const user = auth.currentUser;
    if (!user) throw new Error("Not authenticated");

    const id = await saveModelFile(user.uid, uploadedFile);
    const storagePath = `idb:${user.uid}:${id}`;
    setModelStoragePath(storagePath);
    setUploadedFile(null);

    return { url: uploadedModel.url, storagePath };
  }, [uploadedModel, uploadedFile, modelStoragePath]);

  const resolveModelFromStorage = useCallback(async (storagePath: string) => {
    if (!storagePath.startsWith("idb:")) {
      return { url: storagePath };
    }

    const [, , id] = storagePath.split(":");
    const entry = await getModelFile(id);
    if (!entry) throw new Error("Saved model not found locally");

    const url = URL.createObjectURL(entry.blob);
    const extension = entry.name.split(".").pop()?.toLowerCase();

    return {
      url,
      name: entry.name,
      extension: extension ? `.${extension}` : undefined,
    };
  }, []);

  const buildFullSessionSnapshot = useCallback(
    (options?: { includeTexture?: boolean; includeSavedAt?: boolean }) => {
      const cameraState = viewerRef.current?.getCameraState?.();
      const textureUrl = options?.includeTexture
        ? captureTextureSnapshot(true) || captureTextureSnapshot(false)
        : captureTextureSnapshot(false);

      return {
        ...sessionData,
        cameraState,
        textureUrl,
        ...(options?.includeSavedAt ? { savedAt: Date.now() } : {}),
      };
    },
    [sessionData, captureTextureSnapshot],
  );

  const {
    saveNow,
    getSavedSession,
    clearSession,
    hasUnsavedChanges,
    isSaving,
    lastSaved,
    error: autoSaveError,
  } = useSessionAutoSave({
    sessionData,
    storageKey: `${userId}_${uploadedModel?.url || "none"}`,
    interval: 1000,
    onSave: async (data) => {
      // Save to localStorage
      try {
        const fullSnapshot = buildFullSessionSnapshot({
          includeTexture: layers.length > 0 || isUVEditorOpen,
          includeSavedAt: true,
        });
        localStorage.setItem("studio_session", JSON.stringify(fullSnapshot));
        console.log("Auto-saving session...", data);
      } catch (err) {
        console.error("Failed to save session:", err);
      }
    },
  });

  const [recoveredSession, setRecoveredSession] = useState<any>(null);
  const hasRecoveredRef = useRef(false);

  // Load saved session on mount - show recovery dialog (only when idle)
  useEffect(() => {
    // If a design is being loaded via query, or a model/design is already active, skip recovery
    if (searchParams.get("design")) return;
    if (uploadedModel || activeDesignId) {
      setRecoveredSession(null);
      hasRecoveredRef.current = true;
      return;
    }
    if (hasRecoveredRef.current) return;

    try {
      // Try localStorage first
      const localSaved = localStorage.getItem("studio_session");
      if (localSaved) {
        const parsed = JSON.parse(localSaved);
        setRecoveredSession(parsed);
        hasRecoveredRef.current = true;
        return;
      }
    } catch (err) {
      console.error("Failed to restore session:", err);
    }

    // Fallback to useSessionAutoSave
    const saved = getSavedSession();
    if (saved) {
      setRecoveredSession(saved);
      hasRecoveredRef.current = true;
    }
  }, [getSavedSession, searchParams, uploadedModel, activeDesignId]);

  // Offline/Online detection - only show modal once per transition
  useEffect(() => {
    if (!isOnline && !hasShownOfflineRef.current) {
      // Just went offline
      setShowOfflineWarning(true);
      hasShownOfflineRef.current = true;
      hasShownOnlineRef.current = false; // Reset online flag
    } else if (isOnline && hasShownOfflineRef.current && !hasShownOnlineRef.current) {
      // Just came back online after being offline
      setShowOnlineWarning(true);
      hasShownOnlineRef.current = true;
      hasShownOfflineRef.current = false; // Reset offline flag
      setTimeout(() => {
        try {
          syncChanges();
        } catch (err) {
          console.error("Sync failed:", err);
        }
      }, 100);
    }
  }, [isOnline]);

  // Auto-save draft when offline
  useEffect(() => {
    try {
      if (!isOnline && uploadedModel) {
        const draftData: DraftData = {
          modelUrl: uploadedModel.url,
          modelName: uploadedModel.name,
          exportSettings: { currentStep, studioMode },
          timestamp: Date.now(),
        };
        saveDraft("current-session", draftData);
      }
    } catch (err) {
      console.error("Draft save error:", err);
    }
  }, [uploadedModel, isOnline, currentStep, studioMode]);

  // Service worker registration
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch((err) => {
          console.error("Service worker registration failed:", err);
        });
    }
  }, []);

  // Theme sync
  const { theme, systemTheme } = useTheme();

  useEffect(() => {
    if (viewerRef.current && !isTryOnActive) {
      const currentTheme = theme === "system" ? systemTheme : theme;
      // UI Colors: #f3f4f6 (Light/Studio) vs #0f172a (Dark)
      const bgColor = backgroundColor ||
        (currentTheme === "dark" ? "#0f172a" : "#f3f4f6");
      viewerRef.current.setBackgroundColor(bgColor);
    }
  }, [theme, systemTheme, isTryOnActive, backgroundColor]);

  const [modelStats, setModelStats] = useState({
    meshes: 0,
    vertices: 0,
    faces: 0,
  });

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB limit

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        alert(`File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit. Please use a smaller model.`);
        return;
      }

      setIsUploading(true);
      setUploadedFile(file);
      setModelStoragePath(null);
      // Explicit file load: clear recovered session and auto-saved data
      try {
        localStorage.removeItem("studio_session");
      } catch {}
      clearSession();
      setRecoveredSession(null);
      hasRecoveredRef.current = true;
      const extension = "." + file.name.split(".").pop()?.toLowerCase();
      const url = URL.createObjectURL(file);
      setTimeout(() => {
        setUploadedModel({ url, name: file.name, extension });
        setActiveDesignId(null);
        setIsUploading(false);
        setCurrentStep(1);
      }, 800);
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
      "model/vnd.usdz": [".usdz"],
    },
    multiple: false,
  });

  const loadSampleModel = (model: Model) => {
    // Explicit sample load: clear any recovered session prompts
    try {
      localStorage.removeItem("studio_session");
    } catch {}
    clearSession();
    setRecoveredSession(null);
    hasRecoveredRef.current = true;
    setUploadedFile(null);
    setModelStoragePath(null);
    setUploadedModel({
      url: model.modelUrl,
      name: model.title,
      extension: "." + (model.format || "glb").toLowerCase(),
    });
    setActiveDesignId(null);
    setCurrentStep(1);
    setShowSamples(false);
    // Add to recent
    addRecentModel({
      id: model.id.toString(),
      name: model.title,
      url: model.modelUrl,
      extension: model.format || "glb",
      thumbnail: model.image,
    });
  };

  // Handlers for new features
  const handleTakeSnapshot = () => {
    const screenshot = viewerRef.current?.captureScreenshot?.();
    if (screenshot) {
      setSnapshots((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          imageUrl: screenshot as any, // assuming it returns a URL or data URI
          label: `Snapshot ${prev.length + 1}`,
          createdAt: new Date(),
        },
      ]);
    }
  };

  // Tool Handlers
  const setTool = (tool: "select" | "pan" | "transform") => {
    setActiveTool(tool);
    viewerRef.current?.setInteraction(tool);
  };

  const handleAddCameraBookmark = () => {
    const state = viewerRef.current?.getCameraState?.();
    if (!state) return;

    const newBookmark: CameraBookmark = {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
      name: `View ${cameraBookmarks.length + 1}`,
      state,
    };

    setCameraBookmarks((prev) => [...prev, newBookmark]);
    setActiveCameraBookmark(newBookmark.id);
  };

  const handleActivateCameraBookmark = (bookmarkId: string) => {
    const bookmark = cameraBookmarks.find((b) => b.id === bookmarkId);
    if (!bookmark) return;

    viewerRef.current?.applyCameraState?.(bookmark.state);
    setActiveCameraBookmark(bookmark.id);
  };

  const toggleFavorite = (modelTitle: string) => {
    setFavorites((prev) =>
      prev.includes(modelTitle)
        ? prev.filter((n) => n !== modelTitle)
        : [...prev, modelTitle],
    );
  };

  const filteredModels = modelsData.filter(
    (m: any) => libraryTab === "all" || favorites.includes(m.title),
  ) as Model[];

  // Get model stats when model loads
  useEffect(() => {
    if (uploadedModel && viewerRef.current) {
      const timer = setTimeout(() => {
        const stats = viewerRef.current?.getStats();
        if (stats) setModelStats(stats);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [uploadedModel]);

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep((p) => p + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep((p) => p - 1);
  };

  const handleRandomModel = () => {
    const allModels = Object.values(modelsData).flat();
    const randomModel = allModels[Math.floor(Math.random() * allModels.length)];
    if (randomModel) {
      loadSampleModel(randomModel as Model);
      setCurrentStep(1);
    }
  };

  const activeDesign = useMemo(
    () => savedDesigns.find((d) => d.id === activeDesignId) || null,
    [savedDesigns, activeDesignId],
  );

  // Persist session immediately with optional overrides to avoid state update races
  const persistSession = useCallback(
    (overrides: any = {}, includeCamera: boolean = true) => {
      try {
        const snapshot = {
          ...sessionData,
          ...overrides,
          ...(includeCamera
            ? { cameraState: viewerRef.current?.getCameraState?.() }
            : {}),
        };
        localStorage.setItem("studio_session", JSON.stringify(snapshot));
      } catch (err) {
        console.error("Failed to persist session immediately:", err);
      }
    },
    [sessionData],
  );

  const handleSaveCurrentDesign = useCallback(async () => {
    if (!uploadedModel) return;
    setDesignSaveState("saving");
    try {
      const uploaded = await uploadLocalModelIfNeeded();
      const resolvedUrl = uploaded.url || uploadedModel.url;
      const resolvedStoragePath = uploaded.storagePath || modelStoragePath || null;
      const resolvedModel = {
        ...uploadedModel,
        url: resolvedUrl,
      };

      const fullSession = buildFullSessionSnapshot({ includeTexture: true });
      const sessionToSave = {
        ...fullSession,
        uploadedModel: resolvedModel,
        modelStoragePath: resolvedStoragePath,
      };
      const saved = await upsertDesign({
        id: activeDesignId || undefined,
        name: activeDesign?.name || uploadedModel.name || "Untitled Project",
        description: activeDesign?.description,
        folder: activeDesign?.folder,
        modelUrl: resolvedStoragePath || resolvedUrl,
        modelName: resolvedModel.name,
        extension: resolvedModel.extension,
        modelStoragePath: resolvedStoragePath || undefined,
        thumbnail: activeDesign?.thumbnail,
        sessionData: sessionToSave,
      });

      if (saved?.id) setActiveDesignId(saved.id);
      try {
        localStorage.setItem(
          "studio_session",
          JSON.stringify({ ...sessionToSave, savedAt: Date.now() }),
        );
      } catch (err) {
        console.error("Failed to persist saved session:", err);
      }
      saveNow();
      setDesignSaveState("saved");
    } catch (err) {
      console.error("Save failed:", err);
      setDesignSaveState("error");
    }
  }, [
    uploadedModel,
    activeDesignId,
    activeDesign,
    upsertDesign,
    saveNow,
    uploadLocalModelIfNeeded,
    modelStoragePath,
    buildFullSessionSnapshot,
  ]);

  const handleOpenSaveDesign = useCallback(() => {
    if (!uploadedModel) {
      alert("Please load a model before saving a design.");
      return;
    }
    if (activeDesignId) {
      handleSaveCurrentDesign();
      return;
    }
    setIsSaveDesignOpen(true);
  }, [uploadedModel, activeDesignId, handleSaveCurrentDesign]);

  useEffect(() => {
    saveClickRef.current = () => {
      if (!uploadedModel) {
        alert("Please load a model before saving a design.");
        return;
      }
      if (activeDesignId) {
        handleSaveCurrentDesign();
        return;
      }
      setIsSaveDesignOpen(true);
    };
  }, [uploadedModel, activeDesignId, handleSaveCurrentDesign]);

  useEffect(() => {
    // Hide Save button on the initial upload step (step 0) or when no model is loaded
    if (!uploadedModel || currentStep === 0) {
      setSaveAction({ visible: false });
      return;
    }

    setSaveAction({
      visible: true,
      label: "Save Project",
      onClick: () => saveClickRef.current(),
      disabled: !uploadedModel,
    });

    return () => {
      setSaveAction({ visible: false });
    };
  }, [setSaveAction, uploadedModel, currentStep]);

  useEffect(() => {
    if (!uploadedModel) {
      setStatus({ visible: false });
      return;
    }

    if (designSaveState === "saving") {
      setStatus({ visible: true, label: "Saving...", tone: "info" });
      return;
    }

    if (designSaveState === "error") {
      setStatus({ visible: true, label: "Save failed", tone: "error" });
      return;
    }

    if (hasUnsavedChanges) {
      setStatus({ visible: true, label: "Unsaved changes", tone: "warning" });
      return;
    }

    setStatus({ visible: true, label: "All changes saved", tone: "success" });
  }, [setStatus, uploadedModel, designSaveState, hasUnsavedChanges]);

  const handleSaveDesign = async (meta: {
    name: string;
    description?: string;
    folder?: string;
  }) => {
    if (!uploadedModel) return;

    setDesignSaveState("saving");
    const uploaded = await uploadLocalModelIfNeeded();
    const resolvedUrl = uploaded.url || uploadedModel.url;
    const resolvedStoragePath = uploaded.storagePath || modelStoragePath || null;
    const resolvedModel = {
      ...uploadedModel,
      url: resolvedUrl,
    };

    const fullSession = buildFullSessionSnapshot({ includeTexture: true });
    const sessionToSave = {
      ...fullSession,
      uploadedModel: resolvedModel,
      modelStoragePath: resolvedStoragePath,
    };
    const saved = await upsertDesign({
      id: activeDesignId || undefined,
      name: meta.name,
      description: meta.description,
      folder: meta.folder,
      modelUrl: resolvedStoragePath || resolvedUrl,
      modelName: resolvedModel.name,
      extension: resolvedModel.extension,
      modelStoragePath: resolvedStoragePath || undefined,
      thumbnail: activeDesign?.thumbnail,
      sessionData: sessionToSave,
    });

    if (saved?.id) setActiveDesignId(saved.id);
    try {
      localStorage.setItem(
        "studio_session",
        JSON.stringify({ ...sessionToSave, savedAt: Date.now() }),
      );
    } catch (err) {
      console.error("Failed to persist saved session:", err);
    }
    setIsSaveDesignOpen(false);
    saveNow();
    setDesignSaveState("saved");
  };

  const clearModel = () => {
    if (uploadedModel) {
      if (uploadedModel.url.startsWith("blob:")) {
        URL.revokeObjectURL(uploadedModel.url);
      }
      setUploadedModel(null);
      setUploadedFile(null);
      setModelStoragePath(null);
      setCurrentStep(0);
      setStudioMode("camera");
      setActiveDesignId(null);
      setModelStats({ meshes: 0, vertices: 0, faces: 0 });
      setLayers([]); // Clear layers when model is cleared
    }
  };

  const handlePresetChange = (presetId: string) => {
    setActivePreset(presetId);
    viewerRef.current?.setPreset(presetId);
  };

  const handleColorChange = (color: string) => {
    setModelColor(color);
    viewerRef.current?.setModelColor(color);
    persistSession({ modelColor: color }, false);
    saveNow();
  };

  const handleLayerEvents = useCallback(
    (
      event: "layer-added" | "layer-removed" | "layer-selected" | "mesh-selected",
      payload: any,
    ) => {
      if (event === "layer-added") {
        setLayers((prev) => [...prev, payload]);
      } else if (event === "layer-removed") {
        setLayers((prev) => prev.filter((l) => l.id !== payload));
      } else if (event === "layer-selected") {
        // Highlight in UI if needed
      } else if (event === "mesh-selected") {
        // Handle part color popup
        if (payload?.meshName) {
          // Get canvas position for the popup - open in bottom right
          const canvas = document.querySelector("canvas");
          if (canvas) {
            setPartColorPopup({
              meshName: payload.meshName,
              currentColor: payload.currentColor || "#ffffff",
            });
          }
        }
      }
    },
    [],
  );

  const handleGifUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && viewerRef.current) {
      const url = URL.createObjectURL(file);
      viewerRef.current.addGifLayer(url);
      // Auto-switch to transform mode so gizmos appear
      setActiveTool("transform");
      viewerRef.current.setInteraction("transform");
    }
  };

  const handleBgChange = (color: string) => {
    setBackgroundColor(color);
    viewerRef.current?.setBackgroundColor(color);
    persistSession({ backgroundColor: color }, false);
    saveNow();
  };

  const setGridVisibility = useCallback((enabled: boolean) => {
    setShowGrid((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleGrid();
      return enabled;
    });
  }, []);

  const setGroundVisibility = useCallback((enabled: boolean) => {
    setShowGround((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleGround();
      return enabled;
    });
  }, []);

  const setAxesVisibility = useCallback((enabled: boolean) => {
    setShowAxes((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleAxes();
      return enabled;
    });
  }, []);

  const setPerspectiveVisibility = useCallback((enabled: boolean) => {
    setIsPerspective((prev) => {
      if (prev !== enabled) viewerRef.current?.togglePerspective();
      return enabled;
    });
  }, []);

  const setMoveGizmo = useCallback((enabled: boolean) => {
    setIsMoveEnabled((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleGizmo("position");
      return enabled;
    });
  }, []);

  const setRotateGizmo = useCallback((enabled: boolean) => {
    setIsRotateEnabled((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleGizmo("rotation");
      return enabled;
    });
  }, []);

  const setScaleGizmo = useCallback((enabled: boolean) => {
    setIsScaleEnabled((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleGizmo("scale");
      return enabled;
    });
  }, []);

  const setAutoRotateEnabled = useCallback((enabled: boolean) => {
    setIsAutoRotating((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleAutoRotate();
      return enabled;
    });
  }, []);

  const setWireframeEnabled = useCallback((enabled: boolean) => {
    setIsWireframe((prev) => {
      if (prev !== enabled) viewerRef.current?.toggleWireframe();
      return enabled;
    });
  }, []);

  // Toggle handlers
  const toggleAutoRotate = () => {
    setAutoRotateEnabled(!isAutoRotating);
  };

  const toggleWireframe = () => {
    setWireframeEnabled(!isWireframe);
  };

  const toggleGrid = () => {
    setGridVisibility(!showGrid);
  };

  const toggleAxes = () => {
    setAxesVisibility(!showAxes);
  };

  const toggleGround = () => {
    setGroundVisibility(!showGround);
  };

  const togglePerspective = () => {
    setPerspectiveVisibility(!isPerspective);
  };

  const setTryOnEnabled = useCallback(
    (enabled: boolean) => {
      setIsTryOnActive(enabled);
      if (viewerRef.current) {
        viewerRef.current.setTransparentBackground(enabled);
      }

      if (enabled) {
        setAxesVisibility(false);
        setGridVisibility(false);
        setGroundVisibility(false);
        setStudioMode("camera");
        setIsFullscreen(true);
      }
    },
    [setAxesVisibility, setGridVisibility, setGroundVisibility],
  );

  const setUVEditorEnabled = useCallback(
    (enabled: boolean) => {
      setIsUVEditorOpen(enabled);
      if (enabled && uvEditorContainerRef.current && viewerRef.current) {
        viewerRef.current.attachKonvaTo(uvEditorContainerRef.current);
      }
    },
    [],
  );

  const applyLightingPreset = useCallback((presetId: string) => {
    const preset = LIGHTING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    setLightingPresetId(presetId);
    setLightIntensity(preset.intensity);
    viewerRef.current?.setLightIntensity(preset.intensity);
    viewerRef.current?.setBackgroundColor(preset.background);
    viewerRef.current?.setEnvironment(preset.environment);
    // Align environment preset to match lighting environment for persistence
    const matchedEnv =
      ENVIRONMENT_PRESETS.find(
        (p) => p.environment === preset.environment && p.background === preset.background,
      ) || ENVIRONMENT_PRESETS.find((p) => p.environment === preset.environment);
    if (matchedEnv) {
      setEnvironmentPresetId(matchedEnv.id);
    }
    setEnvironmentCustomId(null);
    // Persist immediately with overrides to avoid race with React state updates
    persistSession(
      {
        lightingPresetId: presetId,
        lightIntensity: preset.intensity,
        backgroundColor: preset.background,
        environmentPresetId: matchedEnv?.id || environmentPresetId,
        environmentCustomId: null,
      },
      true,
    );
    // Also trigger autosave flow
    saveNow();
  }, [persistSession, saveNow, environmentPresetId]);

  const applyEnvironmentPreset = useCallback(
    (presetId: string) => {
      const preset = ENVIRONMENT_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;

      setEnvironmentPresetId(presetId);
      setGroundVariant(preset.ground as "grid" | "plane" | "none");

      if (preset.ground === "grid") {
        setGridVisibility(true);
        setGroundVisibility(false);
      } else if (preset.ground === "plane") {
        setGroundVisibility(true);
        setGridVisibility(false);
      } else {
        setGroundVisibility(false);
        setGridVisibility(false);
      }

      viewerRef.current?.setBackgroundColor(preset.background);
      viewerRef.current?.setEnvironment(preset.environment);
      // Persist immediately with overrides to avoid race with React state updates
      persistSession(
        {
          environmentPresetId: presetId,
          groundVariant: preset.ground,
          showGrid: preset.ground === "grid",
          showGround: preset.ground === "plane",
          backgroundColor: preset.background,
          environmentCustomId: null,
        },
        true,
      );
      // Also trigger autosave flow
      saveNow();
    },
    [setGridVisibility, setGroundVisibility, persistSession, saveNow],
  );

  const applySessionData = useCallback(
    (data: any) => {
      if (!data) return;

      const resolvedUploadedModel = data.uploadedModel || uploadedModel;

      if (data.uploadedModel) setUploadedModel(data.uploadedModel);
      if (data.currentStep !== undefined) setCurrentStep(data.currentStep);
      if (data.layers) setLayers(data.layers);
      if (data.annotations) setAnnotations(data.annotations);
      if (data.measurements) setMeasurements(data.measurements);
      if (data.studioMode) setStudioMode(data.studioMode);
      if (data.activePreset) setActivePreset(data.activePreset);
      if (data.cameraBookmarks) setCameraBookmarks(data.cameraBookmarks);
      if (data.activeCameraBookmark) setActiveCameraBookmark(data.activeCameraBookmark);
      if (data.isFullscreen !== undefined) setIsFullscreen(data.isFullscreen);
      if (data.showSamples !== undefined) setShowSamples(data.showSamples);
      if (data.isSidebarOpen !== undefined) setIsSidebarOpen(data.isSidebarOpen);
      if (data.activeTool) setActiveTool(data.activeTool);
      if (data.deviceMode) setDeviceMode(data.deviceMode);
      if (data.isLibraryOpen !== undefined) setIsLibraryOpen(data.isLibraryOpen);
      if (data.isSettingsOpen !== undefined) setIsSettingsOpen(data.isSettingsOpen);
      if (data.isHelpOpen !== undefined) setIsHelpOpen(data.isHelpOpen);
      if (data.favorites) setFavorites(data.favorites);
      if (data.isUVEditorOpen !== undefined) setIsUVEditorOpen(data.isUVEditorOpen);
      if (data.libraryTab) setLibraryTab(data.libraryTab);
      if (data.isTryOnActive !== undefined) setIsTryOnActive(data.isTryOnActive);
      if (data.isQuickActionsOpen !== undefined) setIsQuickActionsOpen(data.isQuickActionsOpen);
      if (data.isShortcutsOpen !== undefined) setIsShortcutsOpen(data.isShortcutsOpen);
      if (data.isRecentModelsOpen !== undefined) setIsRecentModelsOpen(data.isRecentModelsOpen);
      if (data.isLayerPanelOpen !== undefined) setIsLayerPanelOpen(data.isLayerPanelOpen);
      if (data.isAnnotationToolOpen !== undefined) setIsAnnotationToolOpen(data.isAnnotationToolOpen);
      if (data.isMeasurementToolOpen !== undefined) setIsMeasurementToolOpen(data.isMeasurementToolOpen);
      if (data.isSnapshotComparatorOpen !== undefined) setIsSnapshotComparatorOpen(data.isSnapshotComparatorOpen);
      if (data.isARQRCodeOpen !== undefined) setIsARQRCodeOpen(data.isARQRCodeOpen);
      if (data.isScenePresetsOpen !== undefined) setIsScenePresetsOpen(data.isScenePresetsOpen);
      if (data.isAnimationTimelineOpen !== undefined) setIsAnimationTimelineOpen(data.isAnimationTimelineOpen);
      if (data.isAITextureOpen !== undefined) setIsAITextureOpen(data.isAITextureOpen);
      if (data.isExportPanelOpen !== undefined) setIsExportPanelOpen(data.isExportPanelOpen);
      if (data.isHDRILibraryOpen !== undefined) setIsHDRILibraryOpen(data.isHDRILibraryOpen);
      if (data.isBatchRenderOpen !== undefined) setIsBatchRenderOpen(data.isBatchRenderOpen);
      if (data.isMaterialPresetsOpen !== undefined) setIsMaterialPresetsOpen(data.isMaterialPresetsOpen);
      if (data.isLightingPresetsOpen !== undefined) setIsLightingPresetsOpen(data.isLightingPresetsOpen);
      if (data.isCameraAnimationOpen !== undefined) setIsCameraAnimationOpen(data.isCameraAnimationOpen);
      if (data.isAnalyticsOpen !== undefined) setIsAnalyticsOpen(data.isAnalyticsOpen);
      if (data.isCollaborationOpen !== undefined) setIsCollaborationOpen(data.isCollaborationOpen);
      if (data.selectedAnnotationId !== undefined) setSelectedAnnotationId(data.selectedAnnotationId);
      if (data.isAddingAnnotation !== undefined) setIsAddingAnnotation(data.isAddingAnnotation);
      if (data.snapshots) setSnapshots(data.snapshots);
      if (data.animationTracks) setAnimationTracks(data.animationTracks);
      if (data.animationTime !== undefined) setAnimationTime(data.animationTime);
      if (data.isAnimationPlaying !== undefined) setIsAnimationPlaying(data.isAnimationPlaying);
      if (data.scenePresets) setScenePresets(data.scenePresets);
      if (data.materialProperties) setMaterialProperties(data.materialProperties);
      if (data.environmentCustomId !== undefined) setEnvironmentCustomId(data.environmentCustomId);
      if (data.modelStoragePath !== undefined) setModelStoragePath(data.modelStoragePath);
      if (!data.modelStoragePath && data.uploadedModel?.url?.startsWith("idb:")) {
        setModelStoragePath(data.uploadedModel.url);
      }
      if (data.partColors) setPartColors(data.partColors);
      if (typeof data.lightTemperature === "number") {
        setLightTemperature(data.lightTemperature);
      }

      // Apply viewer-related state after viewer/model are ready (polling for readiness)
      const applyAfterReady = () => {
        let attempts = 0;
        const maxAttempts = 30; // ~4.5s total
        const interval = 150;

        const tryApply = () => {
          const viewer = viewerRef.current;
          const hasModel = !!(resolvedUploadedModel?.url || uploadedModel?.url);
          const isReady = !!viewer && hasModel && !!viewer.getStats?.();

          if (isReady) {
            if (data.activePreset) handlePresetChange(data.activePreset);

            if (data.environmentCustomId) {
              viewer.setEnvironment?.(data.environmentCustomId);
            } else if (data.environmentPresetId) {
              applyEnvironmentPreset(data.environmentPresetId);
            }
            if (data.lightingPresetId) applyLightingPreset(data.lightingPresetId);
            if (data.lightIntensity !== undefined) {
              setLightIntensity(data.lightIntensity);
              viewer.setLightIntensity?.(data.lightIntensity);
            }
            if (typeof data.lightTemperature === "number") {
              setLightTemperature(data.lightTemperature);
              viewer.setLightTemperature?.(data.lightTemperature);
            }

            if (data.backgroundColor) handleBgChange(data.backgroundColor);
            if (data.modelColor) handleColorChange(data.modelColor);

            if (data.isWireframe !== undefined) setWireframeEnabled(data.isWireframe);
            if (data.showGrid !== undefined) setGridVisibility(data.showGrid);
            if (data.showGround !== undefined) setGroundVisibility(data.showGround);
            if (data.showAxes !== undefined) setAxesVisibility(data.showAxes);
            if (data.isPerspective !== undefined) setPerspectiveVisibility(data.isPerspective);

            if (data.isMoveEnabled !== undefined) setMoveGizmo(data.isMoveEnabled);
            if (data.isRotateEnabled !== undefined) setRotateGizmo(data.isRotateEnabled);
            if (data.isScaleEnabled !== undefined) setScaleGizmo(data.isScaleEnabled);

            if (data.isDoubleSided !== undefined) {
              setIsDoubleSided(data.isDoubleSided);
              viewer.setDoubleSided?.(data.isDoubleSided);
            }

            if (data.groundVariant) setGroundVariant(data.groundVariant);

            if (data.materialProperties) {
              viewer.setMaterialProperties?.(data.materialProperties);
            }

            if (data.textureUrl) {
              viewer.addTextureLayer?.(data.textureUrl);
            }

            if (data.partColors) {
              Object.entries(data.partColors).forEach(([meshName, color]) => {
                if (typeof color === "string") {
                  viewer.setPartColor?.(meshName, color);
                }
              });
            }

            if (data.cameraState) {
              viewer.applyCameraState?.(data.cameraState);
            }

            if (data.activeTool) setTool(data.activeTool);
            if (data.isUVEditorOpen !== undefined) setUVEditorEnabled(data.isUVEditorOpen);
            if (data.isTryOnActive !== undefined) setTryOnEnabled(data.isTryOnActive);
            if (data.isAutoRotating !== undefined) setAutoRotateEnabled(data.isAutoRotating);
          } else if (attempts < maxAttempts) {
            attempts++;
            setTimeout(tryApply, interval);
          }
        };

        tryApply();
      };

      applyAfterReady();
    },
    [
      applyEnvironmentPreset,
      applyLightingPreset,
      handleBgChange,
      handleColorChange,
      handlePresetChange,
      uploadedModel,
      setTool,
      setTryOnEnabled,
      setUVEditorEnabled,
      setAxesVisibility,
      setAutoRotateEnabled,
      setGridVisibility,
      setGroundVisibility,
      setMoveGizmo,
      setPerspectiveVisibility,
      setRotateGizmo,
      setScaleGizmo,
      setWireframeEnabled,
      setLightTemperature,
      setPartColors,
      setModelStoragePath,
    ],
  );

  const handleLoadDesign = useCallback((design: SavedDesign) => {
    try {
      localStorage.removeItem("studio_session");
    } catch (err) {
      console.error("Failed to clear saved session:", err);
    }
    clearSession();
    setRecoveredSession(null);
    hasRecoveredRef.current = true;
    setActiveDesignId(design.id);

    const fallbackModel = {
      url: design.modelUrl,
      name: design.modelName,
      extension: design.extension,
    };

    const inferredStoragePath =
      design.modelStoragePath ||
      design.sessionData?.modelStoragePath ||
      (design.modelUrl?.startsWith("idb:") ? design.modelUrl : null);

    const baseSession = {
      ...design.sessionData,
      uploadedModel: design.sessionData?.uploadedModel || fallbackModel,
      modelStoragePath: inferredStoragePath,
    };

    if (baseSession.modelStoragePath) {
      void resolveModelFromStorage(baseSession.modelStoragePath)
        .then((resolved) => {
          applySessionData({
            ...baseSession,
            uploadedModel: {
              ...fallbackModel,
              url: resolved.url,
              name: resolved.name || fallbackModel.name,
              extension: resolved.extension || fallbackModel.extension,
            },
          });
        })
        .catch((err) => {
          console.error("Failed to load model from storage:", err);
          applySessionData(baseSession);
        });
      return;
    }

    applySessionData(baseSession);
  }, [applySessionData, clearSession, resolveModelFromStorage]);


  useEffect(() => {
    const designId = searchParams.get("design");
    if (!designId) return;
    if (loadedDesignRef.current === designId) return;

    // First, try to find in already-loaded designs
    const design = savedDesigns.find((d) => d.id === designId);
    if (design) {
      handleLoadDesign(design);
      loadedDesignRef.current = designId;
      return;
    }

    // If not found in savedDesigns (may not be loaded yet), fetch from Firestore directly
    const fetchDesignFromFirestore = async () => {
      try {
        const designRef = doc(db, "designs", designId);
        const designSnap = await getDoc(designRef);
        
        if (designSnap.exists()) {
          const data = designSnap.data() as any;
          const createdAt = data.createdAt?.toMillis
            ? data.createdAt.toMillis()
            : data.createdAt || Date.now();
          const updatedAt = data.updatedAt?.toMillis
            ? data.updatedAt.toMillis()
            : data.updatedAt || Date.now();

          const designData: SavedDesign = {
            id: designSnap.id,
            name: data.name,
            description: data.description,
            folder: data.folder,
            modelUrl: data.modelUrl,
            modelName: data.modelName,
            extension: data.extension,
            modelStoragePath: data.modelStoragePath,
            thumbnail: data.thumbnail,
            sessionData: data.sessionData,
            sortIndex: typeof data.sortIndex === "number" ? data.sortIndex : undefined,
            createdAt,
            updatedAt,
          };
          
          handleLoadDesign(designData);
          loadedDesignRef.current = designId;
        }
      } catch (err) {
        console.error("Failed to load design from Firestore:", err);
      }
    };

    // If savedDesigns is empty, try fetching from Firestore
    if (savedDesigns.length === 0) {
      fetchDesignFromFirestore();
    }
  }, [searchParams, savedDesigns, handleLoadDesign]);

  // Decorate Handlers
  const imageInputRef = useRef<HTMLInputElement>(null);
  const gifInputRef = useRef<HTMLInputElement>(null);
  const handleToggleUVEditor = () => {
    const newState = !isUVEditorOpen;
    setIsUVEditorOpen(newState);
    if (newState && uvEditorContainerRef.current && viewerRef.current) {
      viewerRef.current.attachKonvaTo(uvEditorContainerRef.current);
    }
  };

  const handleDownloadUvMap = () => {
    const url = viewerRef.current?.getModelTextureUrl?.({
      forceGenerate: true,
    });

    if (!url) {
      console.warn("No UV map available to download");
      return;
    }

    // Convert data URL to Blob for more reliable downloads
    const parts = url.split(",");
    const base64 = parts[1];
    const mimeMatch = parts[0].match(/data:(.*?);base64/);
    const mime = mimeMatch?.[1] || "image/png";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "uv-map.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && viewerRef.current) {
      const url = URL.createObjectURL(file);
      viewerRef.current.addImageLayer(url);
      // Auto-switch to transform mode so gizmos appear
      setActiveTool("transform");
      viewerRef.current.setInteraction("transform");
    }
  };

  const handleAddText = () => {
    const text = prompt("Enter text to add:");
    if (text && viewerRef.current) {
      const color =
        prompt("Enter text color (hex or name):", "black") || "black";
      viewerRef.current.addTextLayer(text, color);
      // Auto-switch to transform mode so gizmos appear
      setActiveTool("transform");
      viewerRef.current.setInteraction("transform");
    }
  };

  // Virtual Try-On Handler
  const handlePoseUpdate = useCallback(
    (data: { x: number; y: number; scale: number; rotation: number }) => {
      if (viewerRef.current) {
        viewerRef.current.setMeshPosition(data.x, data.y, 0); // Z is 0 or modulated?
        viewerRef.current.setMeshScaling(data.scale, data.scale, data.scale);
        // viewerRef.current.setMeshRotation(0, 0, data.rotation); // Maybe?
      }
    },
    [],
  );

  const toggleTryOn = () => {
    setTryOnEnabled(!isTryOnActive);
  };

  const quickActions = createQuickActions({
    onUpload: () => setCurrentStep(0),
    onLibrary: () => setIsLibraryOpen(true),
    onScreenshot: () => viewerRef.current?.captureScreenshot(),
    onExport: () => setIsExportPanelOpen(true),
    onShare: () => setIsARQRCodeOpen(true),
    onReset: () => viewerRef.current?.setPreset(activePreset),
    onToggleGrid: toggleGrid,
    onToggleAxes: toggleAxes,
    onToggleGround: toggleGround,
    onToggleAutoRotate: toggleAutoRotate,
    onZoomIn: () => viewerRef.current?.setLightIntensity(lightIntensity + 0.1),
    onZoomOut: () => viewerRef.current?.setLightIntensity(lightIntensity - 0.1),
    onAddText: () => viewerRef.current?.addTextLayer?.("New Text"),
    onAddImage: () => imageInputRef.current?.click(),
    onUVEditor: handleToggleUVEditor,
    onShortcuts: () => setIsShortcutsOpen(true),
  });

  return (
    <div
      className={cn(
        "flex flex-col bg-muted/30 dark:bg-background transition-all",
        isFullscreen ? "fixed inset-0 z-50" : "h-[calc(100vh-3rem)]",
      )}
    >
      {/* Offline/Online Warnings */}
      <OfflineWarning
        isOpen={showOfflineWarning}
        onClose={() => setShowOfflineWarning(false)}
        type="offline"
      />
      <OfflineWarning
        isOpen={showOnlineWarning}
        onClose={() => setShowOnlineWarning(false)}
        type="online"
      />

      {/* Library Modal - Mobile Responsive */}
      <AnimatePresence>
        {isLibraryOpen && (
          <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl h-[90vh] sm:h-[80vh] bg-background border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-2 sm:p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-sm sm:text-xl font-bold flex items-center gap-2">
                  <Boxes className="w-4 h-4 sm:w-5 sm:h-5" /> Model Library
                </h2>
                <div className="flex gap-2">
                  {/* Add any secondary actions here if needed */}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsLibraryOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="p-4 border-b border-border flex gap-4 items-center justify-end">
                <div className="flex bg-muted/50 rounded-xl p-1 border border-border/50">
                  <button
                    onClick={() => setLibraryTab("all")}
                    className={cn(
                      "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      libraryTab === "all"
                        ? "bg-background shadow-md text-foreground scale-[1.02]"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    All Models
                  </button>
                  <button
                    onClick={() => setLibraryTab("favorites")}
                    className={cn(
                      "px-4 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      libraryTab === "favorites"
                        ? "bg-background shadow-md text-foreground scale-[1.02]"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Favorites ({favorites.length})
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <ThumbnailGrid
                  models={filteredModels}
                  favorites={favorites}
                  onToggleFavorite={toggleFavorite}
                  onSelect={(model) => {
                    loadSampleModel(model);
                    setIsLibraryOpen(false);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Canvas Area with Sidebars */}
      <PanelGroup direction="vertical" className="flex-1 h-full">
        <Panel defaultSize={85}>
          <PanelGroup direction="horizontal" className="h-full w-full">
            {/* SINGLE SIDEBAR */}
            <AnimatePresence>
              {uploadedModel && isSidebarOpen && (
                <>
                  <Panel
                    defaultSize={15}
                    minSize={12}
                    maxSize={25}
                    order={1}
                    className="transition-[width] duration-300 ease-in-out"
                  >
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -20, opacity: 0 }}
                      className="h-full w-full bg-background/95 backdrop-blur-xl border-r border-border/30 flex flex-col z-40 overflow-hidden"
                    >
                      {/* Sidebar Header - Compact */}
                      <div className="flex items-center justify-between px-1.5 py-1 border-b border-border/20 shrink-0">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Studio</span>
                        <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => setIsSidebarOpen(false)}>
                          <ChevronLeft className="w-2.5 h-2.5" />
                        </Button>
                      </div>
                      {/* Scrollable Content */}
                      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40">
                        {/* === MODEL SECTION === */}
                        <SidebarSection title="Model" icon={Box} defaultOpen={false}>
                          <div className="px-1.5 py-1 text-[10px] text-muted-foreground bg-muted/30 rounded space-y-0.5">
                            <div className="flex justify-between">
                              <span>Meshes:</span>
                              <span className="font-medium text-foreground">{modelStats.meshes}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Vertices:</span>
                              <span className="font-medium text-foreground">{(modelStats.vertices / 1000).toFixed(1)}k</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Faces:</span>
                              <span className="font-medium text-foreground">{(modelStats.faces / 1000).toFixed(1)}k</span>
                            </div>
                          </div>
                          <ToolButton icon={X} label="Remove Model" onClick={clearModel} />
                        </SidebarSection>

                        {/* === DECORATE SECTION === */}
                        <SidebarSection
                          title="Decorate"
                          icon={Palette}
                          defaultOpen={true}
                        >
                          <ToolButton
                            icon={Blend}
                            label="UV Editor"
                            active={isUVEditorOpen}
                            onClick={handleToggleUVEditor}
                          />
                          <ToolButton
                            icon={Type}
                            label="Add Text"
                            onClick={handleAddText}
                          />
                          <ToolButton
                            icon={ImageIcon}
                            label="Add Image"
                            onClick={() => imageInputRef.current?.click()}
                          />
                          <LockedToolButton
                            icon={Sparkles}
                            label="AI Texture"
                            featureId="aiTextures"
                            onClick={() => setIsAITextureOpen(true)}
                          />
                          <ToolButton icon={Circle} label="Add Shape" disabled />
                        </SidebarSection>

                        {/* === TRANSFORM SECTION === */}
                        <SidebarSection title="Transform" icon={Move3D}>
                          <ToolButton
                            icon={MousePointer2}
                            label="Select"
                            active={activeTool === "select"}
                            onClick={() => setTool("select")}
                          />
                          <ToolButton
                            icon={Hand}
                            label="Pan View"
                            active={activeTool === "pan"}
                            onClick={() => setTool("pan")}
                          />

                          <ToolDivider />

                          <ToolSwitch
                            icon={Move3D}
                            label="Move Gizmo"
                            checked={isMoveEnabled}
                            onCheckedChange={(c) => {
                              setMoveGizmo(c);
                              persistSession({ isMoveEnabled: c }, false);
                              saveNow();
                            }}
                          />
                          <ToolSwitch
                            icon={RotateCw}
                            label="Rotate Gizmo"
                            checked={isRotateEnabled}
                            onCheckedChange={(c) => {
                              setRotateGizmo(c);
                              persistSession({ isRotateEnabled: c }, false);
                              saveNow();
                            }}
                          />
                          <ToolSwitch
                            icon={Maximize2}
                            label="Scale Gizmo"
                            checked={isScaleEnabled}
                            onCheckedChange={(c) => {
                              setScaleGizmo(c);
                              persistSession({ isScaleEnabled: c }, false);
                              saveNow();
                            }}
                          />
                        </SidebarSection>

                        {/* === APPEARANCE SECTION === */}
                        <SidebarSection title="Appearance" icon={Sparkles}>
                          <LockedToolButton
                            icon={Palette}
                            label="Materials"
                            featureId="aiTextures"
                            onClick={() => setIsMaterialPresetsOpen(true)}
                          />
                          <ToolDivider />
                          <ToolSwitch
                            icon={Cuboid}
                            label="Perspective View"
                            checked={isPerspective}
                            onCheckedChange={(c) => {
                              setIsPerspective(c);
                              viewerRef.current?.togglePerspective();
                              persistSession({ isPerspective: c }, false);
                              saveNow();
                            }}
                          />
                          <ToolSwitch
                            icon={Workflow}
                            label="Wireframe Mode"
                            checked={isWireframe}
                            onCheckedChange={(c) => {
                              setIsWireframe(c);
                              viewerRef.current?.toggleWireframe();
                              persistSession({ isWireframe: c }, false);
                              saveNow();
                            }}
                          />
                          <ToolSwitch
                            icon={Layers}
                            label="Double Sided"
                            checked={isDoubleSided}
                            onCheckedChange={(c) => {
                              setIsDoubleSided(c);
                              viewerRef.current?.setDoubleSided(c);
                              persistSession({ isDoubleSided: c }, false);
                              saveNow();
                            }}
                          />
                        </SidebarSection>

                        {/* === LIGHTING & ENVIRONMENT === */}
                        <SidebarSection title="Lighting & Env" icon={Sun}>
                          <div className="grid grid-cols-2 gap-2 mb-2">
                            <LockedToolButton
                              icon={Sunrise}
                              label="HDRI Library"
                              featureId="hdriLibrary"
                              onClick={() => setIsHDRILibraryOpen(true)}
                            />
                            <LockedToolButton
                              icon={Lightbulb}
                              label="Light Presets"
                              featureId="hdriLibrary"
                              onClick={() => setIsLightingPresetsOpen(true)}
                            />
                          </div>
                          {/* Lighting Presets */}
                          <div className="grid grid-cols-2 gap-2 px-1 mb-2">
                            {LIGHTING_PRESETS.map((preset) => (
                              <button
                                key={preset.id}
                                onClick={() => applyLightingPreset(preset.id)}
                                className={cn(
                                  "flex items-center gap-2 px-2 py-1.5 rounded-md border text-[10px] transition-colors",
                                  lightingPresetId === preset.id
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "hover:bg-muted border-border",
                                )}
                              >
                                <Sun className="w-3 h-3" />
                                <span>{preset.label}</span>
                              </button>
                            ))}
                          </div>

                          <div className="flex flex-col gap-2 px-1 mb-2">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
                              Intensity
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  const newInt = Math.max(0.1, lightIntensity - 0.1);
                                  setLightIntensity(newInt);
                                  viewerRef.current?.setLightIntensity(newInt);
                                  persistSession({ lightIntensity: newInt }, false);
                                  saveNow();
                                }}
                                className="p-1 hover:bg-muted rounded border border-border"
                              >
                                <ZoomOut className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono w-8 text-center">
                                {lightIntensity.toFixed(1)}
                              </span>
                              <button
                                onClick={() => {
                                  const newInt = Math.min(3, lightIntensity + 0.1);
                                  setLightIntensity(newInt);
                                  viewerRef.current?.setLightIntensity(newInt);
                                  persistSession({ lightIntensity: newInt }, false);
                                  saveNow();
                                }}
                                className="p-1 hover:bg-muted rounded border border-border"
                              >
                                <ZoomIn className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <ToolDivider />

                          {/* Environment Presets */}
                          <div className="grid grid-cols-2 gap-2 px-1 mb-2 mt-2">
                            {ENVIRONMENT_PRESETS.map((preset) => (
                              <button
                                key={preset.id}
                                onClick={() =>
                                  applyEnvironmentPreset(preset.id)
                                }
                                className={cn(
                                  "flex items-center gap-2 px-2 py-1.5 rounded-md border text-[10px] transition-colors",
                                  environmentPresetId === preset.id
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "hover:bg-muted border-border",
                                )}
                              >
                                <Sun className="w-3 h-3" />
                                <span>{preset.label}</span>
                              </button>
                            ))}
                          </div>

                          <ToolDivider />

                          <div className="flex flex-col gap-2 mt-2 px-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
                              Grounding
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {["grid", "plane", "none"].map((mode) => (
                                <button
                                  key={mode}
                                  onClick={() => {
                                    setGroundVariant(
                                      mode as "grid" | "plane" | "none",
                                    );
                                    if (mode === "grid") {
                                      setGridVisibility(true);
                                      setGroundVisibility(false);
                                    } else if (mode === "plane") {
                                      setGroundVisibility(true);
                                      setGridVisibility(false);
                                    } else {
                                      setGroundVisibility(false);
                                      setGridVisibility(false);
                                    }
                                    persistSession(
                                      {
                                        groundVariant: mode,
                                        showGrid: mode === "grid",
                                        showGround: mode === "plane",
                                      },
                                      false,
                                    );
                                    saveNow();
                                  }}
                                  className={cn(
                                    "px-2 py-1 rounded-md border text-[10px] transition-colors",
                                    groundVariant === mode
                                      ? "bg-primary text-primary-foreground border-primary"
                                      : "hover:bg-muted border-border",
                                  )}
                                >
                                  {mode === "grid" && "Grid"}
                                  {mode === "plane" && "Ground"}
                                  {mode === "none" && "Off"}
                                </button>
                              ))}
                            </div>
                          </div>
                        </SidebarSection>

                        {/* === CAMERA SECTION === */}
                        <SidebarSection title="Camera" icon={Camera}>
                          <ToolButton
                            icon={ZoomIn}
                            label="Zoom In"
                            onClick={() => viewerRef.current?.zoomIn()}
                          />
                          <ToolButton
                            icon={ZoomOut}
                            label="Zoom Out"
                            onClick={() => viewerRef.current?.zoomOut()}
                          />
                          <ToolButton
                            icon={RotateCcw}
                            label="Reset View"
                            onClick={() => viewerRef.current?.resetView()}
                          />
                          <ToolSwitch
                            icon={isAutoRotating ? Pause : Play}
                            label="Auto Rotate"
                            checked={isAutoRotating}
                            onCheckedChange={(c) => {
                              setIsAutoRotating(c);
                              viewerRef.current?.toggleAutoRotate();
                              persistSession({ isAutoRotating: c }, false);
                              saveNow();
                            }}
                          />
                          <ToolDivider />
                          <ToolButton
                            icon={BookmarkPlus}
                            label="Save Bookmark"
                            onClick={handleAddCameraBookmark}
                          />
                          {cameraBookmarks.length > 0 && (
                            <div className="px-3 py-2 space-y-2">
                              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
                                Bookmarks
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {cameraBookmarks.map((bookmark) => (
                                  <button
                                    key={bookmark.id}
                                    onClick={() =>
                                      handleActivateCameraBookmark(bookmark.id)
                                    }
                                    className={cn(
                                      "px-2 py-1 rounded-md border text-[10px] transition-colors",
                                      activeCameraBookmark === bookmark.id
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "hover:bg-muted text-foreground border-border",
                                    )}
                                  >
                                    <span className="inline-flex items-center gap-1">
                                      <Bookmark className="w-3 h-3" />
                                      {bookmark.name}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </SidebarSection>

                        {/* === VIEW SECTION === */}
                        <SidebarSection title="Frame" icon={Eye} defaultOpen={false}>
                          <ToolButton
                            icon={Focus}
                            label="Frame Model"
                            onClick={() => viewerRef.current?.frameModel()}
                          />
                          <ToolButton
                            icon={Crosshair}
                            label="Center View"
                            onClick={() => viewerRef.current?.resetView()}
                          />
                          <ToolSwitch
                            icon={isFullscreen ? Minimize2 : Maximize2}
                            label={
                              isFullscreen
                                ? "Exit Fullscreen"
                                : "Enter Fullscreen"
                            }
                            checked={isFullscreen}
                            onCheckedChange={(c) => setIsFullscreen(c)}
                          />
                        </SidebarSection>

                        {/* === EXPORT SECTION === */}
                        <SidebarSection title="Export" icon={Share2}>
                          <div className="px-3 py-1">
                            <ARPreview
                              modelUrl={uploadedModel?.url}
                              modelName={uploadedModel?.name}
                              size="sm"
                              variant="ghost"
                              className="w-full justify-start h-8 text-xs font-medium"
                            />
                          </div>
                          <ToolDivider />
                          <ToolButton
                            icon={Download}
                            label="Screenshot"
                            onClick={() =>
                              viewerRef.current?.captureScreenshot()
                            }
                          />
                          <LockedToolButton
                            icon={Download}
                            label="Pro Export"
                            featureId="export4K"
                            onClick={() => setIsExportPanelOpen(true)}
                          />
                          <LockedToolButton
                            icon={Video}
                            label="Record 360°"
                            featureId="videoExport"
                            onClick={() => setIsCameraAnimationOpen(true)}
                          />
                          <LockedToolButton
                            icon={Layers}
                            label="Batch Render"
                            featureId="batchRender"
                            onClick={() => setIsBatchRenderOpen(true)}
                          />
                          <ToolButton icon={Share2} label="Share" onClick={() => setIsCollaborationOpen(true)} />
                        </SidebarSection>

                        {/* === MANAGE SECTION === */}
                        <SidebarSection title="Manage" icon={Building}>
                          <LockedToolButton
                            icon={BarChart3}
                            label="Analytics"
                            featureId="apiAccess"
                            onClick={() => setIsAnalyticsOpen(true)}
                          />
                          <LockedToolButton
                            icon={UsersIcon}
                            label="Collaborate"
                            featureId="collaboration"
                            onClick={() => setIsCollaborationOpen(true)}
                          />
                        </SidebarSection>

                        {/* === DEVICE SIMULATION === */}
                        <SidebarSection
                          title="Preview"
                          icon={Monitor}
                          defaultOpen={false}
                        >
                          <ToolButton
                            icon={Monitor}
                            label="Desktop"
                            active={deviceMode === "desktop"}
                            onClick={() => setDeviceMode("desktop")}
                          />
                          <ToolButton
                            icon={Tablet}
                            label="Tablet"
                            active={deviceMode === "tablet"}
                            onClick={() => setDeviceMode("tablet")}
                          />
                          <ToolButton
                            icon={Smartphone}
                            label="Mobile"
                            active={deviceMode === "mobile"}
                            onClick={() => setDeviceMode("mobile")}
                          />
                        </SidebarSection>

                        {/* === HISTORY SECTION === */}
                        <SidebarSection
                          title="History"
                          icon={History}
                          defaultOpen={false}
                        >
                          <ToolButton icon={Undo} label="Undo" disabled />
                          <ToolButton icon={Redo} label="Redo" disabled />
                        </SidebarSection>

                        {/* === LIBRARY SECTION === */}
                        <SidebarSection title="Library" icon={FolderOpen}>
                          <ToolButton
                            icon={Boxes}
                            label="Browse"
                            onClick={() => setIsLibraryOpen(true)}
                          />
                          <ToolButton
                            icon={Star}
                            label="Favorites"
                            onClick={() => {
                              setLibraryTab("favorites");
                              setIsLibraryOpen(true);
                            }}
                          />
                        </SidebarSection>

                      </div>

                      {/* Fixed Bottom Footer - Enhanced */}
                      <div className="p-2 border-t border-border/40 bg-muted/20 flex items-center gap-1">
                        <ToolButton
                          icon={Settings}
                          label="Preferences"
                          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                        />
                        <ToolButton
                          icon={KeyboardIcon}
                          label="Shortcuts"
                          onClick={() => setIsShortcutsOpen(true)}
                        />
                        <ToolButton
                          icon={HelpCircle}
                          label="Help"
                          onClick={() => setIsHelpOpen(true)}
                        />
                      </div>
                    </motion.div>
                  </Panel>
                  <PanelResizeHandle className="w-1 bg-border/50 hover:bg-primary/50 transition-colors z-50" />
                </>
              )}
            </AnimatePresence>

            {/* Main Viewer Area (Device Preview) */}
            <Panel defaultSize={60} order={2}>
              <div className="relative h-full w-full bg-muted/10 flex items-center justify-center p-4 overflow-hidden">

                {/* Sidebar Toggle */}
                {!isSidebarOpen && uploadedModel && (
                  <div className="absolute top-4 left-4 z-20">
                    <Button
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8 rounded-full shadow-md bg-background/80 backdrop-blur-sm border border-border hover:bg-background"
                      onClick={() => setIsSidebarOpen(true)}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {!uploadedModel ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center p-4 overflow-y-auto"
                    >
                      {/* Upload Area - Enhanced */}
                      <div
                        {...getRootProps()}
                        className={cn(
                          "w-full max-w-lg aspect-[4/3] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-8 transition-all duration-300 cursor-pointer group relative overflow-hidden",
                          isDragActive
                            ? "border-primary bg-primary/10 scale-[1.02]"
                            : "border-border/60 hover:border-primary/50 hover:bg-muted/30",
                        )}
                      >
                        <input {...getInputProps()} />
                        
                        {/* Animated Background Pattern */}
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                          <div className="absolute inset-0" style={{
                            backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                            backgroundSize: "24px 24px"
                          }} />
                        </div>

                        {/* Animated 3D Cube Icon */}
                        <motion.div 
                          className="relative w-20 h-20 mb-6"
                          animate={isDragActive ? { scale: [1, 1.1, 1], rotateY: [0, 180, 360] } : { rotateY: [0, 10, -10, 0] }}
                          transition={isDragActive ? { duration: 0.5 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        >
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 shadow-xl flex items-center justify-center border border-primary/20">
                            {isUploading ? (
                              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Box className="w-10 h-10 text-primary" />
                            )}
                          </div>
                          {/* Floating particles */}
                          {isDragActive && (
                            <>
                              <motion.div 
                                className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-primary/60"
                                animate={{ y: [-5, 5, -5], opacity: [0.6, 1, 0.6] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                              />
                              <motion.div 
                                className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-primary/40"
                                animate={{ y: [5, -5, 5], opacity: [0.4, 0.8, 0.4] }}
                                transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
                              />
                            </>
                          )}
                        </motion.div>

                        <h3 className="text-xl font-bold mb-2 text-center">
                          {isUploading ? "Processing your model..." : isDragActive ? "Drop it here!" : "Drop your 3D model"}
                        </h3>
                        <p className="text-sm text-muted-foreground text-center mb-4">
                          or click to browse files
                        </p>

                        {/* Format Badges */}
                        <div className="flex flex-wrap gap-2 justify-center">
                          {["GLB", "GLTF", "OBJ", "STL", "FBX", "USDZ"].map((fmt) => (
                            <span 
                              key={fmt}
                              className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-muted/80 text-muted-foreground border border-border/50"
                            >
                              .{fmt.toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* OR Divider */}
                      <div className="flex items-center gap-4 my-6 w-full max-w-md">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                        <span className="text-xs text-muted-foreground font-semibold uppercase tracking-widest">
                          or try a sample
                        </span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                      </div>

                      {/* Quick Start Featured Models */}
                      <div className="w-full max-w-2xl">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {modelsData.slice(0, 4).map((m, i) => (
                            <motion.button
                              key={m.title}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.1 }}
                              onClick={() => loadSampleModel(m as any)}
                              className="group relative p-3 rounded-xl bg-card/50 border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 text-left overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                              <div className="relative">
                                <div className="w-10 h-10 rounded-lg bg-muted/80 flex items-center justify-center mb-2 group-hover:bg-primary/10 transition-colors">
                                  <Box className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                                <span className="text-xs font-medium block truncate group-hover:text-primary transition-colors">
                                  {m.title}
                                </span>
                                <span className="text-[10px] text-muted-foreground uppercase">
                                  {m.category || "Model"}
                                </span>
                              </div>
                            </motion.button>
                          ))}
                        </div>
                        
                        <div className="text-center mt-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-primary"
                            onClick={() => setIsLibraryOpen(true)}
                          >
                            <Boxes className="w-4 h-4 mr-2" />
                            Browse full library ({modelsData.length}+ models)
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    // DEVICE FRAME
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={cn(
                        "relative shadow-2xl transition-all duration-500 bg-background overflow-hidden flex flex-col",
                        deviceMode === "desktop" &&
                        "w-full h-full rounded-none border-0",
                        deviceMode === "tablet" &&
                        "w-[768px] h-[1024px] max-h-full rounded-[24px] border-8 border-gray-800",
                        deviceMode === "mobile" &&
                        "w-[375px] h-[812px] max-h-full rounded-[40px] border-8 border-gray-800",
                      )}
                    >
                      {/* StatusBar for Mobile/Tablet */}
                      {(deviceMode === "mobile" || deviceMode === "tablet") && (
                        <div className="h-6 w-full bg-gray-800 flex justify-center">
                          <div className="h-4 w-32 bg-black rounded-b-xl" />
                        </div>
                      )}

                      <div className="flex-1 relative">
                        {/* Model Name Badge - Simplified */}
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-background/80 backdrop-blur-xl rounded-full px-4 py-1.5 border border-border/50 shadow-lg pointer-events-none opacity-50 hover:opacity-100 transition-opacity">
                          <Box className="w-3.5 h-3.5 text-primary" />
                          <span className="text-xs font-medium truncate max-w-[200px]">
                            {uploadedModel.name}
                          </span>
                        </div>

                        <BabylonViewer
                          ref={viewerRef}
                          modelUrl={uploadedModel.url}
                          pluginExtension={uploadedModel.extension}
                          className="w-full h-full"
                          autoRotate={false}
                          onEvents={handleLayerEvents}
                        />

                        {/* Virtual Try-On Layer (Behind Viewer) */}
                        {isTryOnActive && (
                          <div className="absolute inset-0 -z-10 pointer-events-none">
                            <VirtualTryOn onPoseUpdate={handlePoseUpdate} />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* UV Editor Panel */}
                <AnimatePresence>
                  {isUVEditorOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="absolute bottom-4 left-4 z-30 w-96 h-96 sm:w-[520px] sm:h-[520px] bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                    >
                      <div className="p-2 border-b border-border flex items-center justify-between bg-muted/30">
                        <div className="flex items-center gap-2">
                          <Blend className="w-4 h-4 text-primary" />
                          <h3 className="text-sm font-semibold">
                            UV Texture Editor
                          </h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={handleAddText}
                                >
                                  <Type className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Add Text</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => imageInputRef.current?.click()}
                                >
                                  <ImageIcon className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Add Image</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() =>
                                    viewerRef.current?.attachKonvaTo(
                                      uvEditorContainerRef.current,
                                    )
                                  }
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Refresh Texture</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider delayDuration={100}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={handleDownloadUvMap}
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Export UV Map</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <div className="w-px h-5 bg-border mx-1" />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={handleToggleUVEditor}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div
                        className="flex-1 overflow-auto relative"
                        style={{
                          backgroundImage:
                            "linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)",
                          backgroundSize: "20px 20px",
                          backgroundPosition:
                            "0 0, 0 10px, 10px -10px, -10px 0px",
                        }}
                      >
                        <div
                          ref={uvEditorContainerRef}
                          className="w-full h-full"
                          style={{ minHeight: "340px" }}
                        />
                      </div>
                      <div className="p-2 border-t border-border flex items-center gap-2 justify-between text-xs bg-muted/30">
                        <span className="text-muted-foreground">
                          Drag elements to reposition • Changes apply to 3D
                          model
                        </span>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <span>1024 × 1024</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* AI Texture Panel */}
                <AnimatePresence>
                  {isAITextureOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <AITexturePanel
                        onApplyTexture={(url) => {
                          // TODO: Implement applyTexture in BabylonViewerRef
                          console.log("Apply texture:", url);
                          setIsAITextureOpen(false);
                        }}
                        onClose={() => setIsAITextureOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Export Panel */}
                <AnimatePresence>
                  {isExportPanelOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <ExportPanel
                        onExportScreenshot={(quality) => {
                          viewerRef.current?.captureScreenshot?.();
                          setIsExportPanelOpen(false);
                        }}
                        onExportVideo={(quality) => {
                          // Placeholder for video export
                          console.log("Export video:", quality);
                          setIsExportPanelOpen(false);
                        }}
                        onClose={() => setIsExportPanelOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* HDRI Library Panel */}
                <AnimatePresence>
                  {isHDRILibraryOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <HDRILibraryPanel
                        onSelectHDRI={(hdriId) => {
                          // Apply HDRI environment to viewer and persist selection
                          viewerRef.current?.setEnvironment?.(hdriId);
                          setEnvironmentCustomId(hdriId);
                          setIsHDRILibraryOpen(false);
                        }}
                        onClose={() => setIsHDRILibraryOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Batch Render Panel */}
                <AnimatePresence>
                  {isBatchRenderOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
                    >
                      <BatchRenderPanel
                        onClose={() => setIsBatchRenderOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Material Presets Panel */}
                <AnimatePresence>
                  {isMaterialPresetsOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <MaterialPresetsPanel
                        onApplyMaterial={(preset) => {
                          // Apply and persist material color and properties
                          viewerRef.current?.setModelColor?.(
                            preset.colors.base,
                          );
                          setModelColor(preset.colors.base);
                          viewerRef.current?.setMaterialProperties?.(
                            preset.properties,
                          );
                          setMaterialProperties(preset.properties);
                          persistSession(
                            {
                              modelColor: preset.colors.base,
                              materialProperties: preset.properties,
                            },
                            false,
                          );
                          setIsMaterialPresetsOpen(false);
                        }}
                        onClose={() => setIsMaterialPresetsOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Lighting Presets Panel */}
                <AnimatePresence>
                  {isLightingPresetsOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <LightingPresetsPanel
                        onApplyLighting={(preset) => {
                          // Apply lighting settings to viewer
                          viewerRef.current?.setLightIntensity?.(
                            preset.settings.intensity,
                          );
                          // Apply temperature control to viewer
                          viewerRef.current?.setLightTemperature?.(
                            preset.settings.temperature,
                          );
                          setLightIntensity(preset.settings.intensity);
                          setLightTemperature(preset.settings.temperature);
                          persistSession(
                            {
                              lightIntensity: preset.settings.intensity,
                              lightTemperature: preset.settings.temperature,
                            },
                            false,
                          );
                          setIsLightingPresetsOpen(false);
                        }}
                        onClose={() => setIsLightingPresetsOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Camera Animation Panel */}
                <AnimatePresence>
                  {isCameraAnimationOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <CameraAnimationPanel
                        onPreview={(presetId) => {
                          console.log("Preview animation:", presetId);
                        }}
                        onExport={(presetId, format) => {
                          console.log("Export animation:", presetId, format);
                          setIsCameraAnimationOpen(false);
                        }}
                        onClose={() => setIsCameraAnimationOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Part Color Popup */}
                <AnimatePresence>
                  {partColorPopup && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <PartColorPopup
                        partName={partColorPopup.meshName}
                        currentColor={partColorPopup.currentColor}
                        onColorChange={(color) => {
                          viewerRef.current?.setPartColor?.(
                            partColorPopup.meshName,
                            color,
                          );
                          setPartColors((prev) => {
                            const next = {
                              ...prev,
                              [partColorPopup.meshName]: color,
                            };
                            persistSession({ partColors: next }, false);
                            return next;
                          });
                        }}
                        onClose={() => setPartColorPopup(null)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Analytics Panel */}
                <AnimatePresence>
                  {isAnalyticsOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <AnalyticsPanel
                        onClose={() => setIsAnalyticsOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isAITextureOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <AITexturePanel
                        onClose={() => setIsAITextureOpen(false)}
                        onApplyTexture={(texture) => {
                          viewerRef.current?.addTextureLayer(texture);
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isHDRILibraryOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <HDRILibraryPanel
                        onClose={() => setIsHDRILibraryOpen(false)}
                        onSelectHDRI={(env) => viewerRef.current?.setEnvironment(env)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isMaterialPresetsOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <MaterialPresetsPanel
                        onClose={() => setIsMaterialPresetsOpen(false)}
                        onApplyMaterial={(preset) => {
                          if (viewerRef.current) {
                            viewerRef.current.setMaterialProperties(preset.properties);
                            viewerRef.current.setModelColor(preset.colors.base);
                          }
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isLightingPresetsOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <LightingPresetsPanel
                        onClose={() => setIsLightingPresetsOpen(false)}
                        onApplyLighting={(preset) => {
                          if (viewerRef.current) {
                            viewerRef.current.setLightIntensity(preset.settings.intensity);
                            viewerRef.current.setLightTemperature(preset.settings.temperature);
                          }
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isExportPanelOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <ExportPanel onClose={() => setIsExportPanelOpen(false)} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isCameraAnimationOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <CameraAnimationPanel
                        onClose={() => setIsCameraAnimationOpen(false)}
                        onPreview={(presetId) => {
                          // Trigger preview
                          viewerRef.current?.toggleAutoRotate();
                        }}
                        onExport={(presetId, format) => {
                          viewerRef.current?.recordVideo(5, (url) => {
                            // Download URL
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `video.${format}`;
                            link.click();
                          });
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isBatchRenderOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, x: 300 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 300 }}
                      className="absolute top-0 right-0 h-full w-80 bg-background/95 backdrop-blur-xl border-l border-border/50 z-20 shadow-[-10px_0_30px_-10px_rgba(0,0,0,0.1)]"
                    >
                      <BatchRenderPanel onClose={() => setIsBatchRenderOpen(false)} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isCollaborationOpen && uploadedModel && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-4 right-4 z-30"
                    >
                      <CollaborationPanel
                        onClose={() => setIsCollaborationOpen(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Panel>


          </PanelGroup>
        </Panel>
        {!isMobile && (
          <>
            <PanelResizeHandle className="h-1 bg-border/50 hover:bg-primary/50 transition-colors z-50" />

            {/* Bottom Control Bar - Enhanced with Glassmorphism */}
            <Panel defaultSize={15} minSize={8} maxSize={30}>
              <div className="h-full bg-background/80 backdrop-blur-xl border-t border-border/30 relative z-30 shrink-0 overflow-y-auto shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
                <div className="max-w-6xl mx-auto">
                  {/* Step Indicator - Enhanced */}
                  <div className="flex items-center justify-center py-3 border-b border-border/10">
                    <div className="flex items-center">
                      {STEPS.map((step, i) => (
                        <div key={step.id} className="flex items-center">
                          <button
                            onClick={() => uploadedModel && setCurrentStep(i)}
                            className={cn(
                              "flex items-center gap-2 px-3 py-1.5 rounded-full transition-all",
                              currentStep === i
                                ? "text-foreground bg-primary/10"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                            )}
                          >
                            <span
                              className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all",
                                currentStep > i
                                  ? "bg-primary text-primary-foreground"
                                  : currentStep === i
                                  ? "bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
                                  : "bg-muted text-muted-foreground",
                              )}
                            >
                              {currentStep > i ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                i + 1
                              )}
                            </span>
                            <span className="hidden sm:inline text-xs font-medium">{step.label}</span>
                          </button>
                          {/* Connecting line */}
                          {i < STEPS.length - 1 && (
                            <div className={cn(
                              "w-8 h-0.5 mx-1 rounded-full transition-colors",
                              currentStep > i ? "bg-primary" : "bg-muted"
                            )} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Controls - py instead of fixed height for auto-height */}
                  <div className="py-3 flex items-center justify-between px-4 gap-4">
                    {/* Left: Navigation */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 rounded-full"
                        onClick={prevStep}
                        disabled={currentStep === 0}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 px-3 gap-2 text-muted-foreground hover:text-primary transition-colors"
                        onClick={handleRandomModel}
                      >
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-xs font-semibold">
                          Random Model
                        </span>
                      </Button>
                    </div>

                    {/* Center: Step-specific controls */}
                    <div className="flex-1 flex items-center justify-center overflow-x-auto">
                      <AnimatePresence mode="popLayout">
                        {currentStep === 0 && !uploadedModel && (
                          <motion.div
                            key="info"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-center"
                          >
                            <span className="text-sm text-muted-foreground">
                              Upload a model to start
                            </span>
                          </motion.div>
                        )}

                        {currentStep === 1 && uploadedModel && (
                          <motion.div
                            key="studio-controls"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex flex-col items-center gap-2 w-full max-w-3xl px-2"
                          >
                            {/* Mode Toggles */}
                            <div className="flex bg-muted/50 rounded-lg p-0.5">
                              <button
                                onClick={() => setStudioMode("camera")}
                                className={cn(
                                  "px-3 py-1 rounded-md text-[10px] font-medium transition-all",
                                  studioMode === "camera"
                                    ? "bg-background shadow-sm text-primary"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                              >
                                Camera
                              </button>
                              <button
                                onClick={() => setStudioMode("color")}
                                className={cn(
                                  "px-3 py-1 rounded-md text-[10px] font-medium transition-all",
                                  studioMode === "color"
                                    ? "bg-background shadow-sm text-primary"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                              >
                                Color & Material
                              </button>
                            </div>

                            {studioMode === "camera" ? (
                              <div className="flex items-center gap-1 flex-wrap justify-center">
                                {PRESETS.map((preset) => (
                                  <button
                                    key={preset.id}
                                    onClick={() =>
                                      handlePresetChange(preset.id)
                                    }
                                    className={cn(
                                      "flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg transition-all min-w-[50px]",
                                      activePreset === preset.id
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "w-7 h-7 rounded-md flex items-center justify-center transition-all",
                                        activePreset === preset.id
                                          ? "bg-primary text-primary-foreground"
                                          : "bg-muted",
                                      )}
                                    >
                                      <preset.icon className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="text-[9px] font-medium">
                                      {preset.label}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center gap-4 flex-wrap justify-center">
                                <div className="flex flex-col gap-1">
                                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold text-center">
                                    Model
                                  </span>
                                  <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/50">
                                    {COLORS.map((color) => (
                                      <button
                                        key={color.name}
                                        onClick={() =>
                                          handleColorChange(color.value)
                                        }
                                        className="w-5 h-5 rounded-full border border-border/20 shadow-sm hover:scale-110 transition-transform"
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                      />
                                    ))}
                                    <ColorPicker
                                      color={
                                        uploadedModel ? "#ffffff" : "#ffffff"
                                      }
                                      onChange={(c) => handleColorChange(c)}
                                      className="w-5 h-5"
                                    />
                                  </div>
                                </div>
                                <div className="w-px h-6 bg-border hidden sm:block" />
                                <div className="flex flex-col gap-1">
                                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold text-center">
                                    Background
                                  </span>
                                  <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/50">
                                    {BG_COLORS.map((color) => (
                                      <button
                                        key={color.name}
                                        onClick={() =>
                                          handleBgChange(color.value)
                                        }
                                        className="w-5 h-5 rounded-full border border-border/20 shadow-sm hover:scale-110 transition-transform"
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                      />
                                    ))}
                                    <ColorPicker
                                      color="#f3f4f6"
                                      onChange={(c) => handleBgChange(c)}
                                      className="w-5 h-5"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}

                        {currentStep === 2 && (
                          <motion.div
                            key="export"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-3 flex-wrap justify-center"
                          >
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="gap-2 h-9"
                                    onClick={() =>
                                      viewerRef.current?.captureScreenshot()
                                    }
                                  >
                                    <Download className="w-4 h-4" />
                                    Screenshot
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Download high-res image
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="gap-2 h-9"
                                  >
                                    <Video className="w-4 h-4" />
                                    Record 360°
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Create a 360° rotation video
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="gap-2 h-9"
                                    onClick={() => setIsCollaborationOpen(true)}
                                  >
                                    <Share2 className="w-4 h-4" />
                                    Share
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Share link or embed code
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="gap-2 h-9"
                                    onClick={() => setIsARQRCodeOpen(true)}
                                  >
                                    <Smartphone className="w-4 h-4" />
                                    AR Preview
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Scan only with Android, iOS coming soon!
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Right: Main CTA */}
                    <div className="flex items-center gap-3">
                      <Button
                        className="h-9 px-4 rounded-full font-semibold gap-2"
                        onClick={nextStep}
                        disabled={
                          !uploadedModel || currentStep === STEPS.length - 1
                        }
                      >
                        {currentStep === STEPS.length - 1 ? "Done" : "Next"}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Panel>
          </>
        )}
      </PanelGroup>

      {/* Modals & Overlays */}
      <QuickActions
        open={isQuickActionsOpen}
        onOpenChange={setIsQuickActionsOpen}
        actions={quickActions}
      />

      <KeyboardShortcuts
        open={isShortcutsOpen}
        onOpenChange={setIsShortcutsOpen}
      />

      <AnimatePresence>
        {isAnimationTimelineOpen && (
          <AnimationTimeline
            duration={10}
            currentTime={animationTime}
            isPlaying={isAnimationPlaying}
            tracks={animationTracks}
            onTimeChange={setAnimationTime}
            onPlay={() => setIsAnimationPlaying(true)}
            onPause={() => setIsAnimationPlaying(false)}
            onTrackUpdate={setAnimationTracks}
            onClose={() => setIsAnimationTimelineOpen(false)}
          />
        )}
      </AnimatePresence>

      {recoveredSession && !uploadedModel && !activeDesignId && (
        <SessionRecoveryDialog
          savedSession={recoveredSession}
          onRestore={() => {
            if (recoveredSession?.modelStoragePath) {
              void resolveModelFromStorage(recoveredSession.modelStoragePath)
                .then((resolved) => {
                  applySessionData({
                    ...recoveredSession,
                    uploadedModel: recoveredSession.uploadedModel
                      ? { ...recoveredSession.uploadedModel, url: resolved.url }
                      : recoveredSession.modelName && recoveredSession.extension
                        ? {
                            url: resolved.url,
                            name: resolved.name || recoveredSession.modelName,
                            extension: resolved.extension || recoveredSession.extension,
                          }
                        : undefined,
                  });
                })
                .catch((err) => {
                  console.error("Failed to restore model from storage:", err);
                  applySessionData(recoveredSession);
                })
                .finally(() => {
                  setRecoveredSession(null);
                });
              return;
            }

            applySessionData(recoveredSession);
            setRecoveredSession(null);
          }}
          onDiscard={() => {
            clearModel();
            setRecoveredSession(null);
          }}
        />
      )}

      <SaveDesignDialog
        open={isSaveDesignOpen}
        onOpenChange={setIsSaveDesignOpen}
        onSave={handleSaveDesign}
        initialName={activeDesign?.name || uploadedModel?.name || ""}
        initialDescription={activeDesign?.description || ""}
        initialFolder={activeDesign?.folder || ""}
        existingFolders={existingFolders}
      />

      {isARQRCodeOpen && uploadedModel && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsARQRCodeOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <ARQRCode
              modelUrl={uploadedModel.url}
              modelName={uploadedModel.name}
              onClose={() => setIsARQRCodeOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Floating Tool Panels */}
      <div className="fixed top-20 right-4 flex flex-col gap-4 pointer-events-none z-40">
        {isLayerPanelOpen && (
          <div className="pointer-events-auto">
            <LayerPanel
              layers={layers as Layer[]}
              selectedLayerId={null}
              onSelectLayer={() => { }}
              onToggleVisibility={() => { }}
              onToggleLock={() => { }}
              onDeleteLayer={() => { }}
              onDuplicateLayer={() => { }}
              onMoveLayer={() => { }}
              onClose={() => setIsLayerPanelOpen(false)}
            />
          </div>
        )}
        {isAnnotationToolOpen && (
          <div className="pointer-events-auto">
            <AnnotationTool
              annotations={annotations}
              isAddingMode={isAddingAnnotation}
              onAddAnnotation={(a) =>
                setAnnotations([
                  ...annotations,
                  { ...a, id: Math.random().toString(), createdAt: new Date() },
                ])
              }
              onUpdateAnnotation={() => { }}
              onDeleteAnnotation={(id) =>
                setAnnotations(annotations.filter((a) => a.id !== id))
              }
              onSelectAnnotation={setSelectedAnnotationId}
              selectedAnnotationId={selectedAnnotationId}
              onToggleAddMode={() => setIsAddingAnnotation(!isAddingAnnotation)}
              onClose={() => setIsAnnotationToolOpen(false)}
            />
          </div>
        )}
        {isMeasurementToolOpen && (
          <div className="pointer-events-auto">
            <MeasurementTool
              measurements={measurements}
              activeMeasurement={activeMeasurement}
              isMeasuring={isMeasuring}
              unit={measurementUnit}
              onStartMeasuring={() => setIsMeasuring(true)}
              onCancelMeasuring={() => setIsMeasuring(false)}
              onDeleteMeasurement={(id) =>
                setMeasurements(measurements.filter((m) => m.id !== id))
              }
              onToggleVisibility={() => { }}
              onClearAll={() => setMeasurements([])}
              onUnitChange={setMeasurementUnit}
              onClose={() => setIsMeasurementToolOpen(false)}
            />
          </div>
        )}
        {isSnapshotComparatorOpen && (
          <div className="pointer-events-auto">
            <SnapshotComparator
              snapshots={snapshots}
              onTakeSnapshot={handleTakeSnapshot}
              onDeleteSnapshot={(id) =>
                setSnapshots(snapshots.filter((s) => s.id !== id))
              }
              onClose={() => setIsSnapshotComparatorOpen(false)}
            />
          </div>
        )}
        {isScenePresetsOpen && (
          <div className="pointer-events-auto">
            <ScenePresets
              presets={scenePresets}
              currentSettings={{} as any} // needs actual settings
              onApplyPreset={() => { }}
              onSavePreset={(name, settings) =>
                setScenePresets([
                  ...scenePresets,
                  { id: name, name, settings, createdAt: new Date() },
                ])
              }
              onDeletePreset={(id) =>
                setScenePresets(scenePresets.filter((p) => p.id !== id))
              }
              onExportPreset={() => { }}
              onImportPreset={() => { }}
              onClose={() => setIsScenePresetsOpen(false)}
            />
          </div>
        )}
      </div>

      <input
        type="file"
        ref={imageInputRef}
        hidden
        accept="image/*"
        onChange={handleImageUpload}
      />
    </div>
  );
}

// Wrap with SubscriptionProvider and authentication
export default function StudioPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check authentication status
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        // Redirect to login if not authenticated
        router.push('/login?redirect=/studio');
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Show nothing while checking authentication
  if (isAuthenticated === null) {
    return null;
  }

  // Don't render studio if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <SubscriptionProvider>
      <StudioContent />
    </SubscriptionProvider>
  );
}
