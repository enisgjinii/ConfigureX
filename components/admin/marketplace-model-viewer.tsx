"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"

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

        const initBabylon = async () => {
            try {
                const BABYLON = await import("@babylonjs/core")
                await import("@babylonjs/loaders/glTF")

                if (!mounted || !canvasRef.current) return

                const engine = new BABYLON.Engine(canvasRef.current, true, {
                    preserveDrawingBuffer: true,
                    stencil: true,
                    antialias: true
                })
                engineRef.current = engine

                const scene = new BABYLON.Scene(engine)
                scene.clearColor = new BABYLON.Color4(0, 0, 0, 0)
                sceneRef.current = scene

                // Camera
                const camera = new BABYLON.ArcRotateCamera(
                    "camera",
                    Math.PI / 2,
                    Math.PI / 2.5,
                    4,
                    BABYLON.Vector3.Zero(),
                    scene
                )
                // Disable controls for thumbnail, only auto-rotate
                // camera.attachControl(canvasRef.current, true) 
                camera.useAutoRotationBehavior = true
                if (camera.autoRotationBehavior) {
                    camera.autoRotationBehavior.idleRotationSpeed = 1.0
                }

                // Lights
                const hemiLight = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene)
                hemiLight.intensity = 0.8

                const dirLight = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-1, -2, -1), scene)
                dirLight.position = new BABYLON.Vector3(20, 40, 20)
                dirLight.intensity = 1.2

                // Load Model
                try {
                    const result = await BABYLON.SceneLoader.ImportMeshAsync("", "", modelUrl, scene)
                    const rootMesh = result.meshes[0]

                    // Normalize Scale & Position
                    const hierarchy = rootMesh.getHierarchyBoundingVectors(true)
                    const size = hierarchy.max.subtract(hierarchy.min)
                    const maxDim = Math.max(size.x, size.y, size.z)
                    const targetSize = 2.5
                    const scale = targetSize / maxDim
                    const center = hierarchy.min.add(hierarchy.max).scale(0.5)

                    rootMesh.scaling = new BABYLON.Vector3(scale, scale, scale)
                    rootMesh.position = center.scale(-scale)
                    rootMesh.rotation = BABYLON.Vector3.Zero()

                } catch (err) {
                    console.error("Failed to load model", err)
                }

                setIsLoading(false)

                const handleResize = () => engine.resize()
                window.addEventListener("resize", handleResize)

                return () => window.removeEventListener("resize", handleResize)
            } catch (err) {
                console.error("Babylon init error", err)
                setIsLoading(false)
            }
        }

        initBabylon()

        return () => {
            mounted = false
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
        </div>
    )
}
