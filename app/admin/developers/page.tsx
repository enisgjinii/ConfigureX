"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Terminal, Key, Webhook, Copy, Check, Trash2, Plus, AlertCircle, Eye, EyeOff } from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export default function DevelopersPage() {
    const [apiKeys, setApiKeys] = useState([
        { id: 1, name: "Production Key", prefix: "pk_live_", key: "pk_live_51M...", created: "2024-01-15", lastUsed: "2 mins ago" },
        { id: 2, name: "Test Key", prefix: "pk_test_", key: "pk_test_51M...", created: "2024-03-20", lastUsed: "Never" },
    ])

    const [webhooks, setWebhooks] = useState([
        { id: 1, url: "https://api.acmecorp.com/webhooks/models", events: ["model.created", "model.updated"], status: "active" },
    ])

    const generateKey = () => {
        const newKey = {
            id: Math.random(),
            name: "New API Key",
            prefix: "pk_live_",
            key: "pk_live_" + Math.random().toString(36).substring(7),
            created: "Just now",
            lastUsed: "Never"
        }
        setApiKeys([...apiKeys, newKey])
        toast.success("New API Key generated")
    }

    const deleteKey = (id: number) => {
        setApiKeys(apiKeys.filter(k => k.id !== id))
        toast.success("API Key revoked")
    }

    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-2">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Developer Hub</h1>
                    <p className="text-muted-foreground mt-1">Manage API keys, webhooks, and integrations.</p>
                </div>
                <Button onClick={() => window.open('https://docs.configurex.com', '_blank')}>
                    View Documentation
                </Button>
            </div>

            <Tabs defaultValue="keys" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="keys" className="gap-2"><Key className="w-4 h-4" /> API Keys</TabsTrigger>
                    <TabsTrigger value="webhooks" className="gap-2"><Webhook className="w-4 h-4" /> Webhooks</TabsTrigger>
                    <TabsTrigger value="logs" className="gap-2"><Terminal className="w-4 h-4" /> Logs</TabsTrigger>
                </TabsList>

                {/* API KEYS TAB */}
                <TabsContent value="keys" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>API Keys</CardTitle>
                                    <CardDescription>Refrain from sharing your secret API keys.</CardDescription>
                                </div>
                                <Button onClick={generateKey} className="gap-2"><Plus className="w-4 h-4" /> Create New Key</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Token</TableHead>
                                        <TableHead>Created</TableHead>
                                        <TableHead>Last Used</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {apiKeys.map((key) => (
                                        <TableRow key={key.id}>
                                            <TableCell className="font-medium">{key.name}</TableCell>
                                            <TableCell className="font-mono text-muted-foreground">{key.key}</TableCell>
                                            <TableCell>{key.created}</TableCell>
                                            <TableCell>{key.lastUsed}</TableCell>
                                            <TableCell className="text-right flex gap-2 justify-end">
                                                <Button variant="ghost" size="icon" onClick={() => {
                                                    navigator.clipboard.writeText(key.key)
                                                    toast.success("Copied to clipboard")
                                                }}>
                                                    <Copy className="w-4 h-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteKey(key.id)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* WEBHOOKS TAB */}
                <TabsContent value="webhooks" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>Webhooks</CardTitle>
                                    <CardDescription>Listen for events on your server.</CardDescription>
                                </div>
                                <Button className="gap-2" variant="outline"><Plus className="w-4 h-4" /> Add Endpoint</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Endpoint URL</TableHead>
                                        <TableHead>Events</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {webhooks.map((hook) => (
                                        <TableRow key={hook.id}>
                                            <TableCell className="font-mono">{hook.url}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-1 flex-wrap">
                                                    {hook.events.map(e => <Badge key={e} variant="outline" className="text-xs">{e}</Badge>)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/20">Active</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm">Test</Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* LOGS TAB */}
                <TabsContent value="logs" className="space-y-4">
                    <Card className="bg-black/95 border-none text-green-400 font-mono text-sm h-[400px] overflow-y-auto">
                        <CardHeader>
                            <CardTitle className="text-green-500">Request Logs</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between opacity-50 border-b border-green-900 pb-2 mb-4">
                                <span>TIMESTAMP</span>
                                <span>METHOD</span>
                                <span>PATH</span>
                                <span>STATUS</span>
                                <span>LATENCY</span>
                            </div>
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex justify-between hover:bg-green-900/20 p-1 rounded cursor-pointer">
                                    <span className="opacity-70">2024-04-12 10:23:{10 + i}</span>
                                    <span className="text-blue-400">GET</span>
                                    <span>/v1/models</span>
                                    <span className="text-green-500">200</span>
                                    <span className="opacity-70">{20 + i * 5}ms</span>
                                </div>
                            ))}
                            <div className="flex justify-between hover:bg-red-900/20 p-1 rounded cursor-pointer text-red-400">
                                <span className="opacity-70">2024-04-12 10:24:01</span>
                                <span className="text-yellow-400">POST</span>
                                <span>/v1/clients</span>
                                <span className="text-red-500">401</span>
                                <span className="opacity-70">12ms</span>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
