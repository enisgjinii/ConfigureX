"use client";

import type * as BABYLON from "@babylonjs/core";
import "@babylonjs/core/Materials/Textures/Loaders/envTextureLoader";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import Konva from "konva";
import { fetchModelAsBlob, revokeModelUrl } from "@/lib/model-protection";

interface BabylonViewerProps {
  modelUrl?: string;
  className?: string;
  autoRotate?: boolean;
  color?: string;
  manualTrigger?: boolean;
  poster?: string;
  pluginExtension?: string;
  textureUrl?: string; // External texture URL (e.g., from UV Editor canvas)
  onEvents?: (
    event: "layer-added" | "layer-removed" | "layer-selected" | "mesh-selected",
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
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  toggleAutoRotate: () => void;
  togglePerspective: () => void;
  frameModel: () => void;
  getCameraState: () => {
    alpha: number;
    beta: number;
    radius: number;
    target: { x: number; y: number; z: number };
  } | null;
  applyCameraState: (state: {
    alpha: number;
    beta: number;
    radius: number;
    target: { x: number; y: number; z: number };
  }) => void;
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
  setLightTemperature: (temperature: number) => void;
  setMaterialProperties: (properties: { metallic?: number; roughness?: number; clearcoat?: number }) => void;
  setEnvironment: (env: string) => void;
  // Layers
  addImageLayer: (url: string) => void;
  addTextLayer: (text: string, color?: string, bg?: string) => void;
  addGifLayer: (url: string) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string) => void;
  // Mesh/Part Interaction
  setPartColor: (meshName: string, color: string) => void;
  getMeshNames: () => string[];
  // UV Editor
  getKonvaStage: () => Konva.Stage | null;
  attachKonvaTo: (container: HTMLDivElement | null) => void;
  getModelTextureUrl: (options?: { forceGenerate?: boolean }) => string | null;
  // Info
  getStats: () => { meshes: number; vertices: number; faces: number } | null;
  captureScreenshot: () => void;
  addTextureLayer: (url: string) => void;
  recordVideo: (duration: number, callback: (url: string) => void) => void;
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
      textureUrl,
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
      const fitStageToContainer = (stage: Konva.Stage, c: HTMLDivElement) => {
        const rect = c.getBoundingClientRect();
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        stage.width(width);
        stage.height(height);
        // Keep UV coordinates in 1024-space, scale stage to fit
        const scale = Math.max(0.01, Math.min(width, height) / 1024);
        stage.scale({ x: scale, y: scale });
      };

