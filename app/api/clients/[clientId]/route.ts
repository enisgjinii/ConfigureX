import { NextResponse } from "next/server";

// Demo client data - in production this would query Appwrite
const DEMO_CLIENTS: Record<string, any> = {
  "1": {
    id: "1",
    name: "Luxury Watches Co",
    email: "info@luxurywatches.com",
    themeColor: "#10b981",
    subscriptionPlan: "business",
    models: ["watch-pro", "watch-classic"],
  },
  "2": {
    id: "2",
    name: "SportGear Inc",
    email: "contact@sportgear.com",
    themeColor: "#0ea5e9",
    subscriptionPlan: "pro",
    models: ["sneaker-classic"],
  },
  "3": {
    id: "3",
    name: "Fashion Forward",
    email: "hello@fashionforward.com",
    themeColor: "#f97316",
    subscriptionPlan: "pro",
    models: ["ring-deluxe"],
  },
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ clientId: string }> },
) {
  const { clientId } = await params;

  const client = DEMO_CLIENTS[clientId];

  if (!client) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  return NextResponse.json(client);
}
