"use client";

import type * as BABYLON from "@babylonjs/core";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Loader2 } from "lucide-react";
import Konva from "konva";

interface BabylonViewerProps {
  modelUrl?: string;
  className?: string;
  autoRotate?: boolean;
  color?: string;
  manualTrigger?: boolean;
  poster?: string;
  pluginExtension?: string;
  onEvents?: (
    event: "layer-added" | "layer-removed" | "layer-selected",
    payload?: any,
  ) => void;
}

export interface Layer {
  id: string;
  type: "image" | "text" | "gif";
  name: string;
  visible: boolean;
}

export interface BabylonViewerRef {
  // ... existing methods
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  toggleAutoRotate: () => void;
  togglePerspective: () => void;
  frameModel: () => void;
  setCameraAngle: (alpha: number, beta: number) => void;
  setInteraction: (mode: "pan" | "orbit" | "select" | "transform") => void;
  toggleGizmo: (type: "position" | "rotation" | "scale") => void;
  // Rendering
  setPreset: (preset: string) => void;
  toggleWireframe: () => void;
  toggleShadows: () => void;
  toggleReflections: () => void;
  setDoubleSided: (enabled: boolean) => void;
  // VTO
  setMeshPosition: (x: number, y: number, z: number) => void;
  setMeshRotation: (x: number, y: number, z: number) => void;
  setMeshScaling: (x: number, y: number, z: number) => void;
  setTransparentBackground: (enabled: boolean) => void;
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
  addGifLayer: (url: string) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string) => void;
  // UV Editor
  getKonvaStage: () => Konva.Stage | null;
  attachKonvaTo: (container: HTMLDivElement | null) => void;
  getModelTextureUrl: () => string | null;
  // Info
  getStats: () => { meshes: number; vertices: number; faces: number } | null;
  captureScreenshot: () => void;
}

// ... COLOR_MAP ...