      if (stageRef.current) {
        // If already exists and we have a new container, just re-attach
        if (container) {
          stageRef.current.container(container);
          fitStageToContainer(stageRef.current, container);
          stageRef.current.draw();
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

      if (container) {
        fitStageToContainer(stage, container);
      }

      const layer = new Konva.Layer();
      stage.add(layer);

      stageRef.current = stage;
      layerRef.current = layer;

      // Initial draw
      layer.draw();
      stage.draw();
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

    const updateMeshPartColor = useCallback((meshName: string, colorInput: string) => {
      if (!sceneRef.current || !babylonRef.current) return;

      const BABYLON = babylonRef.current;
      const r = Number.parseInt(colorInput.slice(1, 3), 16) / 255;
      const g = Number.parseInt(colorInput.slice(3, 5), 16) / 255;
      const b = Number.parseInt(colorInput.slice(5, 7), 16) / 255;

      // Find the exact mesh by name (not includes, exact match)
      const targetMesh = sceneRef.current.meshes.find((mesh: any) => mesh.name === meshName);

      if (targetMesh && targetMesh.material) {
        // Apply color only to this specific mesh
        const mat = targetMesh.material as any;
        if (mat.albedoColor) {
          mat.albedoColor = new BABYLON.Color3(r, g, b);
        } else if (mat.diffuseColor) {
          mat.diffuseColor = new BABYLON.Color3(r, g, b);
        }
      }
    }, []);

    const getMeshNamesFromScene = useCallback(() => {
      if (!sceneRef.current) return [];

      const meshNames: string[] = [];

      // Get all meshes including nested nodes
      const getAllMeshes = (node: any) => {
        // Add this mesh if it has a material (actual geometry, not just transform node)
        if (
          node.name &&
          !node.name.startsWith("__") &&
          node.name !== "ground" &&
          node.name !== "grid" &&
          node !== sceneRef.current?.activeCamera &&
          node.isEnabled() &&
          node.isVisible &&
          node.material // Only include nodes with materials
        ) {
          meshNames.push(node.name);
        }

        // Recursively check children
        if (node.getChildMeshes) {
          node.getChildMeshes(false).forEach((child: any) => getAllMeshes(child));
        }
      };

      sceneRef.current.meshes.forEach((mesh: any) => {
        getAllMeshes(mesh);
      });

      return meshNames;
    }, []);

    const generateUvWireframe = (
      allMeshes: any[],
      BABYLON: any,
    ): string | null => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.fillStyle = "#f0f0f0";
      ctx.fillRect(0, 0, 1024, 1024);
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 1;

      let drawnAnyTriangles = false;

      for (const mesh of allMeshes) {
        if (!mesh.isEnabled() || mesh.isVisible === false) continue;

        const geometrySource: any =
          mesh.getClassName?.() === "InstancedMesh" && (mesh as any).sourceMesh
            ? (mesh as any).sourceMesh
            : mesh;

        const meshAsAny = geometrySource as any;

        let uvs: number[] | Float32Array | null = null;
        let indices: number[] | Uint32Array | Uint16Array | null = null;

        if (typeof meshAsAny.getVerticesData === "function") {
          uvs = meshAsAny.getVerticesData(
            BABYLON.VertexBuffer.UVKind,
            false,
            true,
          );
          if (!uvs || uvs.length === 0) {
            uvs = meshAsAny.getVerticesData(
              BABYLON.VertexBuffer.UV2Kind,
              false,
              true,
            );
          }
        }

        if (
          (!uvs || uvs.length === 0) &&
          meshAsAny._geometry?.getVerticesData
        ) {
          uvs = meshAsAny._geometry.getVerticesData(
            BABYLON.VertexBuffer.UVKind,
          );
        }

        if (typeof meshAsAny.getIndices === "function") {
          indices = meshAsAny.getIndices();
        } else if (meshAsAny._geometry?.getIndices) {
          indices = meshAsAny._geometry.getIndices();
        }

        if (!uvs || !indices || uvs.length === 0 || indices.length === 0) {
          console.log(
            "findModelTexture: Mesh missing UVs or indices",
            mesh.name,
            "UVs",
            uvs?.length || 0,
            "indices",
            indices?.length || 0,
          );
          continue;
        }

        let maxIndex = 0;
        for (let i = 0; i < indices.length; i++) {
          if (indices[i] > maxIndex) maxIndex = indices[i];
        }
        if (maxIndex * 2 + 1 >= uvs.length) {
          console.log(
            "findModelTexture: Skipping mesh due to UV/index mismatch",
            mesh.name,
            "maxIndex",
            maxIndex,
            "uvLength",
            uvs.length,
          );
          continue;
        }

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

        for (let i = 0; i < indices.length; i += 3) {
          const i0 = indices[i];
          const i1 = indices[i + 1];
          const i2 = indices[i + 2];

          const u0 = uvs[i0 * 2] * 1024;
          const v0 = (1 - uvs[i0 * 2 + 1]) * 1024;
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
        ctx.fillStyle = "#666";
        ctx.font = "48px Arial";
        ctx.textAlign = "center";
        ctx.fillText("No UV Data Available", 512, 512);
      }

      return canvas.toDataURL("image/png");
    };

    // Helper to find model texture or synthesize a UV map when none is present
    const findModelTexture = useCallback(
      (options?: { forceGenerate?: boolean }): string | null => {
        if (!sceneRef.current || !babylonRef.current) {
          console.log("findModelTexture: No scene or babylon ref");
          return null;
        }

        const BABYLON = babylonRef.current;
        const scene = sceneRef.current;

        // More robust mesh finding: use all meshes in scene that are not special/hidden
        const allMeshes = scene.meshes.filter(
          (m: any) =>
            m.isEnabled() && 
            (m.isVisible ?? true) && 
            m.name !== "__root__" &&
            m.name !== "skyBox" &&
            !m.name.startsWith("gizmo") &&
            m.material // Only mesh with material matters for UVs
        );

        console.log(
          "findModelTexture: Found",
          allMeshes.length,
          "meshes with material in scene",
        );

        if (!options?.forceGenerate) {
          const textureUrlFromTexture = (tex: any): string | null => {
            if (!tex) return null;
            const internalUrl = tex._texture?.url || tex.url || tex.name;
            return typeof internalUrl === "string" ? internalUrl : null;
          };

          for (const mesh of allMeshes) {
            const mat: any = mesh.material;
            if (!mat) continue;

            const candidate =
              textureUrlFromTexture(mat.albedoTexture || mat.baseTexture) ||
              textureUrlFromTexture(mat.diffuseTexture) ||
              textureUrlFromTexture(mat.emissiveTexture);

            // Avoid bogus URLs (empty, undefined, names without protocol/data)
            const isUsable = (url: string | null) =>
              !!url &&
              (url.startsWith("http") ||
                url.startsWith("data:") ||
                url.startsWith("blob:"));

            if (isUsable(candidate)) {
              console.log(
                "findModelTexture: Using existing material texture for",
                mesh.name,
              );
              return candidate as string;
            }

            if (typeof mat.getActiveTextures === "function") {
              const active = mat.getActiveTextures();
              for (const tex of active) {
                const url = textureUrlFromTexture(tex as any);
                if (isUsable(url)) {
                  console.log(
                    "findModelTexture: Using active texture for",
                    mesh.name,
                  );
                  return url as string;
                }
              }
            }
          }
        }

        console.log(
          "findModelTexture: No texture found. Generating UV wireframe map...",
        );
        return generateUvWireframe(allMeshes, BABYLON);
      },
      [],
    );

    const refreshUvEditorBackground = useCallback(
      (container: HTMLDivElement | null) => {
        if (!container) return;
        konvaContainerRef.current = container;
        initKonva(container);

        // Delay a bit so Babylon buffers are ready (important for remote/library models)
        setTimeout(() => {
          if (!layerRef.current || !babylonRef.current) return;

          // Clear previous background + placeholders so model switches refresh the UV map
          const children = layerRef.current.getChildren();
          for (const node of children) {
            const isBg = (node as any).getAttr("isBackground") === true;
            const isPlaceholder =
              (node as any).getAttr("isPlaceholder") === true;
            if (isBg || isPlaceholder) {
              node.destroy();
            }
          }

          const uvMapUrl = findModelTexture({ forceGenerate: true });

          const loadUvMapBackground = (url: string | null) => {
            if (!url || typeof url !== "string" || !url.startsWith("data:"))
              return false;

            const img = new window.Image();
            img.onload = () => {
              if (!layerRef.current) return;

              const bgImage = new Konva.Image({ image: img, x: 0, y: 0 });
              bgImage.width(1024);
              bgImage.height(1024);
              bgImage.setAttr("isBackground", true);
              bgImage.listening(false);
              layerRef.current.add(bgImage);
              bgImage.moveToBottom();
              layerRef.current.draw();
            };
            img.onerror = (err) => {
              console.error("UV map image failed to load:", err);
            };
            img.src = url;
            return true;
          };

          const loaded = loadUvMapBackground(uvMapUrl);
          if (!loaded) {
            // Fallback placeholder
            const placeholder = new Konva.Rect({
              x: 0,
              y: 0,
              width: 1024,
              height: 1024,
              fill: "#eeeeee",
            });
            placeholder.setAttr("isBackground", true);
            placeholder.setAttr("isPlaceholder", true);
            placeholder.listening(false);
            layerRef.current.add(placeholder);
            placeholder.moveToBottom();

            const text = new Konva.Text({
              x: 512,
              y: 512,
              text: "No UV Data Available",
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
        }, 200);
      },
      [initKonva, findModelTexture],
    );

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
      getCameraState: () => {
        if (!cameraRef.current) return null;
        const target = cameraRef.current.target;
        return {
          alpha: cameraRef.current.alpha,
          beta: cameraRef.current.beta,
          radius: cameraRef.current.radius,
          target: { x: target.x, y: target.y, z: target.z },
        };
      },
      applyCameraState: (state) => {
        if (!cameraRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;
        cameraRef.current.alpha = state.alpha;
        cameraRef.current.beta = state.beta;
        cameraRef.current.radius = state.radius;
        cameraRef.current.setTarget(
          new BABYLON.Vector3(state.target.x, state.target.y, state.target.z),
        );
      },
      toggleAutoRotate: () => {
        if (cameraRef.current) {
          cameraRef.current.useAutoRotationBehavior =
            !cameraRef.current.useAutoRotationBehavior;
        }
      },
      addTextureLayer: (url: string) => {
        if (!layerRef.current) initKonva();
        const img = new window.Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          if (!layerRef.current) return;
          // Remove existing background
          const existing = layerRef.current.getChildren((node) => node.getAttr('isBackground') === true);
          existing.forEach((node) => node.destroy());

          const kImg = new Konva.Image({
            image: img,
            x: 0,
            y: 0,
            width: 1024,
            height: 1024
          });
          kImg.setAttr('isBackground', true);
          layerRef.current.add(kImg);
          kImg.moveToBottom();
          layerRef.current.draw();
          updateTexture();
        };
        img.src = url;
      },
      recordVideo: (duration: number, callback: (url: string) => void) => {
        if (!engineRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;
        // Dynamically check if VideoRecorder exists in the namespace
        if ((BABYLON as any).VideoRecorder) {
          const recorder = new (BABYLON as any).VideoRecorder(engineRef.current);
          recorder.record(null, { duration: duration, fps: 30 }).then((videoBlob: Blob) => {
            const url = URL.createObjectURL(videoBlob);
            callback(url);
          });
        } else {
          console.error("VideoRecorder not available in current Babylon bundle");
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
      setLightTemperature: (temperature: number) => {
        if (lightRef.current && babylonRef.current) {
          const BABYLON = babylonRef.current;
          // Convert Kelvin to RGB color
          let r = 1, g = 1, b = 1;

          if (temperature < 6600) {
            r = 1;
            g = (temperature - 1000) / 4600;
            g = Math.max(0, Math.min(1, g));

            if (temperature < 2000) {
              b = 0;
            } else {
              b = (temperature - 2000) / 4600;
              b = Math.max(0, Math.min(1, b));
            }
          } else {
            r = (10000 - temperature) / 3400;
            r = Math.max(0, Math.min(1, r));
            g = 1;
            b = 1;
          }

          lightRef.current.diffuse = new BABYLON.Color3(r, g, b);
        }
      },
      setMaterialProperties: (properties: { metallic?: number; roughness?: number; clearcoat?: number }) => {
        if (!mainMeshRef.current || !babylonRef.current) return;
        const BABYLON = babylonRef.current;

        const updateMaterial = (mesh: any) => {
          if (mesh.material) {
            if (mesh.material instanceof BABYLON.PBRMaterial) {
              if (properties.metallic !== undefined) {
                mesh.material.metallic = properties.metallic;
              }
              if (properties.roughness !== undefined) {
                mesh.material.roughness = properties.roughness;
              }
            } else if (mesh.material instanceof BABYLON.StandardMaterial) {
              if (properties.roughness !== undefined) {
                mesh.material.specularPower = 128 * (1 - properties.roughness);
              }
            }
          }
          if (mesh.getChildren) {
            mesh.getChildren().forEach((child: any) => updateMaterial(child));
          }
        };

        updateMaterial(mainMeshRef.current);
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
        // Check if env is already a full URL
        if (env.startsWith("http")) {
          envUrl = env;
        } else if (env === "studio") {
          envUrl = "https://assets.babylonjs.com/environments/studio.env";
        } else if (env === "parking") {
          envUrl = "https://assets.babylonjs.com/environments/parking.env";
        } else if (env === "room") {
          envUrl = "https://assets.babylonjs.com/environments/room.env";
        }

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
      // Mesh/Part Interaction
      setPartColor: (meshName: string, color: string) => {
        updateMeshPartColor(meshName, color);
      },
      getMeshNames: () => {
        return getMeshNamesFromScene();
      },
      getKonvaStage: () => {
        if (!stageRef.current) initKonva();
        return stageRef.current;
      },

      attachKonvaTo: (container: HTMLDivElement | null) => {
        refreshUvEditorBackground(container);
      },
      getModelTextureUrl: (options?: { forceGenerate?: boolean }) =>
        findModelTexture(options),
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
              // Check for mesh part click
              if (pointerInfo.pickInfo?.hit && pointerInfo.pickInfo.pickedMesh) {
                const pickedMesh = pointerInfo.pickInfo.pickedMesh;

                // Only select meshes that have a material (actual geometry, not groups/transforms)
                // Skip main mesh, helper meshes, and meshes without materials
                if (
                  pickedMesh !== mainMeshRef.current &&
                  pickedMesh.name &&
                  !pickedMesh.name.startsWith("__") &&
                  pickedMesh.material // Only pick meshes with materials (not empty groups)
                ) {
                  const meshName = pickedMesh.name;

                  // Get the current color of the mesh
                  const material = pickedMesh.material as any;
                  let currentColor = "#ffffff";

                  if (material?.albedoColor) {
                    const color = material.albedoColor;
                    currentColor = `#${Math.round(color.r * 255).toString(16).padStart(2, "0")}${Math.round(color.g * 255).toString(16).padStart(2, "0")}${Math.round(color.b * 255).toString(16).padStart(2, "0")}`;
                  } else if (material?.diffuseColor) {
                    const color = material.diffuseColor;
                    currentColor = `#${Math.round(color.r * 255).toString(16).padStart(2, "0")}${Math.round(color.g * 255).toString(16).padStart(2, "0")}${Math.round(color.b * 255).toString(16).padStart(2, "0")}`;
                  }

                  onEvents?.("mesh-selected", {
                    meshName,
                    currentColor,
                    pickedPoint: pointerInfo.pickInfo.hit
                      ? { x: pointerInfo.pickInfo.pickedPoint?.x, y: pointerInfo.pickInfo.pickedPoint?.y }
                      : null,
                  });
                  return;
                }
              }

              // Original layer selection logic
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
              // PROTECTION: Convert model URL to blob URL to hide from Network tab
              let protectedUrl = modelUrl;
              let blobUrl: string | null = null;

              // Only convert non-blob URLs
              if (
                !modelUrl.startsWith("blob:") &&
                !modelUrl.startsWith("data:")
              ) {
                try {
                  blobUrl = await fetchModelAsBlob(modelUrl);
                  protectedUrl = blobUrl;
                  console.log("[Model Protection] Loaded model as blob URL");
                } catch (e) {
                  // Fallback to original URL if blob conversion fails
                  console.warn(
                    "[Model Protection] Blob conversion failed, using original URL:",
                    e,
                  );
                  protectedUrl = modelUrl;
                }
              }

              const result = await BABYLON.SceneLoader.ImportMeshAsync(
                "",
                "",
                protectedUrl,
                scene,
                null,
                pluginExtension || undefined,
              );

              // Revoke blob URL after model is loaded to prevent reuse
              if (blobUrl) {
                // Delay revocation slightly to ensure model buffers are parsed
                setTimeout(() => {
                  revokeModelUrl(blobUrl!);
                  console.log("[Model Protection] Blob URL revoked");
                }, 2000);
              }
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

              // Enable double-sided materials and individual picking for all nodes
              result.meshes.forEach((m: any) => {
                if (m.material) {
                  m.material.backFaceCulling = false;
                }
                // Enable picking for each individual node/mesh
                m.isPickable = true;
              });

              // Also enable picking for all child nodes recursively
              const enablePickingRecursive = (node: any) => {
                node.isPickable = true;
                if (node.getChildMeshes) {
                  node.getChildMeshes(false).forEach((child: any) => {
                    child.isPickable = true;
                    enablePickingRecursive(child);
                  });
                }
              };
              enablePickingRecursive(rootMesh);

              // If UV editor is open (Konva already attached), refresh UV background for this model.
              if (konvaContainerRef.current) {
                refreshUvEditorBackground(konvaContainerRef.current);
              }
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
      onEvents,
      refreshUvEditorBackground,
      updateTexture,
    ]);

    // Effect: Apply external textureUrl (from UV Editor) to model
    useEffect(() => {
      if (!textureUrl || !mainMeshRef.current || !babylonRef.current || !sceneRef.current) return;

      const BABYLON = babylonRef.current;

      // Create texture from data URL
      const texture = new BABYLON.Texture(textureUrl, sceneRef.current, false, true);
      texture.hasAlpha = true;
      // Flip Y if needed - Konva exports top-left, Babylon might expect bottom-left depending on UVs
      // texture.vScale = -1; // Often needed for GLB uvs if drawing looks flipped

      // Recursively apply to ALL meshes with material
      const applyTextureToHierarchy = (node: BABYLON.Node) => {
        if (node instanceof BABYLON.AbstractMesh) {
          if (node.material) {
             const mat = node.material as BABYLON.PBRMaterial | BABYLON.StandardMaterial;
             if (mat instanceof BABYLON.PBRMaterial) {
               mat.albedoTexture = texture;
               mat.transparencyMode = BABYLON.PBRMaterial.MATERIAL_ALPHATESTANDBLEND;
             } else if (mat instanceof BABYLON.StandardMaterial) {
               mat.diffuseTexture = texture;
               mat.useAlphaFromDiffuseTexture = true;
               mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST;
             }
          }
        }
        
        if (node.getChildren) {
          node.getChildren().forEach(child => applyTextureToHierarchy(child));
        }
      };

      applyTextureToHierarchy(mainMeshRef.current);
    }, [textureUrl]);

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
            <Image
              src={poster}
              alt="3D Model Preview"
              fill
              className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              sizes="100vw"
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
