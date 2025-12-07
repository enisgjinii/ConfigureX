
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Helper to format currency (simulated for now)
const formatPrice = () => {
    const prices = ["25 EUR", "29 EUR", "35 EUR", "45 EUR", "19 EUR"];
    return prices[Math.floor(Math.random() * prices.length)];
};

// Advanced Categorization Logic
const getCategory = (filename: string) => {
    const lower = filename.toLowerCase();

    const categories = {
        "Furniture": ["sofa", "chair", "table", "desk", "stool", "cabinet", "shelf", "bed", "lamp", "couch", "seating"],
        "Fashion": ["shirt", "pant", "hoodie", "skirt", "dress", "jacket", "shoe", "sneaker", "bra", "dungaree", "trench", "coat", "pullover", "jersey", "t-shirt", "shorts", "wear"],
        "Accessories": ["bag", "backpack", "watch", "glasses", "ring", "chain", "necklace", "hat", "cap", "beanie", "jewelry", "purse", "wallet"],
        "Electronics": ["phone", "laptop", "computer", "screen", "monitor", "tv", "camera", "console", "keyboard", "mouse", "air conditioner", "device"],
        "Vehicles": ["car", "bike", "bicycle", "porsche", "truck", "van", "scooter", "motor", "vehicle", "wheel"],
        "Sports": ["ball", "bat", "racket", "gym", "dumbell", "weight", "surf", "skate", "ski", "snowboard", "baseball", "soccer", "basketball", "volleyball", "football"],
        "Food & Drink": ["cup", "mug", "bottle", "can", "fruit", "vegetable", "pizza", "burger", "drink", "food"],
        "Architecture": ["house", "building", "room", "wall", "floor", "door", "window", "roof", "structure"],
    }

    for (const [category, keywords] of Object.entries(categories)) {
        if (keywords.some(keyword => lower.includes(keyword))) {
            return category;
        }
    }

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
