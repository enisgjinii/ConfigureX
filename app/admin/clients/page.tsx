"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { ClientCard } from "@/components/admin/client-card";
import { AddClientDialog } from "@/components/admin/add-client-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusIcon } from "@/components/icons";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  firestoreService,
  type ClientData,
  type ModelData,
} from "@/lib/firestore";

interface ClientListItem {
  id: string;
  name: string;
  email: string;
  plan: "basic" | "pro" | "business";
  modelsCount: number;
}

export default function ClientsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [clients, setClients] = useState<ClientListItem[]>([]);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const [clientsData, modelsData] = await Promise.all([
          firestoreService.getClients(user.uid),
          firestoreService.getModels(), // Optimization: maybe fetch counts only if possible, or filter locally
        ]);

        const parsed = clientsData.map((client) => ({
          id: client.id!,
          name: client.name,
          email: client.email,
          plan: client.subscriptionPlan,
          modelsCount: modelsData.filter((m) => m.clientId === client.id)
            .length,
        }));

        setClients(parsed);
      } catch (error) {
        console.log("[v0] Error fetching clients:", error);
        toast.error("Failed to load clients");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = async (data: {
    name: string;
    email: string;
    plan: string;
    themeColor: string;
  }) => {
    if (!user) return;

    try {
      const newClient = await firestoreService.createClient({
        name: data.name,
        email: data.email,
        themeColor: data.themeColor,
        subscriptionPlan: data.plan as "basic" | "pro" | "business",
        userId: user.uid,
      });

      setClients([
        {
          id: newClient.id!,
          name: newClient.name,
          email: newClient.email,
          plan: newClient.subscriptionPlan,
          modelsCount: 0,
        },
        ...clients,
      ]);

      toast.success(`Client "${data.name}" created`);
    } catch (error) {
      console.log("[v0] Error adding client:", error);
      toast.error("Failed to add client");
    }
  };

  const handleDelete = async (id: string) => {
    // Note: Should we delete associated models?
    // For now, simpler implementation just deletes the client doc.
    try {
      await firestoreService.deleteClient(id);
      setClients(clients.filter((c) => c.id !== id));
      toast.success("Client deleted");
    } catch (error) {
      console.log("[v0] Error deleting client:", error);
      toast.error("Failed to delete client");
    }
  };

  const handleView = (id: string) => {
    router.push(`/ admin / clients / ${id} `);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <AdminHeader />

      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground mt-1">
            Manage your client accounts.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      <div className="space-y-6">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>

        {/* Clients grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              id={client.id}
              name={client.name}
              email={client.email}
              plan={client.plan}
              modelsCount={client.modelsCount}
              onView={() => router.push(`/admin/clients/${client.id}`)}
              onEmbed={() => {
                navigator.clipboard.writeText(
                  `<script src="${window.location.origin}/embed.js" data-client="${client.id}"></script>`,
                );
                toast.success("Embed code copied!");
              }}
              onDelete={() => handleDelete(client.id)}
            />
          ))}
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No clients found</p>
          </div>
        )}
      </div>

      <AddClientDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdd={handleAdd}
      />
    </div>
  );
}
