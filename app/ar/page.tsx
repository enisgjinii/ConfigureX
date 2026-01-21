"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as BABYLON from "@babylonjs/core";
import "@babylonjs/loaders";
import { AlertCircle, Loader2 } from "lucide-react";

export default function ARPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const xrHelperRef = useRef<BABYLON.WebXRDefaultExperience | null>(null);
  const searchParams = useSearchParams();
  const modelUrl = searchParams.get("model");
  const token = searchParams.get("token");
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [platform, setPlatform] = useState<"ios" | "android" | "desktop" | "unknown">("unknown");
  const [isXRReady, setIsXRReady] = useState(false);

  // Validate the time-limited token (20 minutes)
  const validateToken = () => {
    if (!token) return false;
    try {
      const decoded = atob(token);
      const [expiresStr] = decoded.split("|");
      const expires = Number(expiresStr);
      if (!Number.isFinite(expires)) return false;
      return Date.now() < expires;
    } catch (e) {
      return false;
    }
  };

  useEffect(() => {
    // Detect platform
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /android/.test(userAgent);

    if (isIOS) {
      setPlatform("ios");
    } else if (isAndroid) {
      setPlatform("android");
    } else {
      setPlatform("desktop");
    }
  }, []);

  useEffect(() => {
    if (!modelUrl || !canvasRef.current) return;

    if (!validateToken()) {
      setError("This AR link is expired or invalid. Please generate a new AR preview.");
      setIsLoading(false);
      return;
    }

    // Wait for platform detection
    if (platform === "unknown") {
      return;
    }

    // iOS - Coming Soon
    if (platform === "ios") {
      setError("AR Preview is coming soon for iOS");
      setIsLoading(false);
      return;
    }

    // Desktop - Not supported
    if (platform === "desktop") {
      setError("AR Preview is only available on mobile devices. Please scan the QR code with your Android phone.");
      setIsLoading(false);
      return;
    }

    // Android - prepare scene and wait for user tap to enter XR
    initScene();
  }, [modelUrl, platform]);

  const initScene = async () => {
    if (!canvasRef.current || engineRef.current) return;

    try {
      setError("");
      setIsLoading(true);

      // Basic availability check
      if (typeof navigator === "undefined" || !(navigator as any).xr) {
        setError("WebXR not available. Please use Chrome or Edge on an AR-capable Android device.");
        setIsLoading(false);
        return;
      }

      // Load scene
      const canvas = canvasRef.current;
      const engine = new BABYLON.Engine(canvas, true, { xrCompatible: true });
      const scene = new BABYLON.Scene(engine);

      // Camera
      const camera = new BABYLON.FreeCamera("camera", new BABYLON.Vector3(0, 1.5, -3), scene);
      camera.setTarget(BABYLON.Vector3.Zero());
      camera.attachControl(canvas, true);

      // Lighting
      const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
      light.intensity = 1;

      // Load model
      const fullModelUrl = modelUrl?.startsWith("http")
        ? modelUrl
        : `${window.location.origin}${modelUrl}`;

      await BABYLON.SceneLoader.AppendAsync("", fullModelUrl, scene);

      // Auto-scale model
      const meshes = scene.meshes.filter((m) => m.name !== "__root__");
      if (meshes.length > 0) {
        const boundingInfo = meshes[0].getHierarchyBoundingVectors();
        const size = boundingInfo.max.subtract(boundingInfo.min);
        const maxDimension = Math.max(size.x, size.y, size.z);
        const scaleFactor = 1 / maxDimension;
        meshes.forEach((mesh) => mesh.scaling.scaleInPlace(scaleFactor));
      }

      engine.runRenderLoop(() => scene.render());

      engineRef.current = engine;
      sceneRef.current = scene;
      setIsXRReady(true);
      setIsLoading(false);
    } catch (err) {
      console.error("Scene load error:", err);
      setError("Failed to load model for AR. Please try again.");
      setIsLoading(false);
    }
  };

  const startAR = async () => {
    if (!sceneRef.current) return;
    try {
      setError("");
      setIsLoading(true);

      // Feature check
      const supported = await (navigator as any).xr?.isSessionSupported?.("immersive-ar");
      if (!supported) {
        setError("WebXR AR session not supported on this device/browser.");
        setIsLoading(false);
        return;
      }

      const xr = await sceneRef.current.createDefaultXRExperienceAsync({
        disableDefaultUI: true,
        sessionMode: "immersive-ar",
        optionalFeatures: ["hit-test", "anchors", "plane-detection", "depth-sensing"],
      });

      if (!xr.baseExperience) {
        throw new Error("WebXR not supported");
      }

      xrHelperRef.current = xr;

      await xr.baseExperience.enterXRAsync("immersive-ar", "local-floor");

      xr.baseExperience.onStateChangedObservable.add((state) => {
        if (state === BABYLON.WebXRState.NOT_IN_XR) {
          engineRef.current?.dispose();
          // Allow page to remain open instead of forced close
        }
      });

      setIsLoading(false);
    } catch (err) {
      console.error("WebXR error:", err);
      setError(
        "Failed to launch AR. Make sure your device supports WebXR and you're using Chrome or Edge on Android, then tap Start AR again."
      );
      setIsLoading(false);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      xrHelperRef.current?.baseExperience?.exitXRAsync().catch(() => undefined);
      xrHelperRef.current?.dispose();
      engineRef.current?.dispose();
      sceneRef.current = null;
      engineRef.current = null;
      xrHelperRef.current = null;
    };
  }, []);

  if (!modelUrl) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white p-6">
        <div className="text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold">No Model Specified</h1>
          <p className="text-sm text-gray-400">Please provide a model URL</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white p-6">
        <div className="text-center space-y-4 max-w-md">
          <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto" />
          <h1 className="text-xl font-bold">AR Not Available</h1>
          <p className="text-sm text-gray-400">{error}</p>
          {platform === "desktop" && (
            <p className="text-xs text-gray-500 mt-4">
              Scan the QR code with your Android phone to view this model in AR
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center text-white z-10">
          <div className="text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin mx-auto" />
            <p className="text-sm">Loading AR Experience...</p>
          </div>
        </div>
      )}
      {!isLoading && platform === "android" && isXRReady && (
        <div className="absolute top-4 left-0 right-0 flex justify-center z-10">
          <button
            onClick={startAR}
            className="px-4 py-2 rounded-md bg-white text-black text-sm font-medium shadow"
          >
            Start AR
          </button>
        </div>
      )}
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
