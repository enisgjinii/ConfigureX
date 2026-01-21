"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScanFace, Loader2, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ARPreviewProps {
  modelUrl?: string;
  modelName?: string;
  className?: string;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "outline" | "ghost";
}

type Platform = "ios" | "android" | "desktop";

export function ARPreview({
  modelUrl,
  modelName = "3D Model",
  className,
  size = "default",
  variant = "default",
}: ARPreviewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [platform, setPlatform] = useState<Platform>("desktop");

  useEffect(() => {
    detectPlatform();
  }, []);

  const detectPlatform = () => {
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
  };

  const handleARClick = async () => {
    if (!modelUrl) {
      alert("No model loaded");
      return;
    }

    if (platform === "ios") {
      alert("AR Preview Coming Soon for iOS");
      return;
    }

    if (platform === "desktop") {
      alert("AR Preview is only available on mobile devices");
      return;
    }

    // Android WebXR
    setIsLoading(true);
    try {
      await launchWebXR();
    } catch (error) {
      console.error("WebXR error:", error);
      alert("Failed to launch AR. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const launchWebXR = async () => {
    if (!modelUrl) return;

    try {
      const BABYLON = await import("@babylonjs/core");
      await import("@babylonjs/loaders/glTF");

      // Create a dedicated canvas for WebXR
      const arCanvas = document.createElement("canvas");
      arCanvas.id = "webxr-canvas";
      arCanvas.style.width = "100%";
      arCanvas.style.height = "100%";
      arCanvas.style.position = "fixed";
      arCanvas.style.top = "0";
      arCanvas.style.left = "0";
      arCanvas.style.zIndex = "9999";
      document.body.appendChild(arCanvas);

      let engine: InstanceType<typeof BABYLON.Engine> | null = null;

      try {
        // Create engine for WebXR
        engine = new BABYLON.Engine(arCanvas, true, {
          preserveDrawingBuffer: true,
          stencil: true,
          antialias: true,
        });

        // Handle window resize
        window.addEventListener("resize", () => {
          engine?.resize();
        });

        // Create scene
        const scene = new BABYLON.Scene(engine);
        scene.clearColor = new BABYLON.Color4(0, 0, 0, 1);
        scene.collisionsEnabled = true;

        // Load model
        await BABYLON.SceneLoader.AppendAsync("", modelUrl, scene);

        // Setup camera
        const camera = new BABYLON.UniversalCamera(
          "camera",
          new BABYLON.Vector3(0, 0, -5),
          scene
        );
        camera.attachControl(arCanvas, true);
        scene.activeCamera = camera;

        // Setup lighting
        new BABYLON.HemisphericLight(
          "light",
          new BABYLON.Vector3(0, 1, 0),
          scene
        ).intensity = 1;
        new BABYLON.PointLight(
          "pointLight",
          new BABYLON.Vector3(10, 10, 10),
          scene
        ).intensity = 0.5;

        // Create default XR experience
        const xr = await scene.createDefaultXRExperienceAsync({
          uiOptions: {
            sessionMode: "immersive-ar",
            referenceSpaceType: "local-floor",
          },
          optionalFeatures: [
            "hit-test",
            "dom-overlay",
            "dom-overlay-for-handheld-ar",
          ],
        });

        // Enter AR session
        if (xr.baseExperience) {
          await xr.baseExperience.enterXRAsync("immersive-ar", "local-floor");
        }

        // Render loop
        engine.runRenderLoop(() => {
          scene.render();
        });

        // Handle exit AR
        if (xr.baseExperience) {
          xr.baseExperience.onStateChangedObservable.add((state) => {
            if (state === BABYLON.WebXRState.NOT_IN_XR) {
              engine?.dispose();
              if (document.body.contains(arCanvas)) {
                document.body.removeChild(arCanvas);
              }
            }
          });
        }
      } catch (innerError) {
        console.error("WebXR setup error:", innerError);
        engine?.dispose();
        if (document.body.contains(arCanvas)) {
          document.body.removeChild(arCanvas);
        }
        throw innerError;
      }
    } catch (error) {
      console.error("WebXR error:", error);
      throw new Error(
        "WebXR not available. Please use Chrome 79+ on Android with WebXR support."
      );
    }
  };

  const getButtonContent = () => {
    if (isLoading) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }

    if (platform === "ios") {
      return (
        <>
          <Smartphone className="w-4 h-4" />
          {size !== "sm" && <span>Coming Soon (iOS)</span>}
        </>
      );
    }

    return (
      <>
        <ScanFace className="w-4 h-4" />
        <span>AR Preview</span>
      </>
    );
  };

  const getTooltipText = () => {
    if (platform === "ios") {
      return "AR Preview coming soon for iOS";
    }
    if (platform === "desktop") {
      return "AR Preview available on mobile devices only";
    }
    return "View in Augmented Reality (Android)";
  };

  // Don't render anything on iOS
  if (platform === "ios") {
    return null;
  }

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={variant}
            size={size}
            onClick={handleARClick}
            disabled={isLoading || !modelUrl}
            className={cn("gap-2", className)}
          >
            {getButtonContent()}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{getTooltipText()}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
