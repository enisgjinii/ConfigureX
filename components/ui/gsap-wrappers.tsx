"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { cn } from "@/lib/utils"

gsap.registerPlugin(ScrollTrigger)

export const CountUp = ({ to, prefix = "", suffix = "", className }: { to: number, prefix?: string, suffix?: string, className?: string }) => {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const el = ref.current
        if (!el) return

        gsap.fromTo(el,
            { innerText: "0" },
            {
                innerText: to,
                duration: 2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    once: true,
                },
                snap: { innerText: 1 },
                onUpdate: function () {
                    if (el) el.innerText = prefix + Math.ceil(Number(this.targets()[0].innerText)) + suffix
                }
            }
        )
    }, [to, prefix, suffix])

    return <div ref={ref} className={className}>0</div>
}

export const GSAPParallaxCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const ref = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const el = ref.current
        const content = contentRef.current
        if (!el || !content) return

        const mm = gsap.matchMedia()

        mm.add("(hover: hover)", () => {
            el.addEventListener("mousemove", (e) => {
                const rect = el.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                const xPercent = (x / rect.width - 0.5) * 20
                const yPercent = (y / rect.height - 0.5) * 20

                gsap.to(content, {
                    rotateY: xPercent,
                    rotateX: -yPercent,
                    ease: "power2.out",
                    duration: 0.5,
                    transformPerspective: 1000
                })
            })

            el.addEventListener("mouseleave", () => {
                gsap.to(content, {
                    rotateY: 0,
                    rotateX: 0,
                    ease: "power2.out",
                    duration: 0.5
                })
            })
        })

        return () => mm.revert()
    }, [])

    return (
        <div ref={ref} className={cn("perspective-1000", className)}>
            <div ref={contentRef} className="will-change-transform transform-style-3d h-full">
                {children}
            </div>
        </div>
    )
}
