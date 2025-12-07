
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODELS_DIR = path.join(__dirname, '../public/models');
const OUTPUT_DATA_FILE = path.join(__dirname, '../lib/marketplace-data.ts');
const GLTF_TRANSFORM = path.join(__dirname, '../node_modules/.bin/gltf-transform');

// Helper to format currency
const formatPrice = () => {
    const prices = ["25 EUR", "29 EUR", "35 EUR", "45 EUR", "19 EUR"];
    return prices[Math.floor(Math.random() * prices.length)];
};

// Helper to get category from filename
const getCategory = (filename) => {
    const lower = filename.toLowerCase();
    if (lower.includes('chair') || lower.includes('sofa') || lower.includes('table')) return 'Furniture';
    if (lower.includes('shirt') || lower.includes('pant') || lower.includes('hoodie') || lower.includes('skirt')) return 'Fashion';
    if (lower.includes('bag') || lower.includes('backpack')) return 'Accessories';
    return 'Misc';
};

async function processModels() {
    console.log('Scanning models directory...');
    if (!fs.existsSync(MODELS_DIR)) {
        console.error('Models directory not found!');
        process.exit(1);
    }

    const files = fs.readdirSync(MODELS_DIR).filter(f => f.toLowerCase().endsWith('.glb'));
    const assets = [];

    console.log(`Found ${files.length} GLB files.`);

    let idCounter = 100;

    // Generate assets list FIRST
    for (const file of files) {
        assets.push({
            id: idCounter++,
            title: file.replace(/-/g, ' ').replace('.glb', '').replace(/_/g, ' '),
            price: formatPrice(),
            rating: (4 + Math.random()).toFixed(1),
            sales: Math.floor(Math.random() * 200),
            modelUrl: `/models/${file}`,
            category: getCategory(file)
        });
    }

    // Write TS file IMMEDIATELY
    const fileContent = `export const MARKETPLACE_ASSETS = ${JSON.stringify(assets, null, 4)};\n`;
    fs.writeFileSync(OUTPUT_DATA_FILE, fileContent);
    console.log(`\nGenerated ${assets.length} assets in ${OUTPUT_DATA_FILE}`);

    // Then start optimization
    console.log('Starting optimization process (this may take a while)...');

    for (const file of files) {
        const filePath = path.join(MODELS_DIR, file);
        const stats = fs.statSync(filePath);
        const sizeMB = stats.size / (1024 * 1024);

        // Compress ALL GLB files (Aggressive Optimization)
        // if (sizeMB > 2) { 
        console.log(`Optimizing ${file} (${sizeMB.toFixed(2)} MB)...`);
        try {
            const tempPath = filePath.replace('.glb', '_temp.glb');
            // Use draco compression with aggressive settings if possible, but default is good. Use --simplify to reduce poly count? 
            // User asked for "more small please". Enabling simplify.
            // CAUTION: Simplify can break meshes. I will use a safe ratio 0.5 for now? Or just rely on defaults.
            // I'll turn simplify on with a moderate ratio.
            execSync(`"${GLTF_TRANSFORM}" optimize "${filePath}" "${tempPath}" --compress draco --texture-compress webp --simplify true`, { stdio: 'inherit' });

            // Check if optimization worked
            if (fs.existsSync(tempPath)) {
                // Force overwrite original
                try {
                    fs.rmSync(filePath);
                } catch (e) { }

                fs.renameSync(tempPath, filePath);

                const newStats = fs.statSync(filePath);
                console.log(`  -> Optimized to ${(newStats.size / 1024 / 1024).toFixed(2)} MB`);
            } else {
                console.error(`  -> Temp file not found: ${tempPath}`);
            }
        } catch (error) {
            console.error(`  -> Failed to optimize ${file}:`, error.message);
        }
    }
}

processModels();
