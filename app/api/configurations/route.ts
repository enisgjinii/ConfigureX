import { NextResponse } from "next/server";

// Demo configurations storage - in production this would use Appwrite
const configurations: Map<string, any> = new Map();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientId, modelId, materials, text } = body;

    const configId = `config_${Date.now()}`;
    const configuration = {
      id: configId,
      clientId,
      modelId,
      materials,
      text,
      createdAt: new Date().toISOString(),
    };

    configurations.set(configId, configuration);

    return NextResponse.json({ success: true, configuration });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to save configuration" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("clientId");

  const allConfigs = Array.from(configurations.values());
  const filtered = clientId
    ? allConfigs.filter((c) => c.clientId === clientId)
    : allConfigs;

  return NextResponse.json({ configurations: filtered });
}
