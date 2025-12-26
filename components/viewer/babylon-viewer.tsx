import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import { Loader2 } from "lucide-react";

interface BabylonViewerProps {
  modelUrl?: string;
  className?: string;
  autoRotate?: boolean;
  color?: string;
  manualTrigger?: boolean;
  poster?: string;
  pluginExtension?: string;
}

export interface BabylonViewerRef {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  toggleRotate: () => void;
  setPreset: (preset: string) => void;
  setModelColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  captureScreenshot: () => void;
}

const COLOR_MAP: Record<string, string> = {
  emerald: "#10b981",
  ocean: "#0ea5e9",
  sunset: "#f97316",
  rose: "#f43f5e",
  slate: "#64748b",
  gold: "#eab308",
};

export const BabylonViewer = forwardRef<BabylonViewerRef, BabylonViewerProps>(({
  modelUrl,
  className = "",
  autoRotate = false,
  color,
  manualTrigger = false,
  poster,
  pluginExtension,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const mainMeshRef = useRef<any>(null);
  const babylonRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(!manualTrigger);

  // Expose control methods
  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (cameraRef.current) {
        cameraRef.current.radius -= 1;
        if (cameraRef.current.radius < 1) cameraRef.current.radius = 1;
      }
    },
    zoomOut: () => {
      if (cameraRef.current) {
        cameraRef.current.radius += 1;
      }
    },
    resetView: () => {
      if (cameraRef.current && mainMeshRef.current) {
        const cam = cameraRef.current;
        cam.alpha = Math.PI / 2;
        cam.beta = Math.PI / 2.5;
        cam.target = mainMeshRef.current;
        cam.useAutoRotationBehavior = false;
        // Re-frame
        if (sceneRef.current) {
          // Simple re-centering logic can go here if needed, usually framing behavior handles it
          cam.radius = 10; // Default radius fallback
        }
      }
    },
    toggleRotate: () => {
      if (cameraRef.current) {
        cameraRef.current.useAutoRotationBehavior = !cameraRef.current.useAutoRotationBehavior;
      }
    },
    setModelColor: (color: string) => {
      updateMeshColor(color);
    },
    setBackgroundColor: (color: string) => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      // Check if hex or valid color
      if (color.startsWith("#")) {
        const r = parseInt(color.slice(1, 3), 16) / 255;
        const g = parseInt(color.slice(3, 5), 16) / 255;
        const b = parseInt(color.slice(5, 7), 16) / 255;
        sceneRef.current.clearColor = new BABYLON.Color4(r, g, b, 1);
      }
    },
    setPreset: (preset: string) => {
      if (!cameraRef.current || !sceneRef.current || !babylonRef.current) return;
      const cam = cameraRef.current;
      const scene = sceneRef.current;
      const BABYLON = babylonRef.current;

      // Reset broad state
      scene.clearColor = new BABYLON.Color4(0.96, 0.96, 0.96, 1);
      cam.mode = BABYLON.Camera.PERSPECTIVE_CAMERA;

      switch (preset) {
        case "hero":
          cam.alpha = Math.PI / 4;
          cam.beta = Math.PI / 2.2;
          cam.useAutoRotationBehavior = true;
          if (cam.autoRotationBehavior) cam.autoRotationBehavior.idleRotationSpeed = 0.5;
          break;
        case "grid":
          cam.alpha = 0;
          cam.beta = Math.PI / 2;
          cam.useAutoRotationBehavior = false;
          break;
        case "lifestyle":
          // Warmer background for lifestyle feel
          scene.clearColor = new BABYLON.Color4(0.95, 0.9, 0.85, 1);
          cam.alpha = -Math.PI / 4;
          cam.beta = Math.PI / 2.5;
          break;
        case "video":
          cam.useAutoRotationBehavior = true;
          if (cam.autoRotationBehavior) cam.autoRotationBehavior.idleRotationSpeed = 2.0; // Fast spin
          break;
        case "exploded":
          cam.alpha = Math.PI / 2;
          cam.radius = cam.radius * 1.5; // Zoom out
          cam.useAutoRotationBehavior = true;
          break;
      }
    },
    captureScreenshot: () => {
      if (babylonRef.current && engineRef.current && cameraRef.current) {
        babylonRef.current.Tools.CreateScreenshot(engineRef.current, cameraRef.current, { width: 1920, height: 1080 });
      }
    }
  }));

  const updateMeshColor = useCallback((colorInput: string) => {
    if (!mainMeshRef.current || !babylonRef.current) return;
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

  // Main effect: Initialize Babylon and load model
  useEffect(() => {
    if (!canvasRef.current || !isActive) return;

    // Cleanup previous engine if exists
    if (engineRef.current) {
      engineRef.current.dispose();
      engineRef.current = null;
      sceneRef.current = null;
    }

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

        // Create engine
        const engine = new BABYLON.Engine(canvasRef.current, true, {
          preserveDrawingBuffer: true,
          antialias: true,
        });
        engineRef.current = engine;

        // Create scene with visible background
        const scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color4(0.96, 0.96, 0.96, 1); // Light gray
        sceneRef.current = scene;

        // Load model or create placeholder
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
            mainMeshRef.current = rootMesh;

            // Force world matrix computation
            rootMesh.computeWorldMatrix(true);
            rootMesh.getChildMeshes(false).forEach((m: any) => m.computeWorldMatrix(true));

            // Use Babylon's auto-framing camera
            scene.createDefaultCameraOrLight(true, true, true);
            const cam = scene.activeCamera as any;

            if (cam) {
              cameraRef.current = cam;
              cam.attachControl(canvasRef.current, true);
              cam.wheelPrecision = 50;
              cam.minZ = 0.01;

              if (autoRotate) {
                cam.useAutoRotationBehavior = true;
                if (cam.autoRotationBehavior) {
                  cam.autoRotationBehavior.idleRotationSpeed = 0.3;
                }
              }
            }

            // Apply color if provided
            if (color) {
              updateMeshColor(color);
            }

            console.log("Model loaded:", result.meshes.length, "meshes");

          } catch (loadError) {
            console.error("Failed to load model:", loadError);
            createPlaceholder(BABYLON, scene);
          }
        } else {
          createPlaceholder(BABYLON, scene);
        }

        // Start render loop
        engine.runRenderLoop(() => {
          scene.render();
        });

        setIsLoading(false);

      } catch (err) {
        console.error("Babylon.js initialization error:", err);
        setError("Failed to initialize 3D viewer");
        setIsLoading(false);
      }
    };

    const createPlaceholder = (BABYLON: any, scene: any) => {
      const box = BABYLON.MeshBuilder.CreateBox("box", { size: 1.5 }, scene);
      const material = new BABYLON.PBRMaterial("boxMat", scene);
      material.albedoColor = new BABYLON.Color3(0.3, 0.8, 0.5);
      material.metallic = 0.2;
      material.roughness = 0.5;
      box.material = material;
      mainMeshRef.current = box;

      // Create camera for placeholder
      const camera = new BABYLON.ArcRotateCamera(
        "camera",
        Math.PI / 2,
        Math.PI / 2.5,
        5,
        BABYLON.Vector3.Zero(),
        scene,
      );
      camera.attachControl(canvasRef.current, true);
      cameraRef.current = camera;

      // Light
      new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

      // Idle rotation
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
  }, [modelUrl, autoRotate, isActive, pluginExtension, color, updateMeshColor]);

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-card rounded-lg ${className}`}>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  // Placeholder State (Manual Trigger)
  if (!isActive) {
    return (
      <div
        className={`relative flex items-center justify-center bg-muted/20 rounded-lg group overflow-hidden cursor-pointer ${className}`}
        onClick={() => setIsActive(true)}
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
});

BabylonViewer.displayName = "BabylonViewer";
