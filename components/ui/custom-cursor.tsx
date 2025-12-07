"use client"

import { useEffect, useState, createContext, useContext } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { cn } from "@/lib/utils"

const CursorContext = createContext({
    cursorVariant: "default",
    setCursorVariant: (variant: "default" | "text" | "button") => { },
})

export const useCursor = () => useContext(CursorContext)

export const CursorProvider = ({ children }: { children: React.ReactNode }) => {
    const [cursorVariant, setCursorVariant] = useState<"default" | "text" | "button">("default")

    return (
        <CursorContext.Provider value={{ cursorVariant, setCursorVariant }}>
            {children}
        </CursorContext.Provider>
    )
}

export const CustomCursor = () => {
    const { cursorVariant } = useCursor()
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    // Main dot spring
    const mainSmoothOptions = { damping: 20, stiffness: 300, mass: 0.5 }
    const mainX = useSpring(mouseX, mainSmoothOptions)
    const mainY = useSpring(mouseY, mainSmoothOptions)

    // Wave trails - multiple springs with increasing delay/looseness
    const wave1X = useSpring(mouseX, { damping: 20, stiffness: 200, mass: 0.8 })
    const wave1Y = useSpring(mouseY, { damping: 20, stiffness: 200, mass: 0.8 })

    const wave2X = useSpring(mouseX, { damping: 20, stiffness: 150, mass: 1.0 })
    const wave2Y = useSpring(mouseY, { damping: 20, stiffness: 150, mass: 1.0 })

    const wave3X = useSpring(mouseX, { damping: 20, stiffness: 100, mass: 1.2 })
    const wave3Y = useSpring(mouseY, { damping: 20, stiffness: 100, mass: 1.2 })

    const wave4X = useSpring(mouseX, { damping: 20, stiffness: 50, mass: 1.4 })
    const wave4Y = useSpring(mouseY, { damping: 20, stiffness: 50, mass: 1.4 })

    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const manageMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX)
            mouseY.set(e.clientY)
            if (!isVisible) setIsVisible(true)
        }

        const manageMouseLeave = () => setIsVisible(false)
        const manageMouseEnter = () => setIsVisible(true)

        window.addEventListener("mousemove", manageMouseMove)
        window.addEventListener("mouseleave", manageMouseLeave)
        window.addEventListener("mouseenter", manageMouseEnter)

        return () => {
            window.removeEventListener("mousemove", manageMouseMove)
            window.removeEventListener("mouseleave", manageMouseLeave)
            window.removeEventListener("mouseenter", manageMouseEnter)
        }
    }, [mouseX, mouseY, isVisible])

    const dotVariants = {
        default: {
            height: 12,
            width: 12,
            backgroundColor: "hsl(var(--primary))",
            x: "-50%",
            y: "-50%",
        },
        text: {
            height: 60,
            width: 60,
            backgroundColor: "hsl(var(--primary))",
            mixBlendMode: "difference" as any,
            x: "-50%",
            y: "-50%",
        },
        button: {
            height: 24,
            width: 24,
            backgroundColor: "hsl(var(--primary))",
            x: "-50%",
            y: "-50%",
        },
    }

    // Only render on non-touch devices
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
        return null
    }

    return (
        <>
            {/* Wave Trails - Rendered first to be behind */}
            <motion.div className={cn("fixed top-0 left-0 z-[9995] rounded-full pointer-events-none bg-primary/20 w-3 h-3 blur-[2px]", !isVisible && "opacity-0")} style={{ left: wave4X, top: wave4Y, x: "-50%", y: "-50%" }} />
            <motion.div className={cn("fixed top-0 left-0 z-[9996] rounded-full pointer-events-none bg-primary/40 w-3 h-3 blur-[1px]", !isVisible && "opacity-0")} style={{ left: wave3X, top: wave3Y, x: "-50%", y: "-50%" }} />
            <motion.div className={cn("fixed top-0 left-0 z-[9997] rounded-full pointer-events-none bg-primary/60 w-3 h-3", !isVisible && "opacity-0")} style={{ left: wave2X, top: wave2Y, x: "-50%", y: "-50%" }} />
            <motion.div className={cn("fixed top-0 left-0 z-[9998] rounded-full pointer-events-none bg-primary/80 w-3 h-3", !isVisible && "opacity-0")} style={{ left: wave1X, top: wave1Y, x: "-50%", y: "-50%" }} />

            {/* Main Dot */}
            <motion.div
                className={cn(
                    "fixed top-0 left-0 z-[9999] rounded-full pointer-events-none mix-blend-difference",
                    !isVisible && "opacity-0"
                )}
                style={{
                    left: mainX,
                    top: mainY,
                }}
                animate={cursorVariant}
                variants={dotVariants}
                transition={{ type: "spring", stiffness: 500, damping: 28 }}
            />
        </>
    )
}
