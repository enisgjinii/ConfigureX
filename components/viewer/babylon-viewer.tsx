"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useConfiguratorStore } from "@/lib/store"
import { viewerEvents, VIEWER_EVENTS } from "@/lib/viewer-events"
import { Loader2 } from "lucide-react"

interface BabylonViewerProps {
  modelUrl?: string
  className?: string
  autoRotate?: boolean
}

const COLOR_MAP: Record<string, string> = {
  emerald: "#10b981",
  ocean: "#0ea5e9",
  sunset: "#f97316",
  rose: "#f43f5e",
  slate: "#64748b",
  gold: "#eab308",
}

const CAMERA_PRESETS = {
  front: { alpha: Math.PI / 2, beta: Math.PI / 2, radius: 5 },
  back: { alpha: -Math.PI / 2, beta: Math.PI / 2, radius: 5 },
  left: { alpha: 0, beta: Math.PI / 2, radius: 5 },
  right: { alpha: Math.PI, beta: Math.PI / 2, radius: 5 },
  top: { alpha: Math.PI / 2, beta: 0.1, radius: 5 },
  reset: { alpha: Math.PI / 2, beta: Math.PI / 3, radius: 5 },
}

export function BabylonViewer({ modelUrl, className = "", autoRotate = false }: BabylonViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<any>(null)
  const sceneRef = useRef<any>(null)
  const cameraRef = useRef<any>(null)
  const mainMeshRef = useRef<any>(null)
  const babylonRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { selectedMaterials, engravingText } = useConfiguratorStore()

  const updateMeshColor = useCallback((colorId: string) => {
    if (!mainMeshRef.current || !babylonRef.current) return

    const hex = COLOR_MAP[colorId]
    if (!hex) return

    const BABYLON = babylonRef.current
    const r = Number.parseInt(hex.slice(1, 3), 16) / 255
    const g = Number.parseInt(hex.slice(3, 5), 16) / 255
    const b = Number.parseInt(hex.slice(5, 7), 16) / 255

    if (mainMeshRef.current.material) {
      if (mainMeshRef.current.material.albedoColor) {
        mainMeshRef.current.material.albedoColor = new BABYLON.Color3(r, g, b)
      } else if (mainMeshRef.current.material.diffuseColor) {
        mainMeshRef.current.material.diffuseColor = new BABYLON.Color3(r, g, b)
      }
    }
  }, [])

  const animateCameraTo = useCallback((preset: keyof typeof CAMERA_PRESETS) => {
    if (!cameraRef.current || !sceneRef.current || !babylonRef.current) return

    const BABYLON = babylonRef.current
    const camera = cameraRef.current
    const target = CAMERA_PRESETS[preset]

    // Animate alpha
    const alphaAnim = new BABYLON.Animation(
      "alphaAnim",
      "alpha",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    )
    alphaAnim.setKeys([
      { frame: 0, value: camera.alpha },
      { frame: 30, value: target.alpha },
    ])

    // Animate beta
    const betaAnim = new BABYLON.Animation(
      "betaAnim",
      "beta",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    )
    betaAnim.setKeys([
      { frame: 0, value: camera.beta },
      { frame: 30, value: target.beta },
    ])

    // Animate radius
    const radiusAnim = new BABYLON.Animation(
      "radiusAnim",
      "radius",
      60,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT,
    )
    radiusAnim.setKeys([
      { frame: 0, value: camera.radius },
      { frame: 30, value: target.radius },
    ])

    camera.animations = [alphaAnim, betaAnim, radiusAnim]
    sceneRef.current.beginAnimation(camera, 0, 30, false)
  }, [])

  const takeSnapshot = useCallback(() => {
    if (!canvasRef.current) return null
    return canvasRef.current.toDataURL("image/png")
  }, [])

  useEffect(() => {
    if (!canvasRef.current) return

    let mounted = true

    const initBabylon = async () => {
      try {
        const BABYLON = await import("@babylonjs/core")
        await import("@babylonjs/loaders/glTF")

        if (!mounted || !canvasRef.current) return

        babylonRef.current = BABYLON

        const engine = new BABYLON.Engine(canvasRef.current, true, {
          preserveDrawingBuffer: true,
          stencil: true,
        })
        engineRef.current = engine

        const scene = new BABYLON.Scene(engine)
        scene.clearColor = new BABYLON.Color4(0, 0, 0, 0) // Transparent background
        sceneRef.current = scene

        const camera = new BABYLON.ArcRotateCamera("camera", Math.PI / 2, Math.PI / 3, 5, BABYLON.Vector3.Zero(), scene)
        camera.attachControl(canvasRef.current, true)
        camera.lowerRadiusLimit = 2
        camera.upperRadiusLimit = 15
        camera.wheelPrecision = 50
        camera.panningSensibility = 500
        if (autoRotate) {
          camera.useAutoRotationBehavior = true;
          camera.autoRotationBehavior.idleRotationSpeed = 0.5;
        }
        cameraRef.current = camera

        const hemiLight = new BABYLON.HemisphericLight("hemiLight", new BABYLON.Vector3(0, 1, 0), scene)
        hemiLight.intensity = 0.7

        const dirLight = new BABYLON.DirectionalLight("dirLight", new BABYLON.Vector3(-1, -2, -1), scene)
        dirLight.intensity = 0.8
        dirLight.position = new BABYLON.Vector3(5, 10, 5)

        const fillLight = new BABYLON.DirectionalLight("fillLight", new BABYLON.Vector3(1, 0, 1), scene)
        fillLight.intensity = 0.3

        scene.environmentTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(
          "https://playground.babylonjs.com/textures/environment.dds",
          scene,
        )

        if (modelUrl) {
          try {
            const result = await BABYLON.SceneLoader.ImportMeshAsync("", "", modelUrl, scene)
            const boundingInfo = result.meshes[0].getHierarchyBoundingVectors()
            const size = boundingInfo.max.subtract(boundingInfo.min)
            const maxDim = Math.max(size.x, size.y, size.z)
            const scale = 2 / maxDim
            result.meshes.forEach((mesh) => {
              mesh.scaling = new BABYLON.Vector3(scale, scale, scale)
            })
            const center = boundingInfo.min.add(boundingInfo.max).scale(0.5 * scale)
            result.meshes[0].position = center.negate()
            mainMeshRef.current = result.meshes[1] || result.meshes[0]
          } catch (loadError) {
            console.error("Failed to load model:", loadError)
            createPlaceholderModel(BABYLON, scene)
          }
        } else {
          createPlaceholderModel(BABYLON, scene)
        }

        engine.runRenderLoop(() => {
          scene.render()
        })

        const handleResize = () => engine.resize()
        window.addEventListener("resize", handleResize)

        setIsLoading(false)

        return () => {
          window.removeEventListener("resize", handleResize)
        }
      } catch (err) {
        console.error("Babylon.js initialization error:", err)
        setError("Failed to initialize 3D viewer")
        setIsLoading(false)
      }
    }

    const createPlaceholderModel = (BABYLON: any, scene: any) => {
      const box = BABYLON.MeshBuilder.CreateBox(
        "box",
        {
          size: 1.5,
          updatable: true,
        },
        scene,
      )

      const material = new BABYLON.PBRMaterial("boxMat", scene)
      material.albedoColor = new BABYLON.Color3(0.3, 0.8, 0.5)
      material.metallic = 0.2
      material.roughness = 0.5
      box.material = material
      mainMeshRef.current = box

      // Subtle idle rotation
      let angle = 0
      scene.registerBeforeRender(() => {
        angle += 0.003
        box.rotation.y = angle
      })
    }

    initBabylon()

    return () => {
      mounted = false
      if (engineRef.current) {
        engineRef.current.dispose()
      }
    }
  }, [modelUrl, autoRotate])

  useEffect(() => {
    const unsubColor = viewerEvents.on(VIEWER_EVENTS.SET_COLOR, (colorId: string) => {
      updateMeshColor(colorId)
    })

    const unsubCamera = viewerEvents.on(VIEWER_EVENTS.SET_CAMERA, (preset: keyof typeof CAMERA_PRESETS) => {
      animateCameraTo(preset)
    })

    const unsubSnapshot = viewerEvents.on(VIEWER_EVENTS.TAKE_SNAPSHOT, () => {
      const dataUrl = takeSnapshot()
      if (dataUrl) {
        const link = document.createElement("a")
        link.download = "configuration.png"
        link.href = dataUrl
        link.click()
      }
    })

    return () => {
      unsubColor()
      unsubCamera()
      unsubSnapshot()
    }
  }, [updateMeshColor, animateCameraTo, takeSnapshot])

  useEffect(() => {
    const bodyColor = selectedMaterials["body"]?.colorId
    if (bodyColor) {
      updateMeshColor(bodyColor)
    }
  }, [selectedMaterials, updateMeshColor])

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-card rounded-lg ${className}`}>
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-card/80 rounded-lg z-10">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}
      <canvas ref={canvasRef} className="w-full h-full rounded-lg outline-none focus:outline-none" style={{ touchAction: "none" }} />
    </div>
  )
}
