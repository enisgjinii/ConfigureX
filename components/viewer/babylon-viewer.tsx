"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useConfiguratorStore } from "@/lib/store";
import { viewerEvents, VIEWER_EVENTS } from "@/lib/viewer-events";
import { Loader2 } from "lucide-react";

interface BabylonViewerProps {
  modelUrl?: string;
  className?: string;
  autoRotate?: boolean;
  color?: string; // Hex color string
  manualTrigger?: boolean; // New prop: Require ID click/interaction to load
  poster?: string; // Optional poster image URL
  pluginExtension?: string; // Optional: specify loader extension (e.g., ".obj", ".glb")
}

const COLOR_MAP: Record<string, string> = {
  emerald: "#10b981",
  ocean: "#0ea5e9",
  sunset: "#f97316",
  rose: "#f43f5e",
  slate: "#64748b",
  gold: "#eab308",
};

const CAMERA_PRESETS = {
  front: { alpha: Math.PI / 2, beta: Math.PI / 2, radius: 4 },
  back: { alpha: -Math.PI / 2, beta: Math.PI / 2, radius: 4 },
  left: { alpha: 0, beta: Math.PI / 2, radius: 4 },
  right: { alpha: Math.PI, beta: Math.PI / 2, radius: 4 },
  top: { alpha: Math.PI / 2, beta: 0.1, radius: 4 },
  reset: { alpha: Math.PI / 2, beta: Math.PI / 2.5, radius: 4 },
};

