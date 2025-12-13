"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    Activity, Filter, Search, User, FileText, Settings, Trash, Plus, Download
} from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

const initialLogs = [
    { id: 1, user: "Enis Gjini", action: "Updated Model", target: "Sofa V2", date: "2 mins ago", type: "update" },
    { id: 2, user: "Sarah Designer", action: "Deleted Texture", target: "Old Fabric", date: "1 hour ago", type: "delete" },
    { id: 3, user: "System", action: "Backup Created", target: "Daily Backup", date: "4 hours ago", type: "system" },
    { id: 4, user: "Enis Gjini", action: "Changed Plan", target: "Pro Tier", date: "1 day ago", type: "settings" },
    { id: 5, user: "Sarah Designer", action: "Published Campaign", target: "Summer Sale", date: "2 days ago", type: "create" },
]

export default function ActivityPage() {
    const [logs] = useState(initialLogs)

    const getIcon = (type: string) => {
        switch (type) {
            case 'create': return <Plus className="w-4 h-4 text-green-500" />
            case 'delete': return <Trash className="w-4 h-4 text-red-500" />
            case 'update': return <FileText className="w-4 h-4 text-blue-500" />
            case 'settings': return <Settings className="w-4 h-4 text-purple-500" />
            default: return <Activity className="w-4 h-4 text-gray-500" />
        }
    }

    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
                    <p className="text-muted-foreground mt-1">Track all system activity and changes.</p>
                </div>
                <Button variant="outline" className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Activity Feed</CardTitle>
                        <div className="flex items-center gap-2">
                            <Input placeholder="Search logs..." className="w-64" />
                            <Button variant="outline" size="icon"><Filter className="w-4 h-4" /></Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Activity</TableHead>
                                <TableHead>Target</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Details</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <span className="bg-primary/10 p-1 rounded">
                                            <User className="w-3 h-3 text-primary" />
                                        </span>
                                        {log.user}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {getIcon(log.type)}
                                            {log.action}
                                        </div>
                                    </TableCell>
                                    <TableCell><Badge variant="outline">{log.target}</Badge></TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{log.date}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">View</Button>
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
