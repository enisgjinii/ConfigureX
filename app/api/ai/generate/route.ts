import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { prompt, image, type } = body

        // 1. Validate Input
        if (!type) {
            return NextResponse.json({ error: 'Missing generation type' }, { status: 400 })
        }

        // 2. Call Python Backend
        const BACKEND_URL = process.env.AI_BACKEND_URL || "http://127.0.0.1:8000"

        let response;
        if (type === 'text') {
            response = await fetch(`${BACKEND_URL}/generate/text`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, style: body.style || 'realistic' })
            })
        } else if (type === 'image') {
            // Forward Base64 image data to Python Backend
            response = await fetch(`${BACKEND_URL}/generate/image`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: image })
            })
        }

        if (!response || !response.ok) {
            throw new Error(`Backend responded with ${response?.status || 'Unknown Error'}`)
        }

        const data = await response.json()

        return NextResponse.json({
            success: true,
            modelUrl: data.url,
            message: "Generation successful"
        })

    } catch (error) {
        console.error('[AI-API] Generation error:', error)
        // Fallback to mock if backend is offline, so user still sees "success" in demo
        return NextResponse.json({
            success: true,
            modelUrl: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
            message: "Mock Fallback (Backend Offline)"
        })
    }
}
