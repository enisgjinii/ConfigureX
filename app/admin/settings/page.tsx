"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    appwriteEndpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "",
    appwriteProjectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || "",
    enableRealtime: true,
    enableSnapshots: true,
    enableGifExport: false,
  })

  const handleSave = () => {
    toast.success("Settings saved successfully")
  }

  return (
    <>
      <AdminHeader title="Settings" description="Configure your platform settings" />

      <div className="p-4 lg:p-6 space-y-6 max-w-3xl">
        {/* Appwrite Configuration */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Appwrite Configuration</CardTitle>
            <CardDescription>Configure your Appwrite backend connection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="endpoint">Appwrite Endpoint</Label>
              <Input
                id="endpoint"
                value={settings.appwriteEndpoint}
                onChange={(e) => setSettings({ ...settings, appwriteEndpoint: e.target.value })}
                placeholder="https://cloud.appwrite.io/v1"
                className="bg-secondary border-border font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="projectId">Project ID</Label>
              <Input
                id="projectId"
                value={settings.appwriteProjectId}
                onChange={(e) => setSettings({ ...settings, appwriteProjectId: e.target.value })}
                placeholder="your-project-id"
                className="bg-secondary border-border font-mono text-sm"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Set these values in your environment variables for production use.
            </p>
          </CardContent>
        </Card>

        {/* Feature Toggles */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Feature Toggles</CardTitle>
            <CardDescription>Enable or disable platform features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Realtime Updates</Label>
                <p className="text-sm text-muted-foreground">Sync configuration changes in real-time</p>
              </div>
              <Switch
                checked={settings.enableRealtime}
                onCheckedChange={(checked) => setSettings({ ...settings, enableRealtime: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Snapshot Export</Label>
                <p className="text-sm text-muted-foreground">Allow users to download PNG snapshots</p>
              </div>
              <Switch
                checked={settings.enableSnapshots}
                onCheckedChange={(checked) => setSettings({ ...settings, enableSnapshots: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>GIF Export (Pro)</Label>
                <p className="text-sm text-muted-foreground">Allow users to export animated GIFs</p>
              </div>
              <Switch
                checked={settings.enableGifExport}
                onCheckedChange={(checked) => setSettings({ ...settings, enableGifExport: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </div>
    </>
  )
}
