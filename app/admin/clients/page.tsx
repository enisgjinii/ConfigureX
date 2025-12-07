"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/admin-header"
import { ClientCard } from "@/components/admin/client-card"
import { AddClientDialog } from "@/components/admin/add-client-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusIcon } from "@/components/icons"
import { Search, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { clientService, modelService, type AppwriteClient, type AppwriteModel } from "@/lib/appwrite"

interface ClientListItem {
  id: string
  name: string
  email: string
  plan: "basic" | "pro" | "business"
  modelsCount: number
}

export default function ClientsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [clients, setClients] = useState<ClientListItem[]>([])
  const [search, setSearch] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      try {
        // TODO: Migrating to Firestore. Appwrite services commented out.
        /*
        const [clientsRes, modelsRes] = await Promise.all([clientService.list(user.$id), modelService.list()])

        const clientsList = clientsRes.documents.map((client: AppwriteClient) => ({
          id: client.$id,
          name: client.name,
          email: client.email,
          plan: client.subscriptionPlan,
          modelsCount: modelsRes.documents.filter((m: AppwriteModel) => m.clientId === client.$id).length,
        }))

        setClients(clientsList)
        */
        setClients([])
      } catch (error) {
        console.log("[v0] Error fetching clients:", error)
        toast.error("Failed to load clients")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [user])

  const filteredClients = clients.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()),
  )

  const handleAdd = async (data: { name: string; email: string; plan: "basic" | "pro" | "business" }) => {
    if (!user) return

    toast.error("Adding clients disabled during migration")
    /*
    try {
      const newClient = await clientService.create({
        name: data.name,
        email: data.email,
        themeColor: "#10b981",
        subscriptionPlan: data.plan,
        userId: user.$id,
      })

      setClients([
        {
          id: newClient.$id,
          name: data.name,
          email: data.email,
          plan: data.plan,
          modelsCount: 0,
        },
        ...clients,
      ])

      toast.success(`Client "${data.name}" added successfully`)
    } catch (error) {
      console.log("[v0] Error adding client:", error)
      toast.error("Failed to add client")
    }
    */
  }

  const handleDelete = async (id: string) => {
    toast.error("Delete disabled during migration")
    /*
    try {
      await clientService.delete(id)
      setClients(clients.filter((c) => c.id !== id))
      toast.success("Client deleted")
    } catch (error) {
      console.log("[v0] Error deleting client:", error)
      toast.error("Failed to delete client")
    }
    */
  }

  const handleView = (id: string) => {
    router.push(`/admin/clients/${id}`)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <>
      <AdminHeader
        title="Clients"
        description="Manage your client accounts"
        action={
          <Button onClick={() => setAddOpen(true)}>
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        }
      />

      <div className="p-4 lg:p-6 space-y-6">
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
              onView={() => handleView(client.id)}
              onEdit={() => toast.info("Edit client - coming soon")}
              onEmbed={() => {
                const embedCode = `<script src="${window.location.origin}/embed.js" data-client="${client.id}"></script>`
                navigator.clipboard.writeText(embedCode)
                toast.success("Embed code copied to clipboard!")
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

      <AddClientDialog open={addOpen} onOpenChange={setAddOpen} onAdd={handleAdd} />
    </>
  )
}
