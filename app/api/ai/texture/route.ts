import { NextResponse } from "next/server";

type TextureRequest = {
  prompt?: string;
  uvMap?: string;
};

const hashPrompt = (text: string) => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const fallbackTextureSvgDataUrl = (prompt: string) => {
  const seed = hashPrompt(prompt || "texture");
  const hueA = seed % 360;
  const hueB = (seed * 7) % 360;
  const hueC = (seed * 13) % 360;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="hsl(${hueA}, 75%, 58%)"/>
        <stop offset="50%" stop-color="hsl(${hueB}, 72%, 45%)"/>
        <stop offset="100%" stop-color="hsl(${hueC}, 78%, 35%)"/>
      </linearGradient>
      <pattern id="noise" width="60" height="60" patternUnits="userSpaceOnUse">
        <circle cx="15" cy="15" r="2" fill="rgba(255,255,255,0.15)" />
        <circle cx="45" cy="30" r="1.5" fill="rgba(0,0,0,0.18)" />
        <circle cx="28" cy="48" r="1.5" fill="rgba(255,255,255,0.12)" />
      </pattern>
    </defs>
    <rect width="1024" height="1024" fill="url(#g1)"/>
    <rect width="1024" height="1024" fill="url(#noise)"/>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

const parseDataUrl = (dataUrl?: string) => {
  if (!dataUrl || !dataUrl.startsWith("data:")) return null;
  const [meta, data] = dataUrl.split(",", 2);
  if (!meta || !data) return null;
  const mimeType = meta.match(/^data:(.*?);base64$/)?.[1] || "image/png";
  return { mimeType, data };
};

const buildGeminiImagePrompt = (prompt: string) =>
  [
    "Generate a seamless, tileable 1024x1024 PBR-friendly texture map.",
    "Do not include text, logos, labels, signatures, UI, watermarks, or borders.",
    "Texture should be clean, production-ready, and suitable for 3D UV texturing.",
    `Creative direction: ${prompt}`,
  ].join(" ");

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as TextureRequest;
    const prompt = body.prompt?.trim();
    const uvMap = body.uvMap;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: "Prompt is required." },
        { status: 400 },
      );
    }

    if (!geminiApiKey) {
      return NextResponse.json(
        {
          success: false,
          error:
            "GEMINI_API_KEY is missing. Add it to .env.local and restart the app.",
        },
        { status: 500 },
      );
    }

    const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`;

    const uvInline = parseDataUrl(uvMap);
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: buildGeminiImagePrompt(prompt) }];

    if (uvInline) {
      parts.unshift({ inlineData: uvInline });
      parts.unshift({
        text: "Use the provided UV layout image as structural guidance for texture placement.",
      });
    }

    const geminiPayload = {
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseModalities: ["TEXT", "IMAGE"],
        temperature: 0.7,
      },
    };

    const geminiRes = await fetch(geminiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(geminiPayload),
      cache: "no-store",
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => "");
      throw new Error(`Gemini request failed (${geminiRes.status}): ${errText}`);
    }

    const geminiData = await geminiRes.json();
    const partsOut =
      geminiData?.candidates?.[0]?.content?.parts || [];

    const imagePart = partsOut.find(
      (p: { inlineData?: { mimeType?: string; data?: string } }) =>
        !!p.inlineData?.data,
    );

    if (imagePart?.inlineData?.data) {
      const mimeType = imagePart.inlineData.mimeType || "image/png";
      const textureDataUrl = `data:${mimeType};base64,${imagePart.inlineData.data}`;

      return NextResponse.json({
        success: true,
        textureDataUrl,
        provider: "gemini",
      });
    }

    // Gemini may occasionally return text-only content based on account/model capabilities.
    return NextResponse.json({
      success: true,
      textureDataUrl: fallbackTextureSvgDataUrl(prompt),
      provider: "fallback",
    });
  } catch (error) {
    console.error("[AI-TEXTURE] error", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate texture." },
      { status: 500 },
    );
  }
}
