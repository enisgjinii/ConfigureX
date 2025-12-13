"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { StatsCard } from "@/components/admin/stats-card";
import { ModelCard } from "@/components/admin/model-card";
import { ClientCard } from "@/components/admin/client-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CubeIcon,
  UsersIcon,
  EyeIcon,
  CodeIcon,
  PlusIcon,
} from "@/components/icons";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  Loader2,
  Users,
  FileBox,
  Cuboid,
  Activity,
  TrendingUp,
  CreditCard,
  DollarSign,
} from "lucide-react";
import {
  firestoreService,
  type ClientData,
  type ModelData,
} from "@/lib/firestore";
import {
  OverviewChart,
  ModelsDistributionChart,
} from "@/components/admin/analytics/charts";
import { ActivityFeed } from "@/components/admin/activity-feed";
import { parseModelData } from "@/lib/model-helpers";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [models, setModels] = useState<ModelData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // TODO: Migrating to Firestore. Appwrite services commented out.
        // const [clientsRes, modelsRes] = await Promise.all([clientService.list(user.uid), modelService.list()])
        // setClients(clientsRes.documents)
        const [clientsData, modelsData] = await Promise.all([
          firestoreService.getClients(user.uid),
          firestoreService.getModels(),
        ]);
        setClients(clientsData);
        setModels(modelsData);
      } catch (error) {
        console.log("[v0] Error fetching data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Process data for charts
  const modelsPerClient = clients
    .map((client) => ({
      name: client.name,
      value: models.filter((m) => m.clientId === client.id).length,
    }))
    .filter((item) => item.value > 0)
    .slice(0, 5); // Top 5 clients

  return (
    <>
      <AdminHeader />

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, {user?.displayName?.split(" ")[0] || "Admin"}! Here's
          what's happening today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="flex-1 space-y-4 p-4 lg:p-6 pt-6">
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics" disabled>
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" disabled>
              Reports
            </TabsTrigger>
            <TabsTrigger value="notifications" disabled>
              Notifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-gradient-to-br from-card to-secondary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Revenue
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$45,231.89</div>
                  <p className="text-xs text-muted-foreground">
                    +20.1% from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-card to-secondary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Subscriptions
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{clients.length}</div>
                  <p className="text-xs text-muted-foreground">
                    +180.1% from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-card to-secondary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Models
                  </CardTitle>
                  <Cuboid className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{models.length}</div>
                  <p className="text-xs text-muted-foreground">
                    +19% from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-card to-secondary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Now
                  </CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+573</div>
                  <p className="text-xs text-muted-foreground">
                    +201 since last hour
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                  <CardDescription>
                    Monthly revenue analysis for the current year.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                  <OverviewChart />
                </CardContent>
              </Card>
              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Models Distribution</CardTitle>
                  <CardDescription>Usage by top clients</CardDescription>
                </CardHeader>
                <CardContent>
                  <ModelsDistributionChart data={modelsPerClient} />
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>
                    Latest actions across your platform.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ActivityFeed />
                </CardContent>
              </Card>

              <Card className="col-span-3">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => (window.location.href = "/admin/models")}
                  >
                    <Cuboid className="mr-2 h-4 w-4" />
                    Upload New Model
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => (window.location.href = "/admin/clients")}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Add New Client
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => (window.location.href = "/admin/settings")}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Manage Subscription
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
