const fs = require("fs");
const path = require("path");

// Helper to get category from filename (copied from route.ts)
const getCategory = (filename) => {
  const lower = filename.toLowerCase();

  const categories = {
    Furniture: [
      "sofa",
      "chair",
      "table",
      "desk",
      "stool",
      "cabinet",
      "shelf",
      "bed",
      "lamp",
      "couch",
      "seating",
    ],
    Fashion: [
      "shirt",
      "pant",
      "hoodie",
      "skirt",
      "dress",
      "jacket",
      "shoe",
      "sneaker",
      "bra",
      "dungaree",
      "trench",
      "coat",
      "pullover",
      "jersey",
      "t-shirt",
      "shorts",
      "wear",
    ],
    Accessories: [
      "bag",
      "backpack",
      "watch",
      "glasses",
      "ring",
      "chain",
      "necklace",
      "hat",
      "cap",
      "beanie",
      "jewelry",
      "purse",
      "wallet",
    ],
    Electronics: [
      "phone",
      "laptop",
      "computer",
      "screen",
      "monitor",
      "tv",
      "camera",
      "console",
      "keyboard",
      "mouse",
      "air conditioner",
      "device",
    ],
    Vehicles: [
      "car",
      "bike",
      "bicycle",
      "porsche",
      "truck",
      "van",
      "scooter",
      "motor",
      "vehicle",
      "wheel",
    ],
    Sports: [
      "ball",
      "bat",
      "racket",
      "gym",
      "dumbell",
      "weight",
      "surf",
      "skate",
      "ski",
      "snowboard",
      "baseball",
      "soccer",
      "basketball",
      "volleyball",
      "football",
    ],
    "Food & Drink": [
      "cup",
      "mug",
      "bottle",
      "can",
      "fruit",
      "vegetable",
      "pizza",
      "burger",
      "drink",
      "food",
    ],
    Architecture: [
      "house",
      "building",
      "room",
      "wall",
      "floor",
      "door",
      "window",
      "roof",
      "structure",
    ],
  };

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some((keyword) => lower.includes(keyword))) {
      return category;
    }
  }

  return "Misc";
};

function generateModelsJson() {
  try {
    const modelsDir = path.join(process.cwd(), "public/models");
    const outputDir = path.join(process.cwd(), "lib"); // Saving to lib so it can be imported
    const outputFile = path.join(outputDir, "models-data.json");

    if (!fs.existsSync(modelsDir)) {
      console.log(
        "No public/models directory found. Skipping model generation.",
      );
      // Write empty array to avoid build errors
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      fs.writeFileSync(outputFile, JSON.stringify([]));
      return;
    }

    console.log("Scanning models in:", modelsDir);
    const files = fs.readdirSync(modelsDir);
    const supportedExtensions = [".glb", ".gltf", ".obj", ".stl", ".fbx"];

    const assets = files
      .filter((file) =>
        supportedExtensions.some((ext) => file.toLowerCase().endsWith(ext)),
      )
      .map((file, index) => ({
        id: 100 + index,
        title: file
          .replace(/-/g, " ")
          .replace(/\.[^/.]+$/, "")
          .replace(/_/g, " "),
        price: "25 EUR",
        modelUrl: `/models/${file}`,
        category: getCategory(file),
        format: path.extname(file).toLowerCase().replace(".", "").toUpperCase(),
        polarId: "polar_prod_mock_123", // Mock ID for testing
      }));

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputFile, JSON.stringify(assets, null, 2));
    console.log(`Generated ${outputFile} with ${assets.length} models.`);
  } catch (error) {
    console.error("Error generating models JSON:", error);
    process.exit(1);
  }
}

generateModelsJson();
