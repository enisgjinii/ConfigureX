"use client"

import * as BABYLON from "@babylonjs/core"
import "@babylonjs/loaders" // Enables all loaders (GLTF, OBJ, STL)
import { useEffect, useRef, useState } from "react"
import { Loader2, Box } from "lucide-react"
import { useIsMobile } from "@/hooks/use-mobile"

interface MarketplaceModelViewerProps {
    modelUrl: string
    className?: string
}

export function MarketplaceModelViewer({ modelUrl, className = "" }: MarketplaceModelViewerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const engineRef = useRef<any>(null)
    const sceneRef = useRef<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isInView, setIsInView] = useState(false)
    const [hasInited, setHasInited] = useState(false)
    const isMobile = useIsMobile()
    const [isARSupported, setIsARSupported] = useState(false)

    const handleEnterAR = async () => {
        if (!sceneRef.current) return
        try {
            setIsLoading(true)
            const xr = await sceneRef.current.createDefaultXRExperienceAsync({
                uiOptions: {
                    sessionMode: "immersive-ar",
                    referenceSpaceType: "local-floor"
                },
                optionalFeatures: true
            })
            // Enter AR immediately
            if (xr && xr.baseExperience) {
                await xr.baseExperience.enterXRAsync("immersive-ar", "local-floor")
            }
        } catch (e) {
            console.error("AR Not supported or failed", e)
        } finally {
            setIsLoading(false)
        }
    }

    // Intersection Observer for Lazy Loading
    useEffect(() => {
        if (!canvasRef.current) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsInView(entry.isIntersecting)
                if (entry.isIntersecting) {
                    setHasInited(true)
                }
            },
            { rootMargin: "100px" }
        )

        observer.observe(canvasRef.current)

        return () => observer.disconnect()
    }, [])

    // Render loop control
    useEffect(() => {
        if (!engineRef.current || !sceneRef.current) return

        if (isInView) {
            engineRef.current.runRenderLoop(() => {
                sceneRef.current.render()
            })
        } else {
            engineRef.current.stopRenderLoop()
        }
    }, [isInView])

    useEffect(() => {
        if (!hasInited || !canvasRef.current) return

        let mounted = true

        const handleResize = () => {
            if (engineRef.current) {
                engineRef.current.resize()
            }
        }

        window.addEventListener("resize", handleResize)

        const initBabylon = async () => {
            try {
                // Dynamic import to avoid SSR issues
                const BABYLON = await import("@babylonjs/core")
                await import("@babylonjs/loaders/glTF")

                if (!mounted || !canvasRef.current) return

                // Optimized engine - enable antialias for better quality
                const engine = new BABYLON.Engine(canvasRef.current, true, {
                    preserveDrawingBuffer: false,
                    stencil: false,
                    antialias: true, // Better quality
                    powerPreference: "default"
                })
                engineRef.current = engine

                const scene = new BABYLON.Scene(engine)
                scene.clearColor = new BABYLON.Color4(0, 0, 0, 0)
                sceneRef.current = scene

                // Camera - slightly further back for better framing
                const camera = new BABYLON.ArcRotateCamera(
                    "camera",
                    Math.PI / 2,
                    Math.PI / 2.5,
                    5, // Increased radius for better view
                    BABYLON.Vector3.Zero(),
                    scene
                )
                camera.lowerRadiusLimit = 3
                camera.upperRadiusLimit = 10
                camera.useAutoRotationBehavior = true
                if (camera.autoRotationBehavior) {
                    camera.autoRotationBehavior.idleRotationSpeed = 0.5
                }

                // Better Lighting - Hemisphere + Directional for depth
                const hemiLight = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene)
                hemiLight.intensity = 0.8
                hemiLight.specular = new BABYLON.Color3(0.2, 0.2, 0.2)

                const dirLight = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-1, -2, -1), scene)
                dirLight.intensity = 0.6

                // Load Model
                try {
                    const result = await BABYLON.SceneLoader.ImportMeshAsync("", "", modelUrl, scene)
                    const rootMesh = result.meshes[0]

                    // Normalize Scale & Position - auto-center
                    const hierarchy = rootMesh.getHierarchyBoundingVectors(true)
                    const size = hierarchy.max.subtract(hierarchy.min)
                    const maxDim = Math.max(size.x, size.y, size.z)
                    const targetSize = 3 // Slightly larger for better visibility
                    const scale = targetSize / maxDim
                    const center = hierarchy.min.add(hierarchy.max).scale(0.5)

                    rootMesh.scaling = new BABYLON.Vector3(scale, scale, scale)
                    rootMesh.position = center.scale(-scale)
                    rootMesh.rotation = BABYLON.Vector3.Zero()

                    // Optimize meshes
                    result.meshes.forEach(m => {
                        m.isPickable = false
                        m.doNotSyncBoundingInfo = true
                        m.alwaysSelectAsActiveMesh = true
                    })


                } catch (err) {
                    console.error("Failed to load model", err)
                }

                if (!mounted) return

                setIsLoading(false)

                // Start render loop immediately
                if (engine.isDisposed) return
                engine.runRenderLoop(() => {
                    scene.render()
                })


            } catch (err) {
                console.error("Babylon init error", err)
                setIsLoading(false)
            }
        }

        initBabylon()

        return () => {
            mounted = false
            window.removeEventListener("resize", handleResize)
            if (engineRef.current) {
                engineRef.current.dispose()
                engineRef.current = null
            }
        }
    }, [hasInited, modelUrl])

    return (
        <div className={`relative w-full h-full ${className}`}>
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
            )}
            <canvas
                ref={canvasRef}
                className="w-full h-full outline-none"
                style={{ touchAction: "none" }}
            />

            {isMobile && !isLoading && (
                <button
                    onClick={handleEnterAR}
                    className="absolute bottom-4 right-4 z-20 flex items-center gap-2 px-4 py-2 bg-black/50 hover:bg-black/70 backdrop-blur-md text-white rounded-full transition-all"
                >
                    <Box className="w-4 h-4" />
                    <span className="text-sm font-medium">View in AR</span>
                </button>
            )}
        </div>
    )
}
