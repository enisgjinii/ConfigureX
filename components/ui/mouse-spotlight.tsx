"use client"

import { useMotionTemplate, useMotionValue, motion } from "framer-motion"
import { MouseEvent, useCallback } from "react"
import { cn } from "@/lib/utils"

export const MouseSpotlight = ({
    children,
    className,
}: {
    children?: React.ReactNode
    className?: string
}) => {
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect()

        mouseX.set(clientX - left)
        mouseY.set(clientY - top)
    }

    return (
        <div
            className={cn(
                "group relative flex w-full h-full items-center justify-center bg-background",
                className
            )}
            onMouseMove={handleMouseMove}
        >
            <motion.div
                className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 group-hover:opacity-100 z-0"
                style={{
                    background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              hsl(var(--primary) / 0.15),
              transparent 80%
            )
          `,
                }}
            />

            <div className="relative z-10 w-full">
                {children}
            </div>
        </div>
    )
}
