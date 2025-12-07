"use client"

import { cn } from "@/lib/utils"

export const LogoMarquee = ({
    children,
    className,
    reverse = false,
    pauseOnHover = false,
}: {
    children: React.ReactNode
    className?: string
    reverse?: boolean
    pauseOnHover?: boolean
}) => {
    return (
        <div
            className={cn(
                "group flex overflow-hidden p-2 [--gap:1rem] [gap:var(--gap)]",
                className
            )}
        >
            <div
                className={cn(
                    "flex shrink-0 justify-around [gap:var(--gap)] animate-marquee flex-row",
                    {
                        "animate-marquee-reverse": reverse,
                        "group-hover:[animation-play-state:paused]": pauseOnHover,
                    }
                )}
            >
                {children}
            </div>
            <div
                className={cn(
                    "flex shrink-0 justify-around [gap:var(--gap)] animate-marquee flex-row",
                    {
                        "animate-marquee-reverse": reverse,
                        "group-hover:[animation-play-state:paused]": pauseOnHover,
                    }
                )}
            >
                {children}
            </div>
        </div>
    )
}
