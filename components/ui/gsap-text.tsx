"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useRef } from "react"
import { cn } from "@/lib/utils"

interface GSAPTextProps {
    text: string
    className?: string
    delay?: number
}

export const TextScramble = ({ text, className, delay = 0 }: GSAPTextProps) => {
    const textRef = useRef<HTMLSpanElement>(null)

    useGSAP(() => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+"
        const el = textRef.current
        if (!el) return

        // Split text for animation if needed, but for scramble we can just animate textContent
        // Simple improved scramble effect
        let iterations = 0
        const interval = setInterval(() => {
            if (!el) return;
            el.innerText = text.split("")
                .map((letter, index) => {
                    if (index < iterations) {
                        return text[index];
                    }
                    return chars[Math.floor(Math.random() * chars.length)]
                })
                .join("");

            if (iterations >= text.length) {
                clearInterval(interval);
            }

            iterations += 1 / 3;
        }, 30);

        return () => clearInterval(interval)

    }, { scope: textRef, dependencies: [text] })

    return (
        <span ref={textRef} className={cn("inline-block font-mono", className)}>
            {text}
        </span>
    )
}


export const TextReveal = ({ text, className, delay = 0 }: GSAPTextProps) => {
    const container = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        const words = container.current?.querySelectorAll(".word");
        if (words) {
            gsap.fromTo(words,
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: "power2.out", delay }
            )
        }
    }, { scope: container })

    return (
        <div ref={container} className={cn("overflow-hidden", className)}>
            {text.split(" ").map((word, i) => (
                <span key={i} className="word inline-block mr-2">{word}</span>
            ))}
        </div>
    )
}
