"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { ModelCard } from "@/components/admin/model-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChevronLeft,
  ArrowLeft,
  Mail,
  Calendar,
  Palette,
  CodeIcon,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  firestoreService,
  type ClientData,
  type ModelData,
} from "@/lib/firestore";
import { parseModelData } from "@/lib/model-helpers";

interface ClientModelItem {
  id: string;
  name: string;
  materialsCount: number;
  colorsCount: number;
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const clientId = params.clientId as string;

  const [client, setClient] = useState<ClientData | null>(null);
  const [clientModels, setClientModels] = useState<ClientModelItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const [clientData, modelsData] = await Promise.all([
          firestoreService.getClient(clientId),
          firestoreService.getModelsByClientId(clientId),
        ]);

        if (!clientData) {
          toast.error("Client not found");
          router.push("/admin/clients");
          return;
        }

        setClient(clientData);

        const parsed = modelsData.map((model) => {
          const data = parseModelData(model);
          return {
            id: model.id!,
            name: model.name,
            materialsCount: data.materials.length,
            colorsCount: data.materials.reduce(
              (acc, mat) => acc + mat.colors.length,
              0,
            ),
          };
        });

        setClientModels(parsed);
      } catch (error) {
        console.log("[v0] Error fetching client:", error);
        toast.error("Failed to load client data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user, clientId, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!client) return null;

  return (
    <>
      <div className="flex items-center mb-6">
        <Link href="/admin/clients">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Clients
          </Button>
        </Link>
      </div>

      <AdminHeader
        title={client.name}
        description="Client details and models"
        action={
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(
                `<script src="${window.location.origin}/embed.js" data-client="${client.id}"></script>`,
              );
              toast.success("Embed code copied!");
            }}
          >
            <CodeIcon className="w-4 h-4 mr-2" />
            Copy Embed Code
          </Button>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6 p-4 lg:p-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-secondary/50 border-border">
            <CardHeader>
              <CardTitle className="text-lg">Client Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary font-bold text-lg">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium">{client.name}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {client.email}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Plan</span>
                  <Badge
                    variant={
                      client.subscriptionPlan === "business"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {client.subscriptionPlan.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Joined
                  </span>
                  <span className="text-sm">
                    {client.createdAt?.seconds
                      ? new Date(
                          client.createdAt.seconds * 1000,
                        ).toLocaleDateString()
                      : "Unknown"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    <Palette className="w-3 h-3" /> Theme
                  </span>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: client.themeColor }}
                    />
                    <span className="text-sm font-mono">
                      {client.themeColor}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Assigned Models ({clientModels.length})
            </h3>
            {clientModels.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {clientModels.map((model) => (
                  <ModelCard
                    key={model.id}
                    id={model.id}
                    name={model.name}
                    materialsCount={model.materialsCount}
                    colorsCount={model.colorsCount}
                    onView={() =>
                      window.open(`/demo?model=${model.id}`, "_blank")
                    }
                    onEdit={() => router.push("/admin/models")}
                    hideActions
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <p className="text-muted-foreground">
                  No models assigned to this client yet.
                </p>
                <Link href="/admin/models">
                  <Button variant="link">Go to Models to assign</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