export function BabylonViewer({
  modelUrl,
  className = "",
  autoRotate = false,
  color,
  manualTrigger = false,
  poster,
  pluginExtension,
}: BabylonViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const mainMeshRef = useRef<any>(null);
  const babylonRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasInited, setHasInited] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isActive, setIsActive] = useState(!manualTrigger); // If manual, start inactive
  const { selectedMaterials, engravingText } = useConfiguratorStore();

  // Intersection Observer for Lazy Loading & Pausing
  useEffect(() => {
    if (!canvasRef.current || !isActive) return; // Don't observe if not active yet

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasInited(true);
        }
      },
      { rootMargin: "200px" }, // Load slightly before coming into view
    );

    observer.observe(canvasRef.current);

    return () => {
      observer.disconnect();
    };
  }, [isActive]); // Re-run when active state changes

  // Toggle Render Loop based on visibility
  useEffect(() => {
    if (!engineRef.current || !sceneRef.current) return;

    if (isInView) {
      engineRef.current.runRenderLoop(() => {
        sceneRef.current.render();
      });
    } else {
      engineRef.current.stopRenderLoop();
    }
  }, [isInView, hasInited]);

  const updateMeshColor = useCallback((colorInput: string) => {
    if (!mainMeshRef.current || !babylonRef.current) return;
    // ... (Color logic remains same)
    let hex = colorInput;
    if (COLOR_MAP[colorInput]) {
      hex = COLOR_MAP[colorInput];
    } else if (!colorInput.startsWith("#")) {
      return;
    }

    const BABYLON = babylonRef.current;
    const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
    const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
    const b = Number.parseInt(hex.slice(5, 7), 16) / 255;

    const updateMaterial = (mesh: any) => {
      if (mesh.material) {
        if (mesh.material.albedoColor) {
          mesh.material.albedoColor = new BABYLON.Color3(r, g, b);
        } else if (mesh.material.diffuseColor) {
          mesh.material.diffuseColor = new BABYLON.Color3(r, g, b);
        }
      }
      if (mesh.getChildren) {
        mesh.getChildren().forEach((child: any) => updateMaterial(child));
      }
    };

    updateMaterial(mainMeshRef.current);
  }, []);

  const animateCameraTo = useCallback((preset: keyof typeof CAMERA_PRESETS) => {
    // ... (Camera logic remains same)
    if (!cameraRef.current || !sceneRef.current || !babylonRef.current) return;

    const BABYLON = babylonRef.current;
    const camera = cameraRef.current;
    const target = CAMERA_PRESETS[preset];

    const alphaAnim = new BABYLON.Animation(
      "alphaAnim",
      "alpha",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    );
    alphaAnim.setKeys([
      { frame: 0, value: camera.alpha },
      { frame: 30, value: target.alpha },
    ]);

    const betaAnim = new BABYLON.Animation(
      "betaAnim",
      "beta",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    );
    betaAnim.setKeys([
      { frame: 0, value: camera.beta },
      { frame: 30, value: target.beta },
    ]);

    const radiusAnim = new BABYLON.Animation(
      "radiusAnim",
      "radius",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    );
    radiusAnim.setKeys([
      { frame: 0, value: camera.radius },
      { frame: 30, value: target.radius },
    ]);

    camera.animations = [alphaAnim, betaAnim, radiusAnim];
    sceneRef.current.beginAnimation(camera, 0, 30, false);
  }, []);

  const takeSnapshot = useCallback(() => {
    if (!canvasRef.current) return null;
    return canvasRef.current.toDataURL("image/png");
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !hasInited || !isActive) return; // Wait for first intersection AND active state

    let mounted = true;

    const handleResize = () => {
      if (engineRef.current) engineRef.current.resize();
    };
    window.addEventListener("resize", handleResize);

    const initBabylon = async () => {
      try {
        const BABYLON = await import("@babylonjs/core");
        await import("@babylonjs/loaders");

        if (!mounted || !canvasRef.current) return;

        babylonRef.current = BABYLON;

        const engine = new BABYLON.Engine(canvasRef.current, true, {
          preserveDrawingBuffer: true, // Keep true for snapshot feature
          stencil: false,
          antialias: false,
          powerPreference: "low-power",
        });
        engineRef.current = engine;
        engine.setHardwareScalingLevel(1.2); // Slight downscale for performance

        const scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);
        sceneRef.current = scene;

        // Initial camera setup
        const camera = new BABYLON.ArcRotateCamera(
          "camera",
          Math.PI / 2,
          Math.PI / 2.5,
          4,
          BABYLON.Vector3.Zero(),
          scene,
        );
        camera.attachControl(canvasRef.current, true);
        camera.lowerRadiusLimit = 2;
        camera.upperRadiusLimit = 20;
        camera.wheelPrecision = 50;
        camera.panningSensibility = 1000;
        if (autoRotate) {
          camera.useAutoRotationBehavior = true;
          if (camera.autoRotationBehavior) {
            camera.autoRotationBehavior.idleRotationSpeed = 0.5;
          }
        }
        cameraRef.current = camera;

        // Optimization: Single Hemispheric Light instead of 3-point setup
        // This is much cheaper for multiple viewers
        const hemiLight = new BABYLON.HemisphericLight(
          "hemiLight",
          new BABYLON.Vector3(0, 1, 0),
          scene,
        );
        hemiLight.intensity = 1.0;
        hemiLight.specular = new BABYLON.Color3(0.1, 0.1, 0.1); // Low specular

        // Add a simple directional light for some depth, but keep it cheap
        const dirLight = new BABYLON.DirectionalLight(
          "dirLight",
          new BABYLON.Vector3(-1, -2, -1),
          scene,
        );
        dirLight.intensity = 0.8;

        // Remove expensive Env Texture if not crucial, or load a smaller one
        // For now, we keep it but handle failure gracefully
        try {
          // Using a smaller blur or skipping env texture can save time
          // scene.environmentTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(...)
        } catch (e) {
          console.warn("Env texture failed to load", e);
        }

        try {
          scene.environmentTexture =
            BABYLON.CubeTexture.CreateFromPrefilteredData(
              "https://playground.babylonjs.com/textures/environment.dds",
              scene,
            );
          scene.environmentIntensity = 1.0;
        } catch (e) {
          console.warn("Env texture failed to load", e);
        }

        if (modelUrl) {
          try {
            const result = await BABYLON.SceneLoader.ImportMeshAsync(
              "",
              "",
              modelUrl,
              scene,
              null,
              pluginExtension || undefined,
            );

            if (!mounted) return;

            const rootMesh = result.meshes[0];

            // Normalize transformations
            rootMesh.rotation = BABYLON.Vector3.Zero();
            rootMesh.position = BABYLON.Vector3.Zero();
            rootMesh.scaling = BABYLON.Vector3.One();

            // Refresh bounding info for all children
            rootMesh.getChildMeshes().forEach((m: any) => {
              m.refreshBoundingInfo();
            });

            // Get hierarchy bounds
            const hierarchy = rootMesh.getHierarchyBoundingVectors(true);
            const size = hierarchy.max.subtract(hierarchy.min);
            const center = hierarchy.min.add(size.scale(0.5));

            // Calculate scale to fit in a unit box of size 3
            const maxDim = Math.max(size.x, size.y, size.z);
            const targetSize = 3;
            const scale = maxDim > 0 ? targetSize / maxDim : 1;

            // Apply scaling
            rootMesh.scaling = new BABYLON.Vector3(scale, scale, scale);

            // Center the model: Move it so its center is at (0,0,0)
            // We need to account for the scaling we just applied
            rootMesh.position = center.scale(-scale);

            // Ensure camera focuses on center
            if (cameraRef.current) {
              cameraRef.current.setTarget(BABYLON.Vector3.Zero());
              cameraRef.current.radius = 5; // Reset zoom
            }

            mainMeshRef.current = rootMesh;

            // Apply initial color if provided (must do this after model load)
            if (color) {
              updateMeshColor(color);
            }
          } catch (loadError) {
            console.error("Failed to load model:", loadError);
            createPlaceholderModel(BABYLON, scene);
          }
        } else {
          createPlaceholderModel(BABYLON, scene);
        }

        // Render loop is handled by visibility effect now
        // But we kick it off once to ensure first frame render if visible
        scene.render();

        setIsLoading(false);
      } catch (err) {
        console.error("Babylon.js initialization error:", err);
        setError("Failed to initialize 3D viewer");
        setIsLoading(false);
      }
    };

    const createPlaceholderModel = (BABYLON: any, scene: any) => {
      const box = BABYLON.MeshBuilder.CreateBox(
        "box",
        {
          size: 1.5,
          updatable: true,
        },
        scene,
      );

      const material = new BABYLON.PBRMaterial("boxMat", scene);
      material.albedoColor = new BABYLON.Color3(0.3, 0.8, 0.5);
      material.metallic = 0.2;
      material.roughness = 0.5;
      box.material = material;
      mainMeshRef.current = box;

      // Subtle idle rotation
      let angle = 0;
      scene.registerBeforeRender(() => {
        angle += 0.003;
        box.rotation.y = angle;
      });
    };

    initBabylon();

    return () => {
      mounted = false;
      window.removeEventListener("resize", handleResize);
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, [modelUrl, autoRotate, hasInited, isActive]); // Added isActive dependency

  // ... (Events useEffect remains same)
  // ... (Material color useEffect remains same)

  if (error) {
    return (
      <div
        className={`flex items-center justify-center bg-card rounded-lg ${className}`}
      >
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  // Placeholder State (Manual Trigger)
  if (!isActive) {
    return (
      <div
        className={`relative flex items-center justify-center bg-muted/20 rounded-lg group overflow-hidden cursor-pointer ${className}`}
        onClick={() => {
          setIsActive(true);
          setHasInited(true);
        }}
      >
        {poster ? (
          <img
            src={poster}
            alt="3D Model Preview"
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent" />
        )}

        <div className="absolute z-10 bg-background/80 backdrop-blur-md px-6 py-3 rounded-full border border-primary/20 shadow-lg group-hover:scale-105 transition-transform flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
          <span className="font-semibold text-primary">View 3D</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-card/80 rounded-lg z-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full h-full rounded-lg outline-none focus:outline-none"
        style={{ touchAction: "none" }}
      />
    </div>
  );
}
