import { useEffect, useState } from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
    const [isMobile, setIsMobile] = useState<boolean | undefined>(undefined)

    useEffect(() => {
        const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)

        // Also check for touch capability as a secondary indicator for tablets that might trigger desktop width
        const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0

        const onChange = () => {
            setIsMobile(window.innerWidth < MOBILE_BREAKPOINT || (isTouch && window.innerWidth < 1024))
        }

        mql.addEventListener("change", onChange)
        onChange() // Set initial value

        return () => mql.removeEventListener("change", onChange)
    }, [])

    return !!isMobile
}
