import { NextResponse } from 'next/server';
// @ts-ignore
import modelsData from '@/lib/models-data.json';

export async function GET() {
    try {
        // Data is pre-generated at build time to avoid Vercel function size limits
        // caused by bundling the entire public/models directory.
        return NextResponse.json({ assets: modelsData });
    } catch (error) {
        console.error('Error serving models:', error);
        return NextResponse.json({ error: 'Failed to load models' }, { status: 500 });
    }
}
