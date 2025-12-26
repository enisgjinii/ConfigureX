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
  // Camera
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  toggleAutoRotate: () => void;
  togglePerspective: () => void;
  frameModel: () => void;
  setCameraAngle: (alpha: number, beta: number) => void;
  setInteraction: (mode: 'pan' | 'orbit' | 'select' | 'transform') => void;
  toggleGizmo: (type: 'position' | 'rotation' | 'scale') => void;
  // Rendering
  setPreset: (preset: string) => void;
  toggleWireframe: () => void;
  toggleShadows: () => void;
  toggleReflections: () => void;
  // Scene Elements
  toggleGround: () => void;
  toggleGrid: () => void;
  toggleAxes: () => void;
  toggleEnvironment: () => void;
  // Material/Color
  setModelColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  setLightIntensity: (value: number) => void;
  // Export
  captureScreenshot: () => void;
  // Info
  getStats: () => { meshes: number; vertices: number; faces: number } | null;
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
  const groundRef = useRef<any>(null);
  const gridRef = useRef<any>(null);
  const axesRef = useRef<any>(null);
  const lightRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(!manualTrigger);

  // Gizmo & Interaction state
  const gizmoManagerRef = useRef<any>(null);

  // Scene state
  const stateRef = useRef({
    wireframe: false,
    shadows: true,
    reflections: true,
    ground: false,
    grid: false,
    axes: false,
    environment: true,
    perspective: true,
    gizmoMode: 'none' as 'position' | 'rotation' | 'scale' | 'none',
  });

  // Expose control methods
  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (cameraRef.current) {
        cameraRef.current.radius = Math.max(1, cameraRef.current.radius - 1);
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
          cam.radius = 10;
        }
      }
    },
    toggleAutoRotate: () => {
      if (cameraRef.current) {
        cameraRef.current.useAutoRotationBehavior = !cameraRef.current.useAutoRotationBehavior;
        if (cameraRef.current.autoRotationBehavior) {
          cameraRef.current.autoRotationBehavior.idleRotationSpeed = 0.5;
        }
      }
    },
    // New Interaction Methods
    setInteraction: (mode: 'pan' | 'orbit' | 'select' | 'transform') => {
      if (!cameraRef.current) return;

      // Reset defaults
      cameraRef.current.attachControl(canvasRef.current, true);

      // Handle Gizmos
      if (mode === 'transform') {
        // Enable position gizmo by default for transform mode
        if (gizmoManagerRef.current) {
          gizmoManagerRef.current.positionGizmoEnabled = true;
          gizmoManagerRef.current.rotationGizmoEnabled = false;
          gizmoManagerRef.current.scaleGizmoEnabled = false;
        }
      } else {
        if (gizmoManagerRef.current) {
          gizmoManagerRef.current.positionGizmoEnabled = false;
          gizmoManagerRef.current.rotationGizmoEnabled = false;
          gizmoManagerRef.current.scaleGizmoEnabled = false;
          gizmoManagerRef.current.attachToMesh(null);
        }
        if (mainMeshRef.current && gizmoManagerRef.current) {
          // Re-attach to main mesh if select mode? 
          // Actually gizmo manager handles clicking if utility layer is on.
        }
      }

      // Handle Camera Inputs
      if (mode === 'pan') {
        // Swap controls? Babylon default is Left Click Rotate, Ctrl+Left or Right Click Pan.
        // We can force panning by changing input buttons, but simple way is just telling user to Right Click.
        // Or we can swap buttons.
        cameraRef.current.panningSensibility = 50; // High sensitivity
      } else {
        cameraRef.current.panningSensibility = 1000; // Default
      }
    },
    toggleGizmo: (type: 'position' | 'rotation' | 'scale') => {
      if (!sceneRef.current || !babylonRef.current) return;

      // Initialize GizmoManager if needed
      if (!gizmoManagerRef.current) {
        const BABYLON = babylonRef.current;
        gizmoManagerRef.current = new BABYLON.GizmoManager(sceneRef.current);
        gizmoManagerRef.current.usePointerToAttachGizmos = false;
        gizmoManagerRef.current.clearGizmoOnEmptyPointerEvent = true;
      }

      // Attach to main mesh if not attached
      if (mainMeshRef.current && gizmoManagerRef.current.gizmos.camera !== cameraRef.current) {
        gizmoManagerRef.current.attachToMesh(mainMeshRef.current);
      }

      // Toggle specific gizmo
      gizmoManagerRef.current.positionGizmoEnabled = type === 'position';
      gizmoManagerRef.current.rotationGizmoEnabled = type === 'rotation';
      gizmoManagerRef.current.scaleGizmoEnabled = type === 'scale';
    },
    togglePerspective: () => {
      if (!cameraRef.current || !babylonRef.current || !engineRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.perspective = !stateRef.current.perspective;
      cameraRef.current.mode = stateRef.current.perspective
        ? BABYLON.Camera.PERSPECTIVE_CAMERA
        : BABYLON.Camera.ORTHOGRAPHIC_CAMERA;
      if (!stateRef.current.perspective) {
        const ratio = engineRef.current.getAspectRatio(cameraRef.current);
        const size = cameraRef.current.radius * 0.5;
        cameraRef.current.orthoTop = size;
        cameraRef.current.orthoBottom = -size;
        cameraRef.current.orthoLeft = -size * ratio;
        cameraRef.current.orthoRight = size * ratio;
      } else {
        // Reset ortho properties if switching back to perspective
        cameraRef.current.orthoTop = null;
        cameraRef.current.orthoBottom = null;
        cameraRef.current.orthoLeft = null;
        cameraRef.current.orthoRight = null;
      }
    },
    frameModel: () => {
      if (cameraRef.current && mainMeshRef.current && sceneRef.current) {
        sceneRef.current.createDefaultCameraOrLight(true, true, true);
      }
    },
    setCameraAngle: (alpha: number, beta: number) => {
      if (cameraRef.current) {
        cameraRef.current.alpha = alpha;
        cameraRef.current.beta = beta;
      }
    },
    toggleWireframe: () => {
      if (!mainMeshRef.current) return;
      stateRef.current.wireframe = !stateRef.current.wireframe;
      const setWireframe = (mesh: any) => {
        if (mesh.material) {
          mesh.material.wireframe = stateRef.current.wireframe;
        }
        mesh.getChildren?.()?.forEach((c: any) => setWireframe(c));
      };
      setWireframe(mainMeshRef.current);
    },
    toggleShadows: () => {
      stateRef.current.shadows = !stateRef.current.shadows;
      // Implementation depends on shadow generator setup
      // For now, this is a placeholder.
      // A full implementation would involve iterating through lights and shadow generators.
    },
    toggleReflections: () => {
      stateRef.current.reflections = !stateRef.current.reflections;
      // Placeholder for reflection probes or PBR material environment texture toggling
    },
    toggleGround: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.ground = !stateRef.current.ground;
      if (stateRef.current.ground && !groundRef.current) {
        groundRef.current = BABYLON.MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, sceneRef.current);
        const mat = new BABYLON.StandardMaterial("groundMat", sceneRef.current);
        mat.diffuseColor = new BABYLON.Color3(0.9, 0.9, 0.9);
        mat.alpha = 0.5;
        groundRef.current.material = mat;
        groundRef.current.position.y = -2; // Adjust based on model size
      }
      if (groundRef.current) groundRef.current.setEnabled(stateRef.current.ground);
    },
    toggleGrid: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.grid = !stateRef.current.grid;
      if (stateRef.current.grid && !gridRef.current) {
        gridRef.current = BABYLON.MeshBuilder.CreateGround("grid", { width: 20, height: 20, subdivisions: 20 }, sceneRef.current);
        const mat = new BABYLON.StandardMaterial("gridMat", sceneRef.current);
        mat.wireframe = true;
        mat.alpha = 0.3;
        gridRef.current.material = mat;
        gridRef.current.position.y = -2.01; // Slightly below ground to avoid z-fighting
      }
      if (gridRef.current) gridRef.current.setEnabled(stateRef.current.grid);
    },
    toggleAxes: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.axes = !stateRef.current.axes;
      if (stateRef.current.axes && !axesRef.current) {
        axesRef.current = new BABYLON.AxesViewer(sceneRef.current, 2); // Size 2
      }
      if (axesRef.current) {
        axesRef.current.xAxis.setEnabled(stateRef.current.axes);
        axesRef.current.yAxis.setEnabled(stateRef.current.axes);
        axesRef.current.zAxis.setEnabled(stateRef.current.axes);
      }
    },
    toggleEnvironment: () => {
      stateRef.current.environment = !stateRef.current.environment;
      if (sceneRef.current && babylonRef.current) {
        const BABYLON = babylonRef.current;
        if (stateRef.current.environment) {
          // Re-apply default environment if it was set up
          if (sceneRef.current._environmentTexture) {
            sceneRef.current.environmentTexture = sceneRef.current._environmentTexture;
          } else {
            // Fallback to a default environment if none was loaded initially
            sceneRef.current.createDefaultEnvironment();
          }
        } else {
          sceneRef.current.environmentTexture = null;
        }
      }
    },
    setModelColor: (colorInput: string) => {
      updateMeshColor(colorInput);
    },
    setBackgroundColor: (colorHex: string) => {
      if (!sceneRef.current || !babylonRef.current || !colorHex.startsWith("#")) return;
      const BABYLON = babylonRef.current;
      const r = parseInt(colorHex.slice(1, 3), 16) / 255;
      const g = parseInt(colorHex.slice(3, 5), 16) / 255;
      const b = parseInt(colorHex.slice(5, 7), 16) / 255;
      sceneRef.current.clearColor = new BABYLON.Color4(r, g, b, 1);
    },
    setLightIntensity: (value: number) => {
      if (lightRef.current) {
        lightRef.current.intensity = value;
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
      cam.useAutoRotationBehavior = false; // Default to off unless preset enables it
      if (cam.autoRotationBehavior) cam.autoRotationBehavior.idleRotationSpeed = 0.3; // Default speed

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
    },
    getStats: () => {
      if (!mainMeshRef.current) return null;
      let meshes = 0, vertices = 0, faces = 0;
      const count = (mesh: any) => {
        meshes++;
        if (mesh.getTotalVertices) vertices += mesh.getTotalVertices();
        if (mesh.getTotalIndices) faces += mesh.getTotalIndices() / 3; // Each face has 3 indices
        mesh.getChildren?.()?.forEach((c: any) => count(c));
      };
      count(mainMeshRef.current);
      return { meshes, vertices: Math.round(vertices), faces: Math.round(faces) };
    },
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
