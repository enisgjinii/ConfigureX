"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin/admin-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, LifeBuoy, FileQuestion, Send, Clock, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

export default function SupportPage() {
    const [tickets, setTickets] = useState([
        { id: "T-1023", subject: "Texture upload failing on Safari", status: "Open", date: "2 hours ago", priority: "High" },
        { id: "T-0992", subject: "Billing inquiry for Enterprise plan", status: "Resolved", date: "2 days ago", priority: "Medium" },
    ])

    const [newTicket, setNewTicket] = useState({ subject: "", message: "" })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setTickets([{
            id: `T-${Math.floor(Math.random() * 10000)}`,
            subject: newTicket.subject,
            status: "Open",
            date: "Just now",
            priority: "Normal"
        }, ...tickets])
        setNewTicket({ subject: "", message: "" })
        toast.success("Ticket submitted successfully")
    }

    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Support & Help</h1>
                    <p className="text-muted-foreground mt-1">Get priority assistance from the ConfigureX team.</p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* New Ticket Form */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-primary" />
                            <CardTitle>Create New Ticket</CardTitle>
                        </div>
                        <CardDescription>Describe your issue and we'll get back to you ASAP.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input
                                    placeholder="e.g., Issue with GLB export"
                                    required
                                    value={newTicket.subject}
                                    onChange={e => setNewTicket({ ...newTicket, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Message</Label>
                                <Textarea
                                    placeholder="Describe the problem in detail..."
                                    className="min-h-[150px]"
                                    required
                                    value={newTicket.message}
                                    onChange={e => setNewTicket({ ...newTicket, message: e.target.value })}
                                />
                            </div>
                            <Button type="submit" className="w-full gap-2">
                                <Send className="w-4 h-4" /> Submit Ticket
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Resources & History */}
                <div className="space-y-6">
                    <Card className="bg-primary/5 border-primary/20">
                        <CardHeader>
                            <CardTitle className="text-lg">Priority Support Active</CardTitle>
                            <CardDescription>Your plan includes 24/7 dedicated support.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-4">
                            <Button variant="outline" className="w-full gap-2 bg-background">
                                <LifeBuoy className="w-4 h-4" /> Live Chat
                            </Button>
                            <Button variant="outline" className="w-full gap-2 bg-background">
                                <FileQuestion className="w-4 h-4" /> Documentation
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Ticket History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {tickets.map(ticket => (
                                    <div key={ticket.id} className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{ticket.subject}</span>
                                                <Badge variant="outline" className="text-xs">{ticket.id}</Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {ticket.date}</span>
                                                <span>•</span>
                                                <span>Priority: {ticket.priority}</span>
                                            </div>
                                        </div>
                                        <Badge variant={ticket.status === 'Open' ? 'default' : 'secondary'}>
                                            {ticket.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
