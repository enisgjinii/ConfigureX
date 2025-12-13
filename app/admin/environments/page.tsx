"use client";

import { useState } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Sun, Cloud, Check } from "lucide-react";
import { toast } from "sonner";

const initialEnvironments = [
  {
    id: 1,
    name: "Studio White",
    type: "Studio",
    url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=500&h=300",
    active: true,
  },
  {
    id: 2,
    name: "Sunset Park",
    type: "Outdoor",
    url: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&q=80&w=500&h=300",
    active: false,
  },
  {
    id: 3,
    name: "Modern Loft",
    type: "Indoor",
    url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=500&h=300",
    active: false,
  },
  {
    id: 4,
    name: "Dark Studio",
    type: "Studio",
    url: "https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?auto=format&fit=crop&q=80&w=500&h=300",
    active: false,
  },
];

export default function EnvironmentsPage() {
  const [environments, setEnvironments] = useState(initialEnvironments);

  const handleSetActive = (id: number) => {
    setEnvironments(environments.map((e) => ({ ...e, active: e.id === id })));
    toast.success("Default environment updated");
  };

  return (
    <div className="space-y-8">
      <AdminHeader />

      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Environments (HDRI)
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure lighting and background environments for your 3D viewer.
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Upload HDRI
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {environments.map((env) => (
          <Card
            key={env.id}
            className={`overflow-hidden transition-all ${env.active ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"}`}
          >
            <div className="relative h-48">
              <img
                src={env.url}
                alt={env.name}
                className="w-full h-full object-cover"
              />
              {env.active && (
                <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Active Default
                </div>
              )}
              <div className="absolute bottom-2 left-2">
                <Badge
                  variant="secondary"
                  className="backdrop-blur-md bg-black/50 text-white border-none"
                >
                  {env.type}
                </Badge>
              </div>
            </div>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{env.name}</h3>
                <p className="text-sm text-muted-foreground">4k HDR</p>
              </div>
              {!env.active && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSetActive(env.id)}
                >
                  Set Active
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
