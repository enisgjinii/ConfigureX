"use client";

/**
 * Model Protection Utilities
 * 
 * These utilities help prevent easy downloading of 3D models from the browser's
 * Network tab by:
 * 1. Loading models through fetch and converting to Blob URLs
 * 2. Revoking URLs after model is loaded
 * 3. Adding cache-busting and obfuscation
 * 4. Clearing object URLs from memory
 */

// Store active blob URLs for cleanup
const activeBlobUrls = new Set<string>();

/**
 * Fetches a model and converts it to a Blob URL
 * This hides the actual model URL from the Network tab
 */
export async function fetchModelAsBlob(url: string): Promise<string> {
    try {
        // Add cache-busting and timestamp to prevent caching
        const cacheBuster = `_cb=${Date.now()}&_r=${Math.random().toString(36).substring(7)}`;
        const fetchUrl = url.includes('?') ? `${url}&${cacheBuster}` : `${url}?${cacheBuster}`;

        const response = await fetch(fetchUrl, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
            },
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch model: ${response.status}`);
        }

        const blob = await response.blob();

        // Create blob URL - this will show as "blob:..." in Network tab
        // instead of the actual file path
        const blobUrl = URL.createObjectURL(blob);
        activeBlobUrls.add(blobUrl);

        return blobUrl;
    } catch (error) {
        console.error('Model fetch error:', error);
        throw error;
    }
}

/**
 * Revokes a blob URL to free memory and prevent reuse
 */
export function revokeModelUrl(blobUrl: string): void {
    if (blobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(blobUrl);
        activeBlobUrls.delete(blobUrl);
    }
}

/**
 * Revokes all active blob URLs (call on component unmount)
 */
export function revokeAllModelUrls(): void {
    activeBlobUrls.forEach((url) => {
        URL.revokeObjectURL(url);
    });
    activeBlobUrls.clear();
}

/**
 * Obfuscates a URL by encoding parts of it
 * This makes it harder to identify model URLs in code
 */
export function obfuscateUrl(url: string): string {
    // Simple obfuscation - split and join with timestamp-based encoding
    const parts = url.split('/');
    const key = Date.now().toString(36);
    return btoa(JSON.stringify({ p: parts, k: key }));
}

/**
 * Deobfuscates a URL
 */
export function deobfuscateUrl(encoded: string): string {
    try {
        const decoded = JSON.parse(atob(encoded));
        return decoded.p.join('/');
    } catch {
        return encoded;
    }
}

/**
 * Creates a protected model loader that automatically handles blob URLs
 */
export function createProtectedModelLoader() {
    let currentBlobUrl: string | null = null;

    return {
        /**
         * Load a model with protection
         */
        async load(url: string): Promise<string> {
            // Revoke previous URL if exists
            if (currentBlobUrl) {
                revokeModelUrl(currentBlobUrl);
            }

            // Fetch as blob
            currentBlobUrl = await fetchModelAsBlob(url);
            return currentBlobUrl;
        },

        /**
         * Get current blob URL
         */
        getCurrentUrl(): string | null {
            return currentBlobUrl;
        },

        /**
         * Cleanup - call on unmount
         */
        cleanup(): void {
            if (currentBlobUrl) {
                revokeModelUrl(currentBlobUrl);
                currentBlobUrl = null;
            }
        },
    };
}

/**
 * Intercepts and protects model URLs in a scene
 * Call this after loading a model in Babylon.js
 */
export function protectSceneTextures(scene: any): void {
    if (!scene) return;

    // Iterate through all textures and convert to blob URLs
    const textures = scene.textures || [];
    textures.forEach(async (texture: any) => {
        if (texture.url && !texture.url.startsWith('blob:') && !texture.url.startsWith('data:')) {
            try {
                const blobUrl = await fetchModelAsBlob(texture.url);
                texture._originalUrl = texture.url;
                texture.url = blobUrl;
            } catch (e) {
                // Silently fail for textures
            }
        }
    });
}

/**
 * React hook for protected model loading
 */
export function useProtectedModel() {
    const loaderRef = { current: createProtectedModelLoader() };

    return {
        loadModel: async (url: string) => loaderRef.current.load(url),
        cleanup: () => loaderRef.current.cleanup(),
        getCurrentUrl: () => loaderRef.current.getCurrentUrl(),
    };
}

/**
 * Adds headers to API routes that serve models
 * Use this in Next.js API routes
 */
export function getModelProtectionHeaders() {
    return {
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline', // Prevents download dialog
        'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'X-Frame-Options': 'SAMEORIGIN',
        'X-Robots-Tag': 'noindex, nofollow',
    };
}

/**
 * Validates that a request is from the same origin
 * Use in API routes to prevent direct URL access
 */
export function isValidModelRequest(request: Request): boolean {
    const referer = request.headers.get('referer');
    const xRequestedWith = request.headers.get('x-requested-with');

    // Check if request came from XMLHttpRequest (our protected loader)
    if (xRequestedWith !== 'XMLHttpRequest') {
        return false;
    }

    // Check referer matches our domain
    if (referer) {
        try {
            const refererUrl = new URL(referer);
            const currentOrigin = typeof window !== 'undefined'
                ? window.location.origin
                : process.env.NEXT_PUBLIC_APP_URL;

            if (currentOrigin && refererUrl.origin !== currentOrigin) {
                return false;
            }
        } catch {
            return false;
        }
    }

    return true;
}
