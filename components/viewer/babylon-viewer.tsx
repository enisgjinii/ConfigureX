"use client";

import type * as BABYLON from "@babylonjs/core";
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
  onModelLoaded?: () => void;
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
  // Scene
  toggleGround: () => void;
  toggleGrid: () => void;
  toggleAxes: () => void;
  toggleEnvironment: () => void;
  // Material/Color
  setModelColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  setLightIntensity: (intensity: number) => void;
  setEnvironment: (env: string) => void;
  // Layers
  addImageLayer: (url: string) => void;
  addTextLayer: (text: string, color?: string, bg?: string) => void;
  // Info
  getStats: () => { meshes: number; vertices: number; faces: number } | null;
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
  pluginExtension = ".glb",
  className = "",
  autoRotate = true,
  color,
  poster,
  onModelLoaded,
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const cameraRef = useRef<BABYLON.ArcRotateCamera | null>(null);
  const babylonRef = useRef<typeof BABYLON | null>(null);
  const mainMeshRef = useRef<BABYLON.AbstractMesh | null>(null);
  const lightRef = useRef<BABYLON.HemisphericLight | null>(null);

  // Feature Refs
  const groundRef = useRef<BABYLON.Mesh | null>(null);
  const gridRef = useRef<BABYLON.Mesh | null>(null);
  const axesRef = useRef<BABYLON.AxesViewer | null>(null);
  const gizmoManagerRef = useRef<BABYLON.GizmoManager | null>(null);
  const selectedMeshRef = useRef<BABYLON.AbstractMesh | null>(null);
  const layersRef = useRef<BABYLON.Mesh[]>([]);

  // State
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true); // manualTrigger removed, default to active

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

  // Helpers
  const selectMesh = (mesh: BABYLON.AbstractMesh | null) => {
    selectedMeshRef.current = mesh;
    if (gizmoManagerRef.current) {
      gizmoManagerRef.current.attachToMesh(mesh);
    }
  };

  const createLayer = (name: string, texture: BABYLON.Texture | BABYLON.DynamicTexture) => {
    const scene = sceneRef.current;
    const BABYLON = babylonRef.current;
    if (!scene || !BABYLON) return;

    const plane = BABYLON.MeshBuilder.CreatePlane(name, { width: 1, height: 1 }, scene);
    if (mainMeshRef.current) {
      plane.position = mainMeshRef.current.position.clone();
      plane.position.z -= 1.5;
      plane.position.y += 1;
    } else {
      plane.position = new BABYLON.Vector3(0, 1, 0);
    }

    const mat = new BABYLON.StandardMaterial(name + "_mat", scene);
    mat.diffuseTexture = texture;
    mat.diffuseTexture.hasAlpha = true;
    mat.useAlphaFromDiffuseTexture = true;
    mat.specularColor = new BABYLON.Color3(0, 0, 0);
    mat.backFaceCulling = false;

    plane.material = mat;
    plane.isPickable = true;

    layersRef.current.push(plane);
    selectMesh(plane);
  };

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

  useImperativeHandle(ref, () => ({
    zoomIn: () => { if (cameraRef.current) cameraRef.current.radius -= 2; },
    zoomOut: () => { if (cameraRef.current) cameraRef.current.radius += 2; },
    resetView: () => {
      if (cameraRef.current && mainMeshRef.current) {
        cameraRef.current.alpha = Math.PI / 2;
        cameraRef.current.beta = Math.PI / 2.5;
        cameraRef.current.setTarget(mainMeshRef.current);
        if (sceneRef.current) cameraRef.current.radius = 10;
      }
    },
    toggleAutoRotate: () => {
      if (cameraRef.current) {
        cameraRef.current.useAutoRotationBehavior = !cameraRef.current.useAutoRotationBehavior;
      }
    },
    togglePerspective: () => {
      if (!cameraRef.current || !babylonRef.current || !engineRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.perspective = !stateRef.current.perspective;
      cameraRef.current.mode = stateRef.current.perspective ? BABYLON.Camera.PERSPECTIVE_CAMERA : BABYLON.Camera.ORTHOGRAPHIC_CAMERA;
      if (!stateRef.current.perspective) {
        const ratio = engineRef.current.getAspectRatio(cameraRef.current);
        const size = cameraRef.current.radius * 0.5;
        cameraRef.current.orthoTop = size;
        cameraRef.current.orthoBottom = -size;
        cameraRef.current.orthoLeft = -size * ratio;
        cameraRef.current.orthoRight = size * ratio;
      } else {
        cameraRef.current.orthoTop = null;
        cameraRef.current.orthoBottom = null;
        cameraRef.current.orthoLeft = null;
        cameraRef.current.orthoRight = null;
      }
    },
    frameModel: () => {
      if (sceneRef.current) sceneRef.current.createDefaultCameraOrLight(true, true, true);
    },
    setCameraAngle: (alpha: number, beta: number) => {
      if (cameraRef.current) {
        cameraRef.current.alpha = alpha;
        cameraRef.current.beta = beta;
      }
    },
    setInteraction: (mode: 'pan' | 'orbit' | 'select' | 'transform') => {
      if (!cameraRef.current || !sceneRef.current) return;

      if (mode === 'transform') {
        if (gizmoManagerRef.current) {
          gizmoManagerRef.current.positionGizmoEnabled = true;
          gizmoManagerRef.current.rotationGizmoEnabled = true;
          gizmoManagerRef.current.scaleGizmoEnabled = true;
          if (!selectedMeshRef.current && mainMeshRef.current) selectMesh(mainMeshRef.current);
          else if (selectedMeshRef.current) gizmoManagerRef.current.attachToMesh(selectedMeshRef.current);
        }
      } else {
        if (gizmoManagerRef.current) {
          gizmoManagerRef.current.positionGizmoEnabled = false;
          gizmoManagerRef.current.rotationGizmoEnabled = false;
          gizmoManagerRef.current.scaleGizmoEnabled = false;
          gizmoManagerRef.current.attachToMesh(null);
        }
      }

      if (mode === 'pan') cameraRef.current.panningSensibility = 50;
      else cameraRef.current.panningSensibility = 1000;
    },
    toggleGizmo: (type: 'position' | 'rotation' | 'scale') => {
      if (!gizmoManagerRef.current && sceneRef.current && babylonRef.current) {
        const BABYLON = babylonRef.current;
        gizmoManagerRef.current = new BABYLON.GizmoManager(sceneRef.current);
      }
      if (gizmoManagerRef.current) {
        if (type === 'position') gizmoManagerRef.current.positionGizmoEnabled = !gizmoManagerRef.current.positionGizmoEnabled;
        if (type === 'rotation') gizmoManagerRef.current.rotationGizmoEnabled = !gizmoManagerRef.current.rotationGizmoEnabled;
        if (type === 'scale') gizmoManagerRef.current.scaleGizmoEnabled = !gizmoManagerRef.current.scaleGizmoEnabled;
        if (!selectedMeshRef.current && mainMeshRef.current) selectMesh(mainMeshRef.current);
      }
    },
    setPreset: (preset: string) => {
      /* Preset implementation - reused from previous logic if needed or simplified */
      if (!cameraRef.current) return;
      // ... simplified preset logic for brevity/correctness
      if (preset === 'hero') { cameraRef.current.alpha = Math.PI / 4; cameraRef.current.beta = Math.PI / 2.5; }
      if (preset === 'grid') { cameraRef.current.alpha = 0; cameraRef.current.beta = Math.PI / 2; }
    },
    toggleWireframe: () => {
      stateRef.current.wireframe = !stateRef.current.wireframe;
      if (mainMeshRef.current && mainMeshRef.current.material) (mainMeshRef.current.material as BABYLON.StandardMaterial | BABYLON.PBRMaterial).wireframe = stateRef.current.wireframe;
    },
    toggleShadows: () => { },
    toggleReflections: () => { },
    toggleGround: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.ground = !stateRef.current.ground;
      if (stateRef.current.ground && !groundRef.current) {
        groundRef.current = BABYLON.MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, sceneRef.current);
        const mat = new BABYLON.StandardMaterial("groundMat", sceneRef.current);
        mat.alpha = 0.5;
        groundRef.current.material = mat;
        groundRef.current.position.y = -2;
      }
      if (groundRef.current) groundRef.current.setEnabled(stateRef.current.ground);
    },
    toggleGrid: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.grid = !stateRef.current.grid;
      if (stateRef.current.grid && !gridRef.current) {
        gridRef.current = BABYLON.MeshBuilder.CreateGround("grid", { width: 20, height: 20 }, sceneRef.current);
        const mat = new BABYLON.StandardMaterial("gridMat", sceneRef.current);
        mat.wireframe = true;
        gridRef.current.material = mat;
        gridRef.current.position.y = -2.01;
      }
      if (gridRef.current) gridRef.current.setEnabled(stateRef.current.grid);
    },
    toggleAxes: () => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      stateRef.current.axes = !stateRef.current.axes;
      if (stateRef.current.axes && !axesRef.current) {
        axesRef.current = new BABYLON.AxesViewer(sceneRef.current, 2);
      }
      if (axesRef.current) {
        const enabled = stateRef.current.axes;
        axesRef.current.xAxis.setEnabled(enabled);
        axesRef.current.yAxis.setEnabled(enabled);
        axesRef.current.zAxis.setEnabled(enabled);
      }
    },
    toggleEnvironment: () => {
      stateRef.current.environment = !stateRef.current.environment;
      if (sceneRef.current) sceneRef.current.environmentTexture = stateRef.current.environment ? (sceneRef.current as any)._environmentTexture : null;
    },
    setModelColor: (color: string) => updateMeshColor(color),
    setBackgroundColor: (color: string) => {
      if (sceneRef.current && babylonRef.current && color.startsWith("#")) {
        const BABYLON = babylonRef.current;
        sceneRef.current.clearColor = BABYLON.Color4.FromHexString(color + "FF");
      }
    },
    setLightIntensity: (intensity: number) => {
      if (lightRef.current) lightRef.current.intensity = intensity;
    },
    setEnvironment: (env: string) => { },
    addImageLayer: (url: string) => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      const texture = new BABYLON.Texture(url, sceneRef.current);
      createLayer("img_layer_" + Date.now(), texture);
    },
    addTextLayer: (text: string, color: string = "black", bg: string = "transparent") => {
      if (!sceneRef.current || !babylonRef.current) return;
      const BABYLON = babylonRef.current;
      const texture = new BABYLON.DynamicTexture("text_tex", { width: 512, height: 256 }, sceneRef.current, true);
      texture.hasAlpha = true;
      const ctx = texture.getContext();
      ctx.clearRect(0, 0, 512, 256);
      if (bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256); }
      texture.drawText(text, null, 140, "bold 60px Arial", color, "transparent", true);
      createLayer("text_layer_" + Date.now(), texture);
    },
    getStats: () => {
      if (!mainMeshRef.current) return null;
      let meshes = 0, vertices = 0, faces = 0;
      const count = (mesh: any) => {
        meshes++;
        if (mesh.getTotalVertices) vertices += mesh.getTotalVertices();
        if (mesh.getTotalIndices) faces += mesh.getTotalIndices() / 3;
        mesh.getChildren?.()?.forEach((c: any) => count(c));
      };
      count(mainMeshRef.current);
      return { meshes, vertices: Math.round(vertices), faces: Math.round(faces) };
    },
    captureScreenshot: () => {
      if (babylonRef.current && engineRef.current && cameraRef.current) {
        babylonRef.current.Tools.CreateScreenshot(engineRef.current, cameraRef.current, { width: 1920, height: 1080 });
      }
    }
  }));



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
        if (onModelLoaded) onModelLoaded();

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
