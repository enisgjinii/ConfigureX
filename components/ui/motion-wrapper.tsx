"use client"

import { motion, AnimatePresence, type MotionProps } from "framer-motion"
import type React from "react"

interface MotionWrapperProps extends MotionProps {
    children: React.ReactNode
    className?: string
    delay?: number
}

export const FadeIn = ({ children, className, delay = 0, ...props }: MotionWrapperProps) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, delay, ease: "easeOut" }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
)

export const SlideIn = ({ children, className, delay = 0, direction = "left", ...props }: MotionWrapperProps & { direction?: "left" | "right" | "up" | "down" }) => {
    const variants = {
        hidden: {
            opacity: 0,
            x: direction === "left" ? -50 : direction === "right" ? 50 : 0,
            y: direction === "up" ? 50 : direction === "down" ? -50 : 0
        },
        visible: { opacity: 1, x: 0, y: 0 },
    }

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay, ease: "easeOut" }}
            variants={variants}
            className={className}
            {...props}
        >
            {children}
        </motion.div>
    )
}

export const ScaleIn = ({ children, className, delay = 0, ...props }: MotionWrapperProps) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5, delay, ease: "easeOut" }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
)

export const StaggerContainer = ({ children, className, delay = 0, ...props }: MotionWrapperProps) => (
    <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        variants={{
            visible: { transition: { staggerChildren: 0.1, delayChildren: delay } },
        }}
        className={className}
        {...props}
    >
        {children}
    </motion.div>
)