export const BabylonViewer = forwardRef<BabylonViewerRef, BabylonViewerProps>(
  (
    {
      modelUrl,
      pluginExtension = ".glb",
      className = "",
      autoRotate = true,
      color,
      poster,
      onEvents,
    },
    ref,
  ) => {
    // ... refs ...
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
    // Konva Refs
    const stageRef = useRef<Konva.Stage | null>(null);
    const layerRef = useRef<Konva.Layer | null>(null);
    const textureRef = useRef<BABYLON.DynamicTexture | null>(null);
    const draggingNodeRef = useRef<Konva.Node | null>(null);
    const konvaContainerRef = useRef<HTMLDivElement>(null); // Hidden container for Konva

    // State
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isActive, setIsActive] = useState(true);

    const stateRef = useRef({
      wireframe: false,
      shadows: true,
      reflections: true,
      ground: false,
      grid: false,
      axes: false,
      environment: true,
      perspective: true,
      gizmoMode: "none" as "position" | "rotation" | "scale" | "none",
    });

    // Helpers
    const updateTexture = useCallback(() => {
      if (stageRef.current && textureRef.current) {
        const canvas = stageRef.current.toCanvas();
        const ctx = textureRef.current.getContext();
        if (ctx) {
          ctx.clearRect(0, 0, 1024, 1024);
          ctx.drawImage(canvas, 0, 0, 1024, 1024);
          textureRef.current.update();
        }
      }
    }, []);

    const initKonva = useCallback((container?: HTMLDivElement) => {
      if (stageRef.current) {
        // If already exists and we have a new container, just re-attach
        if (container) {
          stageRef.current.container(container);
        }
        return;
      }

      // Create stage - use provided container or a detached div
      const stageContainer = container || document.createElement("div");
      const stage = new Konva.Stage({
        container: stageContainer,
        width: 1024,
        height: 1024,
      });

      const layer = new Konva.Layer();
      stage.add(layer);

      stageRef.current = stage;
      layerRef.current = layer;

      // Initial draw
      layer.draw();
    }, []);

    const addKonvaNode = (
      node: Konva.Node,
      type: "text" | "image" | "gif",
      name: string,
    ) => {
      if (!layerRef.current) initKonva();
      const layer = layerRef.current;
      if (!layer) return;

      const id = Date.now().toString();
      node.id(id);
      node.name(name);
      node.setAttr("type", type); // Custom attr

      // Initial position center
      node.position({ x: 512, y: 512 });

      if (type === "text") {
        const textNode = node as Konva.Text;
        textNode.offsetX(textNode.width() / 2);
        textNode.offsetY(textNode.height() / 2);
      }

      // Enable drag
      node.draggable(true);

      node.on("dragmove", () => {
        updateTexture();
      });

      node.on("transform", () => {
        updateTexture();
      });

      layer.add(node as any); // Type cast to avoid strict Shape issue
      layer.draw();
      updateTexture();

      onEvents?.("layer-added", { id, type, name, visible: true });

      // Helper to find the main mesh with material
      const findTargetMesh = (
        root: BABYLON.AbstractMesh,
      ): BABYLON.AbstractMesh | null => {
        if (
          root.material &&
          (root.material instanceof babylonRef.current!.PBRMaterial ||
            root.material instanceof babylonRef.current!.StandardMaterial)
        ) {
          return root;
        }
        const children = root.getChildMeshes(false);
        for (const child of children) {
          if (
            child.material &&
            (child.material instanceof babylonRef.current!.PBRMaterial ||
              child.material instanceof babylonRef.current!.StandardMaterial)
          ) {
            return child;
          }
        }
        return null;
      };

      // Apply texture to mesh if not already
      if (
        mainMeshRef.current &&
        !textureRef.current &&
        babylonRef.current &&
        sceneRef.current
      ) {
        const BABYLON = babylonRef.current;
        const targetMesh = findTargetMesh(mainMeshRef.current);

        if (targetMesh && targetMesh.material) {
          const mat = targetMesh.material as
            | BABYLON.PBRMaterial
            | BABYLON.StandardMaterial;

          // PRESERVE ORIGINAL TEXTURE
          let originalTextureUrl: string | null = null;
          if (mat instanceof BABYLON.PBRMaterial && mat.albedoTexture) {
            originalTextureUrl = (mat.albedoTexture as BABYLON.Texture).url;
          } else if (
            mat instanceof BABYLON.StandardMaterial &&
            mat.diffuseTexture
          ) {
            originalTextureUrl = (mat.diffuseTexture as BABYLON.Texture).url;
          }

          const applyDynamicTexture = () => {
            const tex = new BABYLON.DynamicTexture(
              "konva_tex",
              { width: 1024, height: 1024 },
              sceneRef.current,
              true,
            );
            tex.hasAlpha = true; // Important for transparency if no bg
            textureRef.current = tex;

            if (mat instanceof BABYLON.PBRMaterial) {
              mat.albedoTexture = tex;
              mat.transparencyMode =
                BABYLON.PBRMaterial.MATERIAL_ALPHATESTANDBLEND;
            } else if (mat instanceof BABYLON.StandardMaterial) {
              mat.diffuseTexture = tex;
              mat.useAlphaFromDiffuseTexture = true;
              mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST;
            }
            updateTexture();
          };

          if (originalTextureUrl) {
            Konva.Image.fromURL(originalTextureUrl, (bgImage) => {
              if (!layerRef.current) return;
              bgImage.width(1024);
              bgImage.height(1024);
              bgImage.setAttr("isBackground", true);
              // Add to bottom
              layerRef.current.add(bgImage);
              bgImage.moveToBottom();
              layerRef.current.draw();
              applyDynamicTexture();
            });
          } else {
            applyDynamicTexture();
          }
        }
      }
    };

    const selectLayerInKonva = (id: string | null) => {
      if (!layerRef.current || !stageRef.current) return;

      // Find node
      const shapes = layerRef.current.getChildren();
      shapes.forEach((shape) => {
        // Simply logic for now, specialized transformer logic would go here
        // For drag we depend on UV picking
      });

      if (id) {
        const node = layerRef.current.findOne("#" + id);
        if (node) {
          // highlight or attach transformer if we were 2D
        }
      }
    };

    const selectMesh = (mesh: BABYLON.AbstractMesh | null) => {
      selectedMeshRef.current = mesh;
      if (gizmoManagerRef.current) {
        if (mesh) {
          gizmoManagerRef.current.attachToMesh(mesh);
          // Notify selection if it's a layer
          // This part is now handled by Konva's selectLayerInKonva
        } else {
          gizmoManagerRef.current.attachToMesh(null);
          onEvents?.("layer-selected", null);
        }
      }
    };

    const updateMeshColor = useCallback((colorInput: string) => {
      if (!mainMeshRef.current || !babylonRef.current) return;
      let hex = colorInput;
      // Assuming COLOR_MAP is defined elsewhere or handled
      // if (COLOR_MAP[colorInput]) {
      //   hex = COLOR_MAP[colorInput];
      // } else if (!colorInput.startsWith("#")) {
      //   return;
      // }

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

    // Helper to find model texture - Enhanced for robustness and selection priority
    // Returns texture URL OR generates a UV wireframe visualization
    const findModelTexture = useCallback((): string | null => {
      if (!mainMeshRef.current || !babylonRef.current) {
        console.log("findModelTexture: No mainMesh or babylon ref");
        return null;
      }
      const BABYLON = babylonRef.current;

      const meshesToSearch: any[] = [];
      // 1. Prioritize SELECTED mesh
      if (selectedMeshRef.current) {
        meshesToSearch.push(selectedMeshRef.current);
      }

      // 2. Add all other meshes
      const allMeshes = mainMeshRef.current.getChildMeshes(true);
      meshesToSearch.push(...allMeshes);

      // Ensure we don't have duplicates and unshift root
      const uniqueMeshes = Array.from(new Set(meshesToSearch));
      if (!uniqueMeshes.includes(mainMeshRef.current as any)) {
        uniqueMeshes.unshift(mainMeshRef.current as any);
      }

      console.log("findModelTexture: Searching", uniqueMeshes.length, "meshes");

      // First, try to find an existing texture
      for (const mesh of uniqueMeshes) {
        if (!mesh.material || !mesh.isEnabled() || !mesh.isVisible) continue;
        const mat = mesh.material as any;

        const textures = [
          mat.albedoTexture,
          mat.diffuseTexture,
          mat.emissiveTexture,
          mat.map,
          mat._albedoTexture,
          mat._diffuseTexture,
        ];

        for (const tex of textures) {
          if (tex && tex.url) {
            console.log("Found texture URL on mesh:", mesh.name, tex.url);
            return tex.url;
          }
          if (tex && tex._canvas) {
            try {
              return tex._canvas.toDataURL();
            } catch (e) { }
          }
        }
      }

      // No texture found - Generate UV wireframe visualization
      console.log("No texture found. Generating UV wireframe map...");
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      // Background
      ctx.fillStyle = "#f0f0f0";
      ctx.fillRect(0, 0, 1024, 1024);

      // Draw UV wireframe for each visible mesh
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 1;

      let drawnAnyTriangles = false;

      for (const mesh of uniqueMeshes) {
        if (!mesh.isEnabled() || !mesh.isVisible) continue;

        // Check if this is actually a Mesh with geometry data (not just TransformNode)
        const meshAsAny = mesh as any;

        // Try multiple ways to get UV data
        let uvs: number[] | Float32Array | null = null;
        let indices: number[] | Uint32Array | Uint16Array | null = null;

        // Method 1: Direct getVerticesData (for Mesh instances)
        if (typeof meshAsAny.getVerticesData === "function") {
          uvs = meshAsAny.getVerticesData(BABYLON.VertexBuffer.UVKind);
          // Also try UV2 if UV1 doesn't exist
          if (!uvs || uvs.length === 0) {
            uvs = meshAsAny.getVerticesData(BABYLON.VertexBuffer.UV2Kind);
          }
        }

        // Method 2: Check _geometry for vertex data
        if ((!uvs || uvs.length === 0) && meshAsAny._geometry) {
          const geo = meshAsAny._geometry;
          if (geo.getVerticesData) {
            uvs = geo.getVerticesData(BABYLON.VertexBuffer.UVKind);
          }
        }

        // Get indices
        if (typeof meshAsAny.getIndices === "function") {
          indices = meshAsAny.getIndices();
        } else if (meshAsAny._geometry?.getIndices) {
          indices = meshAsAny._geometry.getIndices();
        }

        if (!uvs || !indices || uvs.length === 0) {
          console.log("Mesh", mesh.name, "- getVerticesData:", typeof meshAsAny.getVerticesData, "UVs:", uvs?.length || 0);
          continue;
        }

        console.log("Drawing UVs for mesh:", mesh.name, "UVs:", uvs.length / 2, "Indices:", indices.length);

        // Get material color for fill
        let fillColor = "rgba(200, 200, 200, 0.3)";
        if (mesh.material) {
          const mat = mesh.material as any;
          const baseColor = mat.albedoColor || mat.diffuseColor;
          if (baseColor) {
            const r = Math.round(baseColor.r * 255);
            const g = Math.round(baseColor.g * 255);
            const b = Math.round(baseColor.b * 255);
            fillColor = `rgba(${r},${g},${b}, 0.4)`;
          }
        }

        ctx.fillStyle = fillColor;

        // Draw triangles
        for (let i = 0; i < indices.length; i += 3) {
          const i0 = indices[i];
          const i1 = indices[i + 1];
          const i2 = indices[i + 2];

          // UV coordinates (0-1 range) -> canvas coordinates (0-1024)
          const u0 = uvs[i0 * 2] * 1024;
          const v0 = (1 - uvs[i0 * 2 + 1]) * 1024; // Flip V
          const u1 = uvs[i1 * 2] * 1024;
          const v1 = (1 - uvs[i1 * 2 + 1]) * 1024;
          const u2 = uvs[i2 * 2] * 1024;
          const v2 = (1 - uvs[i2 * 2 + 1]) * 1024;

          ctx.beginPath();
          ctx.moveTo(u0, v0);
          ctx.lineTo(u1, v1);
          ctx.lineTo(u2, v2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          drawnAnyTriangles = true;
        }
      }

      if (!drawnAnyTriangles) {
        // Fallback text if no UVs found
        ctx.fillStyle = "#666";
        ctx.font = "48px Arial";
        ctx.textAlign = "center";
        ctx.fillText("No UV Data Available", 512, 512);
      }

      return canvas.toDataURL("image/png");
    }, []);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (cameraRef.current) cameraRef.current.radius -= 2;
      },
      zoomOut: () => {
        if (cameraRef.current) cameraRef.current.radius += 2;
      },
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
          cameraRef.current.useAutoRotationBehavior =
            !cameraRef.current.useAutoRotationBehavior;
        }
      },
      togglePerspective: () => {
        if (!cameraRef.current || !babylonRef.current || !engineRef.current)
          return;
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
          cameraRef.current.orthoTop = null;
          cameraRef.current.orthoBottom = null;
          cameraRef.current.orthoLeft = null;
          cameraRef.current.orthoRight = null;
        }
      },
      frameModel: () => {
        if (sceneRef.current)
          sceneRef.current.createDefaultCameraOrLight(true, true, true);
      },
      setCameraAngle: (alpha: number, beta: number) => {
        if (cameraRef.current) {
          cameraRef.current.alpha = alpha;
          cameraRef.current.beta = beta;
        }
      },
      setInteraction: (mode: "pan" | "orbit" | "select" | "transform") => {
        if (!cameraRef.current || !sceneRef.current) return;

        if (mode === "transform") {
          if (gizmoManagerRef.current) {
            gizmoManagerRef.current.positionGizmoEnabled = true;
            gizmoManagerRef.current.rotationGizmoEnabled = true;
            gizmoManagerRef.current.scaleGizmoEnabled = true;
            if (!selectedMeshRef.current && mainMeshRef.current)
              selectMesh(mainMeshRef.current);
            else if (selectedMeshRef.current)
              gizmoManagerRef.current.attachToMesh(selectedMeshRef.current);
          }
        } else {
          if (gizmoManagerRef.current) {
            gizmoManagerRef.current.positionGizmoEnabled = false;
            gizmoManagerRef.current.rotationGizmoEnabled = false;
            gizmoManagerRef.current.scaleGizmoEnabled = false;
            gizmoManagerRef.current.attachToMesh(null);
          }
        }

        if (mode === "pan") cameraRef.current.panningSensibility = 50;
        else cameraRef.current.panningSensibility = 1000;
      },
      toggleGizmo: (type: "position" | "rotation" | "scale") => {
        if (
          !gizmoManagerRef.current &&
          sceneRef.current &&
          babylonRef.current
        ) {
          const BABYLON = babylonRef.current;
          gizmoManagerRef.current = new BABYLON.GizmoManager(sceneRef.current);
        }
        if (gizmoManagerRef.current) {
          if (type === "position")
            gizmoManagerRef.current.positionGizmoEnabled =
              !gizmoManagerRef.current.positionGizmoEnabled;
          if (type === "rotation")
            gizmoManagerRef.current.rotationGizmoEnabled =
              !gizmoManagerRef.current.rotationGizmoEnabled;
          if (type === "scale")
            gizmoManagerRef.current.scaleGizmoEnabled =
              !gizmoManagerRef.current.scaleGizmoEnabled;
          if (!selectedMeshRef.current && mainMeshRef.current)
            selectMesh(mainMeshRef.current);
        }
      },
      setPreset: (preset: string) => {
        /* Preset implementation - reused from previous logic if needed or simplified */
        if (!cameraRef.current) return;
        // ... simplified preset logic for brevity/correctness
        if (preset === "hero") {
          cameraRef.current.alpha = Math.PI / 4;
          cameraRef.current.beta = Math.PI / 2.5;
        }
        if (preset === "grid") {
          cameraRef.current.alpha = 0;
          cameraRef.current.beta = Math.PI / 2;
        }
      },
      toggleWireframe: () => {
        stateRef.current.wireframe = !stateRef.current.wireframe;
        if (!mainMeshRef.current) return;

        const updateWireframe = (mesh: BABYLON.AbstractMesh) => {
          if (mesh.material) {
            (
              mesh.material as BABYLON.StandardMaterial | BABYLON.PBRMaterial
            ).wireframe = stateRef.current.wireframe;
          }
        };

        updateWireframe(mainMeshRef.current);
        mainMeshRef.current
          .getChildMeshes(false)
          .forEach((child) => updateWireframe(child));
      },
      toggleShadows: () => { },
      toggleReflections: () => { },
      toggleGround: () => {
        if (!sceneRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;
        stateRef.current.ground = !stateRef.current.ground;
        if (stateRef.current.ground && !groundRef.current) {
          groundRef.current = BABYLON.MeshBuilder.CreateGround(
            "ground",
            { width: 20, height: 20 },
            sceneRef.current,
          );
          const mat = new BABYLON.StandardMaterial(
            "groundMat",
            sceneRef.current,
          );
          mat.alpha = 0.5;
          // ...
          mat.alpha = 0.5;
          groundRef.current.material = mat;
          groundRef.current.position.y = -2;
        }
        if (groundRef.current)
          groundRef.current.setEnabled(stateRef.current.ground);
      },
      toggleGrid: () => {
        if (!sceneRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;
        stateRef.current.grid = !stateRef.current.grid;
        if (stateRef.current.grid && !gridRef.current) {
          gridRef.current = BABYLON.MeshBuilder.CreateGround(
            "grid",
            { width: 20, height: 20 },
            sceneRef.current,
          );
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
        if (sceneRef.current)
          sceneRef.current.environmentTexture = stateRef.current.environment
            ? (sceneRef.current as any)._environmentTexture
            : null;
      },
      setDoubleSided: (enabled: boolean) => {
        if (!mainMeshRef.current) return;

        const updateSides = (mesh: BABYLON.AbstractMesh) => {
          if (mesh.material) {
            mesh.material.backFaceCulling = !enabled; // enabled=true means double sided, so backFaceCulling=false
          }
        };

        updateSides(mainMeshRef.current);
        mainMeshRef.current
          .getChildMeshes(false)
          .forEach((child) => updateSides(child));
      },
      setMeshPosition: (x: number, y: number, z: number) => {
        if (mainMeshRef.current) {
          mainMeshRef.current.position.set(x, y, z);
          // Reset camera target to follow? Maybe not for VTO, keep camera static
        }
      },
      setMeshRotation: (x: number, y: number, z: number) => {
        if (mainMeshRef.current) {
          // Additive or absolute? Absolute is probably better for tracking
          if (mainMeshRef.current.rotationQuaternion) {
            // If using quarternions, reset or convert
            mainMeshRef.current.rotationQuaternion = null;
          }
          mainMeshRef.current.rotation.set(x, y, z);
        }
      },
      setMeshScaling: (x: number, y: number, z: number) => {
        if (mainMeshRef.current) {
          mainMeshRef.current.scaling.set(x, x, x); // Uniform scaling for now
        }
      },
      setTransparentBackground: (enabled: boolean) => {
        if (sceneRef.current && babylonRef.current) {
          const BABYLON = babylonRef.current;
          if (enabled) {
            sceneRef.current.clearColor = new BABYLON.Color4(0, 0, 0, 0);
          } else {
            sceneRef.current.clearColor = new BABYLON.Color4(0.9, 0.9, 0.9, 1); // Default grey
          }
        }
      },
      setModelColor: (color: string) => updateMeshColor(color),
      setBackgroundColor: (color: string) => {
        if (sceneRef.current && babylonRef.current && color.startsWith("#")) {
          const BABYLON = babylonRef.current;
          sceneRef.current.clearColor = BABYLON.Color4.FromHexString(
            color + "FF",
          );
        }
      },
      setLightIntensity: (intensity: number) => {
        if (lightRef.current) lightRef.current.intensity = intensity;
      },
      setEnvironment: (env: string) => {
        if (!sceneRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;
        const scene = sceneRef.current;

        // Clean up old environment
        if (scene.environmentTexture) {
          scene.environmentTexture.dispose();
        }

        if (env === "none") {
          scene.environmentTexture = null;
          return;
        }

        let envUrl = env;
        if (env === "studio")
          envUrl = "https://assets.babylonjs.com/environments/studio.env";
        if (env === "parking")
          envUrl = "https://assets.babylonjs.com/environments/parking.env";
        if (env === "room")
          envUrl = "https://assets.babylonjs.com/environments/room.env";

        const envTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(
          envUrl,
          scene,
        );
        scene.environmentTexture = envTexture;

        if (stateRef.current.environment) {
          scene.createDefaultSkybox(envTexture, true, 1000, 0.1);
        }
      },
      addImageLayer: (url: string) => {
        Konva.Image.fromURL(url, (imgNode) => {
          imgNode.width(200);
          imgNode.height(200);
          imgNode.offsetX(100);
          imgNode.offsetY(100);
          addKonvaNode(imgNode, "image", "Image Layer");
        });
      },
      addTextLayer: (
        text: string,
        color: string = "black",
        bg: string = "transparent",
      ) => {
        const textNode = new Konva.Text({
          text: text,
          fontSize: 60,
          fontFamily: "Arial",
          fill: color,
          fontStyle: "bold",
          draggable: true,
        });
        addKonvaNode(textNode, "text", "Text Layer");
      },
      addGifLayer: (url: string) => {
        // Basic image for now, standard Konva doesn't animate GIFs without external loop
        Konva.Image.fromURL(url, (imgNode) => {
          imgNode.width(200);
          imgNode.height(200);
          addKonvaNode(imgNode, "gif", "GIF Layer");
          // TODO: Animate canvas source if needed
        });
      },
      removeLayer: (id: string) => {
        if (!layerRef.current) return;
        const node = layerRef.current.findOne("#" + id);
        if (node) {
          node.destroy();
          layerRef.current.draw();
          updateTexture();
          onEvents?.("layer-removed", id);
        }
      },
      selectLayer: (id: string) => {
        selectLayerInKonva(id);
      },
      getKonvaStage: () => {
        if (!stageRef.current) initKonva();
        return stageRef.current;
      },

      attachKonvaTo: (container: HTMLDivElement | null) => {
        if (!container) return;
        initKonva(container);

        // DELAY to ensure textures are settled
        setTimeout(() => {
          if (layerRef.current && mainMeshRef.current && babylonRef.current) {
            // Check if we already have a background
            const existingBg = layerRef.current.findOne(
              (node: Konva.Node) => node.getAttr("isBackground") === true,
            );
            if (existingBg) return;

            const textureUrl = findModelTexture();
            if (textureUrl) {
              console.log("Found texture:", textureUrl);
              Konva.Image.fromURL(textureUrl, (bgImage) => {
                if (!layerRef.current) return;
                // Clear any placeholders
                layerRef.current
                  .findOne((n: any) => n.getAttr("isPlaceholder"))
                  ?.destroy();

                bgImage.width(1024);
                bgImage.height(1024);
                bgImage.setAttr("isBackground", true);
                bgImage.listening(false);
                layerRef.current.add(bgImage);
                bgImage.moveToBottom();
                layerRef.current.draw();
              }, (err) => {
                console.error("Konva failed to load texture:", err);
              });
            } else {
              console.log("No texture found");
              // Check if we already have a placeholder
              if (
                layerRef.current.findOne((n: any) => n.getAttr("isPlaceholder"))
              )
                return;

              // No texture found - create a placeholder
              const placeholder = new Konva.Rect({
                x: 0,
                y: 0,
                width: 1024,
                height: 1024,
                fill: "#eeeeee", // Lighter grey
              });
              placeholder.setAttr("isBackground", true);
              placeholder.setAttr("isPlaceholder", true);
              placeholder.listening(false);
              layerRef.current.add(placeholder);
              placeholder.moveToBottom();

              // Add centered text
              const text = new Konva.Text({
                x: 512,
                y: 512,
                text: "No Texture Found\n(Model may be untextured)",
                fontSize: 48,
                fontFamily: "Arial",
                fill: "#999",
                align: "center",
              });
              text.offsetX(text.width() / 2);
              text.offsetY(text.height() / 2);
              text.setAttr("isPlaceholder", true);
              text.listening(false);
              layerRef.current.add(text);
              text.moveToBottom();

              layerRef.current.draw();
            }
          }
        }, 100);
      },
      getModelTextureUrl: () => findModelTexture(),
      getStats: () => {
        if (!mainMeshRef.current) return null;
        let meshes = 0,
          vertices = 0,
          faces = 0;
        const count = (mesh: any) => {
          meshes++;
          if (mesh.getTotalVertices) vertices += mesh.getTotalVertices();
          if (mesh.getTotalIndices) faces += mesh.getTotalIndices() / 3;
          mesh.getChildren?.()?.forEach((c: any) => count(c));
        };
        count(mainMeshRef.current);
        return {
          meshes,
          vertices: Math.round(vertices),
          faces: Math.round(faces),
        };
      },
      captureScreenshot: () => {
        if (babylonRef.current && engineRef.current && cameraRef.current) {
          babylonRef.current.Tools.CreateScreenshot(
            engineRef.current,
            cameraRef.current,
            { width: 1920, height: 1080 },
          );
        }
      },
    }));

    // Main effect: Initialize Babylon and load model
    useEffect(() => {
      if (!canvasRef.current || !isActive) return;

      // Cleanup previous engine if exists
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
        sceneRef.current = null;
        // Cleanup Konva layers on engine dispose to avoid stale texture refs
        textureRef.current = null;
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

          // UV PICKING Logic
          const getKonvaNodeAt = (x: number, y: number) => {
            if (!layerRef.current) return null;
            const nodes = layerRef.current.getChildren();
            // Iterate in reverse for z-order
            for (let i = nodes.length - 1; i >= 0; i--) {
              const node = nodes[i];
              const pos = node.position();
              const width = node.width();
              const height = node.height();
              const offsetX = node.offsetX();
              const offsetY = node.offsetY();

              // Simple BBox check assuming center origin or handled offsets
              // Node pos is usually top-left unless offset.
              // Our addKonvaNode sets offset to center for Text.
              // Image layer we set offset to center.

              // Calculate bounds relative to position
              const left = pos.x - offsetX;
              const right = pos.x - offsetX + width;
              const top = pos.y - offsetY;
              const bottom = pos.y - offsetY + height;

              if (x >= left && x <= right && y >= top && y <= bottom) {
                return node;
              }
            }
            return null;
          };

          scene.onPointerObservable.add((pointerInfo) => {
            if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERDOWN) {
              if (
                pointerInfo.pickInfo?.hit &&
                pointerInfo.pickInfo.pickedMesh === mainMeshRef.current
              ) {
                const uv = pointerInfo.pickInfo.getTextureCoordinates();
                if (uv && layerRef.current) {
                  const x = uv.x * 1024;
                  const y = (1 - uv.y) * 1024;

                  const hitNode = getKonvaNodeAt(x, y);
                  if (hitNode) {
                    draggingNodeRef.current = hitNode;
                    selectLayerInKonva(hitNode.id());
                    onEvents?.("layer-selected", hitNode.id());
                  } else {
                    draggingNodeRef.current = null;
                    onEvents?.("layer-selected", null);
                  }
                }
              }
            }

            if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERUP) {
              draggingNodeRef.current = null;
            }

            if (
              pointerInfo.type === BABYLON.PointerEventTypes.POINTERMOVE &&
              isActive
            ) {
              if (
                draggingNodeRef.current &&
                pointerInfo.pickInfo?.hit &&
                pointerInfo.pickInfo.pickedMesh === mainMeshRef.current
              ) {
                const uv = pointerInfo.pickInfo.getTextureCoordinates();
                if (uv) {
                  const x = uv.x * 1024;
                  const y = (1 - uv.y) * 1024;

                  // Move node to new position
                  draggingNodeRef.current.position({ x, y });
                  updateTexture();

                  // Note: Smooth dragging requires offset math, here we snap center to pointer for simplicity
                }
              }
            }
          });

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
              rootMesh
                .getChildMeshes(false)
                .forEach((m: any) => m.computeWorldMatrix(true));

              // Use Babylon's auto-framing camera
              scene.createDefaultCameraOrLight(true, true, true);
              const cam = scene.activeCamera as any;

              // CAPTURE LIGHT
              if (scene.lights.length > 0) {
                lightRef.current = scene.lights[0] as BABYLON.HemisphericLight;
              }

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
        new BABYLON.HemisphericLight(
          "light",
          new BABYLON.Vector3(0, 1, 0),
          scene,
        );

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
    }, [
      modelUrl,
      autoRotate,
      isActive,
      pluginExtension,
      color,
      updateMeshColor,
    ]);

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
  },
);

BabylonViewer.displayName = "BabylonViewer";
