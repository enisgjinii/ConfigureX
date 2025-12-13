"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    Plus, Search, TrendingUp, MousePointerClick,
    Share2, QrCode, Copy, BarChart3, ArrowUpRight
} from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"

const initialCampaigns = [
    { id: 1, name: "Summer Sale 2024", model: "Modern Sofa", type: "Social Media", clicks: 1243, conversions: 45, status: "Active" },
    { id: 2, name: "Email Blast #4", model: "Office Chair", type: "Email", clicks: 5430, conversions: 120, status: "Active" },
    { id: 3, name: "QR Code - Showroom", model: "Table Lamp", type: "Print (QR)", clicks: 89, conversions: 12, status: "Paused" },
]

export default function CampaignsPage() {
    const [campaigns, setCampaigns] = useState(initialCampaigns)

    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
                    <p className="text-muted-foreground mt-1">Track performance of your 3D models across different channels.</p>
                </div>
                <Button className="gap-2"><Plus className="w-4 h-4" /> Create Campaign</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12,234</div>
                        <p className="text-xs text-muted-foreground">+19% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Engagement</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">4m 32s</div>
                        <p className="text-xs text-muted-foreground">+2m from average</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">3.2%</div>
                        <p className="text-xs text-muted-foreground">+0.4% from last week</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Active Campaigns</CardTitle>
                    <CardDescription>Manage your tracking links and QR codes.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Campaign Name</TableHead>
                                <TableHead>Target Model</TableHead>
                                <TableHead>Channel</TableHead>
                                <TableHead>Clicks</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.map((camp) => (
                                <TableRow key={camp.id}>
                                    <TableCell className="font-medium">{camp.name}</TableCell>
                                    <TableCell>{camp.model}</TableCell>
                                    <TableCell><Badge variant="outline">{camp.type}</Badge></TableCell>
                                    <TableCell>{camp.clicks.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <span className={`flex items-center gap-2 ${camp.status === 'Active' ? 'text-green-500' : 'text-yellow-500'}`}>
                                            <span className="w-2 h-2 rounded-full bg-current" />
                                            {camp.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right flex gap-2 justify-end">
                                        <Button variant="ghost" size="icon" onClick={() => toast.success("Tracking link copied")}>
                                            <Copy className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon">
                                            <QrCode className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon">
                                            <ArrowUpRight className="w-4 h-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
