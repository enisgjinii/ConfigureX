"use client"

import { useState, useEffect } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { ModelCard } from "@/components/admin/model-card"
import { UploadModelDialog } from "@/components/admin/upload-model-dialog"
import { ConfigureModelDialog, type ModelConfiguration } from "@/components/admin/configure-model-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusIcon } from "@/components/icons"
import { Search, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { firestoreService, type ClientData, type ModelData } from "@/lib/firestore"
import { parseModelData } from "@/lib/model-helpers"

interface ModelListItem {
  id: string
  name: string
  materialsCount: number
  colorsCount: number
  clientId: string
}

export default function ModelsPage() {
  const { user } = useAuth()
  const [models, setModels] = useState<ModelListItem[]>([])
  const [clients, setClients] = useState<ClientData[]>([])
  const [search, setSearch] = useState("")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [configureOpen, setConfigureOpen] = useState(false)
  const [selectedModel, setSelectedModel] = useState<{ id: string; name: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return

      try {
        const [modelsData, clientsData] = await Promise.all([
          firestoreService.getModels(), // Should likely be filtered by user, but getModels returns all for now
          firestoreService.getClients(user.uid)
        ])

        const parsed = modelsData.map((model) => {
          const data = parseModelData(model)
          return {
            id: model.id!,
            name: model.name,
            materialsCount: data.materials.length,
            colorsCount: data.materials.reduce((acc, mat) => acc + mat.colors.length, 0),
            clientId: model.clientId,
          }
        })

        setModels(parsed)
        setClients(clientsData)
      } catch (error) {
        console.log("[v0] Error fetching models:", error)
        toast.error("Failed to load models")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [user])

  const filteredModels = models.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))

  const handleUpload = async (data: { name: string; file: File }) => {
    try {
      // Get first client or create one
      let clientId = clients[0]?.id
      if (!clientId && user) {
        const newClient = await firestoreService.createClient({
          name: user.displayName || "Default Client",
          email: user.email || "",
          themeColor: "#10b981",
          subscriptionPlan: "basic",
          userId: user.uid,
        })
        clientId = newClient.id!
        setClients([newClient as ClientData, ...clients])
      }

      // NOTE: Skipping Storage as per instruction.
      // We will create the model entry with a placeholder URL.
      const fileUrl = "https://example.com/placeholder.glb"

      // Create model document
      const newModel = await firestoreService.createModel({
        clientId: clientId!,
        name: data.name,
        materials: "[]",
        safeAreas: "[]",
        textOptions: "[]",
        fileUrl: fileUrl
      })

      setModels([
        {
          id: newModel.id!,
          name: data.name,
          materialsCount: 0,
          colorsCount: 0,
          clientId: clientId!,
        },
        ...models,
      ])

      toast.success(`Model "${data.name}" created (Storage skipped)`)
    } catch (error) {
      console.log("[v0] Error uploading model:", error)
      toast.error("Failed to upload model")
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await firestoreService.deleteModel(id)
      setModels(models.filter((m) => m.id !== id))
      toast.success("Model deleted")
    } catch (error) {
      console.log("[v0] Error deleting model:", error)
      toast.error("Failed to delete model")
    }
  }

  const handleEdit = (id: string) => {
    const model = models.find((m) => m.id === id)
    if (model) {
      setSelectedModel({ id: model.id, name: model.name })
      setConfigureOpen(true)
    }
  }

  const handleSaveConfig = async (config: ModelConfiguration) => {
    if (!selectedModel) return

    try {
      const textOptions = [{
        id: "default",
        fontFamily: "Inter",
        maxLength: config.maxTextLength,
        defaultText: ""
      }]

      await firestoreService.updateModel(selectedModel.id, {
        materials: JSON.stringify(config.materials),
        safeAreas: JSON.stringify(config.safeAreas),
        textOptions: JSON.stringify(textOptions),
      })

      setModels(
        models.map((m) =>
          m.id === selectedModel.id
            ? {
              ...m,
              materialsCount: config.materials.length,
              colorsCount: config.materials.reduce((acc, mat) => acc + mat.colors.length, 0),
            }
            : m,
        ),
      )

      toast.success("Model configuration saved")
    } catch (error) {
      console.log("[v0] Error saving config:", error)
      toast.error("Failed to save configuration")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <AdminHeader />

      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Models</h1>
          <p className="text-muted-foreground mt-1">Manage your 3D models.</p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          <PlusIcon className="w-4 h-4 mr-2" />
          Upload Model
        </Button>
      </div>

      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              id={model.id}
              name={model.name}
              materialsCount={model.materialsCount}
              colorsCount={model.colorsCount}
              onView={() => window.open(`/demo?model=${model.id}`, "_blank")}
              onEdit={() => handleEdit(model.id)}
              onDelete={() => handleDelete(model.id)}
            />
          ))}
        </div>

        {filteredModels.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No models found</p>
          </div>
        )}
      </div>

      <UploadModelDialog open={uploadOpen} onOpenChange={setUploadOpen} onUpload={handleUpload} />
      <ConfigureModelDialog
        open={configureOpen}
        onOpenChange={setConfigureOpen}
        model={selectedModel}
        onSave={handleSaveConfig}
      />
    </div>
  )
}
