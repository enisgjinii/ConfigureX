"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { StatsCard } from "@/components/admin/stats-card"
import { ModelCard } from "@/components/admin/model-card"
import { ClientCard } from "@/components/admin/client-card"
import { Button } from "@/components/ui/button"
import { CubeIcon, UsersIcon, EyeIcon, CodeIcon } from "@/components/icons"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"
import { firestoreService, type ClientData, type ModelData } from "@/lib/firestore"
import { parseModelData } from "@/lib/model-helpers"

export default function AdminDashboard() {
  const router = useRouter()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [clients, setClients] = useState<ClientData[]>([])
  const [models, setModels] = useState<ModelData[]>([])

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      try {
        // TODO: Migrating to Firestore. Appwrite services commented out.
        // const [clientsRes, modelsRes] = await Promise.all([clientService.list(user.uid), modelService.list()])
        // setClients(clientsRes.documents)
        // setModels(modelsRes.documents)

        // Mock data for now or empty
        // setClients([])
        // setModels([])

        const [clientsData, modelsData] = await Promise.all([
          firestoreService.getClients(user.uid),
          firestoreService.getModels()
        ])

        setClients(clientsData)
        setModels(modelsData)
      } catch (error) {
        console.log("[v0] Error fetching dashboard data:", error)
        toast.error("Failed to load dashboard data")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [user])

  const stats = {
    totalModels: models.length,
    totalClients: clients.length,
    totalViews: "0",
    embeds: clients.length,
  }

  const recentModels = models.slice(0, 3).map((model) => {
    const parsed = parseModelData(model)
    return {
      id: model.id!,
      name: model.name,
      materialsCount: parsed.materials.length,
      colorsCount: parsed.materials.reduce((acc, mat) => acc + mat.colors.length, 0),
    }
  })

  const recentClients = clients.slice(0, 2).map((client) => ({
    id: client.id!,
    name: client.name,
    email: client.email,
    plan: client.subscriptionPlan,
    modelsCount: models.filter((m) => m.clientId === client.id).length,
  }))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <>
      <AdminHeader title="Dashboard" description="Overview of your 3D configurator platform" />

      <div className="p-4 lg:p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Total Models" value={stats.totalModels} icon={CubeIcon} description="All uploaded models" />
          <StatsCard title="Active Clients" value={stats.totalClients} icon={UsersIcon} description="Client accounts" />
          <StatsCard title="Total Views" value={stats.totalViews} icon={EyeIcon} description="Last 30 days" />
          <StatsCard title="Active Embeds" value={stats.embeds} icon={CodeIcon} />
        </div>

        {/* Recent Models */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Models</h2>
            <Link href="/admin/models">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
          {recentModels.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentModels.map((model) => (
                <ModelCard
                  key={model.id}
                  id={model.id}
                  name={model.name}
                  materialsCount={model.materialsCount}
                  colorsCount={model.colorsCount}
                  onView={() => window.open(`/demo?model=${model.id}`, "_blank")}
                  onEdit={() => router.push("/admin/models")}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No models yet.{" "}
              <Link href="/admin/models" className="text-primary hover:underline">
                Upload your first model
              </Link>
            </div>
          )}
        </div>

        {/* Recent Clients */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Clients</h2>
            <Link href="/admin/clients">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
          {recentClients.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentClients.map((client) => (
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
                    )
                    toast.success("Embed code copied!")
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No clients yet.{" "}
              <Link href="/admin/clients" className="text-primary hover:underline">
                Add your first client
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
