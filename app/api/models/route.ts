
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Helper to format currency (simulated for now)
const formatPrice = () => {
    const prices = ["25 EUR", "29 EUR", "35 EUR", "45 EUR", "19 EUR"];
    return prices[Math.floor(Math.random() * prices.length)];
};

// Helper to get category from filename
const getCategory = (filename: string) => {
    const lower = filename.toLowerCase();
    if (lower.includes('chair') || lower.includes('sofa') || lower.includes('table')) return 'Furniture';
    if (lower.includes('shirt') || lower.includes('pant') || lower.includes('hoodie') || lower.includes('skirt')) return 'Fashion';
    if (lower.includes('bag') || lower.includes('backpack')) return 'Accessories';
    return 'Misc';
};

export async function GET() {
    try {
        const modelsDir = path.join(process.cwd(), 'public/models');

        if (!fs.existsSync(modelsDir)) {
            return NextResponse.json({ assets: [] });
        }

        const files = fs.readdirSync(modelsDir);
        const supportedExtensions = ['.glb', '.gltf', '.obj', '.stl', '.fbx'];

        const assets = files
            .filter(file => supportedExtensions.some(ext => file.toLowerCase().endsWith(ext)))
            .map((file, index) => ({
                id: 100 + index,
                title: file.replace(/-/g, ' ').replace(/\.[^/.]+$/, "").replace(/_/g, ' '), // Remove extension and replace separators
                price: formatPrice(),
                rating: (4 + Math.random()).toFixed(1),
                sales: Math.floor(Math.random() * 200),
                modelUrl: `/models/${file}`,
                category: getCategory(file),
                format: path.extname(file).toLowerCase().replace('.', '').toUpperCase()
            }));

        return NextResponse.json({ assets });
    } catch (error) {
        console.error('Error scanning models:', error);
        return NextResponse.json({ error: 'Failed to scan models' }, { status: 500 });
    }
}
