import { NextResponse } from "next/server";

// Demo model data - in production this would query Appwrite
const DEMO_MODELS: Record<string, any> = {
  "watch-pro": {
    id: "watch-pro",
    name: "Watch Pro",
    fileUrl: null, // Would be Appwrite Storage URL
    materials: [
      {
        id: "case",
        name: "Case",
        meshName: "watch_case",
        colors: [
          { id: "silver", name: "Silver", hex: "#c0c0c0" },
          { id: "gold", name: "Gold", hex: "#ffd700" },
          { id: "black", name: "Black", hex: "#1a1a1a" },
        ],
      },
      {
        id: "strap",
        name: "Strap",
        meshName: "watch_strap",
        colors: [
          { id: "leather-brown", name: "Brown Leather", hex: "#8b4513" },
          { id: "leather-black", name: "Black Leather", hex: "#1a1a1a" },
          { id: "metal", name: "Metal", hex: "#c0c0c0" },
        ],
      },
    ],
    safeAreas: [
      {
        id: "back-engraving",
        name: "Back Engraving",
        meshName: "watch_back",
        minX: -0.5,
        maxX: 0.5,
        minY: -0.2,
        maxY: 0.2,
      },
    ],
    textOptions: [
      {
        id: "engraving",
        fontFamily: "serif",
        maxLength: 20,
        defaultText: "",
      },
    ],
  },
  "sneaker-classic": {
    id: "sneaker-classic",
    name: "Sneaker Classic",
    fileUrl: null,
    materials: [
      {
        id: "upper",
        name: "Upper",
        meshName: "sneaker_upper",
        colors: [
          { id: "white", name: "White", hex: "#ffffff" },
          { id: "black", name: "Black", hex: "#1a1a1a" },
          { id: "red", name: "Red", hex: "#dc2626" },
        ],
      },
      {
        id: "sole",
        name: "Sole",
        meshName: "sneaker_sole",
        colors: [
          { id: "white", name: "White", hex: "#ffffff" },
          { id: "black", name: "Black", hex: "#1a1a1a" },
          { id: "gum", name: "Gum", hex: "#d4a574" },
        ],
      },
    ],
    safeAreas: [],
    textOptions: [],
  },
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ modelId: string }> },
) {
  const { modelId } = await params;

  const model = DEMO_MODELS[modelId];

  if (!model) {
    return NextResponse.json({ error: "Model not found" }, { status: 404 });
  }

  return NextResponse.json(model);
}
