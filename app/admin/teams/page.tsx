"use client"

import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { PlusIcon, UserPlus, Mail, Shield, MoreHorizontal } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const members = [
    { id: 1, name: "Enis Gjini", email: "enis@example.com", role: "Owner", avatar: "EG", status: "Active" },
    { id: 2, name: "Sarah Designer", email: "sarah@example.com", role: "Editor", avatar: "SD", status: "Active" },
    { id: 3, name: "Market Team", email: "marketing@example.com", role: "Viewer", avatar: "MT", status: "Pending" },
]

export default function TeamsPage() {
    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
                    <p className="text-muted-foreground mt-1">Manage access and roles for your organization.</p>
                </div>
                <Button className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Invite Member
                </Button>
            </div>

            <div className="grid gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Members</CardTitle>
                        <CardDescription>People with access to this workspace.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Search Filter */}
                            <div className="flex gap-2 mb-4">
                                <Input placeholder="Search members..." className="max-w-sm" />
                            </div>

                            {/* List */}
                            <div className="space-y-2">
                                {members.map((member) => (
                                    <div key={member.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <Avatar>
                                                <AvatarFallback>{member.avatar}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-sm">{member.name}</p>
                                                <p className="text-xs text-muted-foreground">{member.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant={member.status === "Active" ? "default" : "secondary"}>{member.status}</Badge>

                                            <div className="w-32">
                                                <Select defaultValue={member.role}>
                                                    <SelectTrigger className="h-8">
                                                        <div className="flex items-center gap-2">
                                                            <Shield className="w-3 h-3 text-muted-foreground" />
                                                            <SelectValue placeholder="Role" />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Owner">Owner</SelectItem>
                                                        <SelectItem value="Admin">Admin</SelectItem>
                                                        <SelectItem value="Editor">Editor</SelectItem>
                                                        <SelectItem value="Viewer">Viewer</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <Button variant="ghost" size="icon">
                                                <MoreHorizontal className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pending Invites</CardTitle>
                        <CardDescription>Invitations sent but not yet accepted.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="p-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                            No pending invites.
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
