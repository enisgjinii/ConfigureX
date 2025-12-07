"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ModelCard } from "@/components/admin/model-card"
import { CopyIcon, CheckIcon } from "@/components/icons"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { clientService, modelService, parseModelData, type AppwriteClient, type AppwriteModel } from "@/lib/appwrite"

const planColors = {
  basic: "bg-secondary text-secondary-foreground",
  pro: "bg-primary/20 text-primary",
  business: "bg-chart-4/20 text-chart-4",
}

interface ModelListItem {
  id: string
  name: string
  materialsCount: number
  colorsCount: number
}

export default function ClientDetailPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = use(params)
  const [client, setClient] = useState<AppwriteClient | null>(null)
  const [clientModels, setClientModels] = useState<ModelListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // TODO: Migrating to Firestore. Appwrite services commented out.
        /*
        const [clientData, modelsRes] = await Promise.all([
          clientService.get(clientId),
          modelService.listByClientId(clientId),
        ])

        setClient(clientData)

        const parsed = modelsRes.documents.map((model: AppwriteModel) => {
          const data = parseModelData(model)
          return {
            id: model.$id,
            name: model.name,
            materialsCount: data.materials.length,
            colorsCount: data.materials.reduce((acc, mat) => acc + mat.colors.length, 0),
          }
        })

        setClientModels(parsed)
        */
        setClient(null)
        setClientModels([])
      } catch (error) {
        console.log("[v0] Error fetching client:", error)
        setClient(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [clientId])

  const getEmbedCode = () => {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
    return `<script src="${baseUrl}/embed.js" data-client="${clientId}"></script>`
  }

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(getEmbedCode())
    setCopied(true)
    toast.success("Embed code copied!")
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Client not found</p>
        <Link href="/admin/clients">
          <Button variant="link" className="px-0 mt-2">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to clients
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <>
      <AdminHeader
        title={client.name}
        description={`Client since ${new Date(client.$createdAt).toLocaleDateString()}`}
        action={
          <Link href="/admin/clients">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        }
      />

      <div className="p-4 lg:p-6 space-y-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Client Info */}
          <Card className="bg-card border-border lg:col-span-2">
            <CardHeader>
              <CardTitle>Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{client.email}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Plan</Label>
                  <div>
                    <Badge className={planColors[client.subscriptionPlan]}>
                      {client.subscriptionPlan.charAt(0).toUpperCase() + client.subscriptionPlan.slice(1)}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Theme Color</Label>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md border" style={{ backgroundColor: client.themeColor }} />
                    <code className="text-sm">{client.themeColor}</code>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Models</Label>
                  <p className="font-medium">{clientModels.length} active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Embed Code */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Embed Code</CardTitle>
              <CardDescription>Quick copy for this client</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Input value={getEmbedCode()} readOnly className="pr-10 font-mono text-xs bg-secondary border-border" />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={handleCopyEmbed}
                >
                  {copied ? <CheckIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                </Button>
              </div>
              <Link href={`/admin/embed?client=${clientId}`}>
                <Button variant="link" className="px-0 mt-2 text-sm">
                  Advanced embed options
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Client Models */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Assigned Models</h2>
          {clientModels.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {clientModels.map((model) => (
                <ModelCard
                  key={model.id}
                  id={model.id}
                  name={model.name}
                  materialsCount={model.materialsCount}
                  colorsCount={model.colorsCount}
                  onView={() => window.open(`/embed/${clientId}?model=${model.id}`, "_blank")}
                />
              ))}
            </div>
          ) : (
            <Card className="bg-card border-border">
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">No models assigned to this client yet.</p>
                <Link href="/admin/models">
                  <Button variant="link" className="mt-2">
                    Go to Models
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
