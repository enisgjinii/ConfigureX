"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Mail, Clock, CheckCircle, Loader2, Search, Archive, Trash2, MailOpen, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ContactMessage {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    projectType?: string;
    budget?: string;
    details?: string;
    message?: string;
    subject?: string;
    status: 'read' | 'unread' | 'archived';
    priority?: 'low' | 'medium' | 'high';
    createdAt: any;
}

export default function ContactsPage() {
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [filteredMessages, setFilteredMessages] = useState<ContactMessage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
    const [searchQuery, setSearchQuery] = useState("");
    const [priorityFilter, setPriorityFilter] = useState<string>("all");

    const fetchMessages = async () => {
        setIsLoading(true);
        try {
            const q = query(collection(db, "contacts"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);
            const data: ContactMessage[] = [];

            snapshot.forEach((doc) => {
                const docData = doc.data();
                data.push({
                    id: doc.id,
                    email: docData.email,
                    firstName: docData.firstName,
                    lastName: docData.lastName,
                    projectType: docData.projectType,
                    budget: docData.budget,
                    details: docData.details || docData.message,
                    status: docData.status || 'unread',
                    priority: docData.priority || 'medium',
                    createdAt: docData.createdAt
                });
            });

            setMessages(data);
            filterMessages(data, activeTab, searchQuery, priorityFilter);
        } catch (error) {
            console.error("Error fetching contacts:", error);
            toast.error("Failed to load messages");
        } finally {
            setIsLoading(false);
        }
    };

    const filterMessages = (msgs: ContactMessage[], tab: string, search: string, priority: string) => {
        let filtered = msgs;

        // Filter by tab
        if (tab !== 'all') {
            filtered = filtered.filter(m => m.status === tab);
        }

        // Filter by search
        if (search) {
            const lowerSearch = search.toLowerCase();
            filtered = filtered.filter(m =>
                m.email.toLowerCase().includes(lowerSearch) ||
                m.firstName?.toLowerCase().includes(lowerSearch) ||
                m.lastName?.toLowerCase().includes(lowerSearch) ||
                m.details?.toLowerCase().includes(lowerSearch)
            );
        }

        // Filter by priority
        if (priority !== 'all') {
            filtered = filtered.filter(m => m.priority === priority);
        }

        setFilteredMessages(filtered);
    };

    useEffect(() => {
        fetchMessages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        filterMessages(messages, activeTab, searchQuery, priorityFilter);
    }, [messages, activeTab, searchQuery, priorityFilter]);

    const markAsRead = async (id: string, currentStatus: string) => {
        if (currentStatus === 'read') return;

        try {
            await updateDoc(doc(db, "contacts", id), {
                status: 'read'
            });

            setMessages(messages.map(m => m.id === id ? { ...m, status: 'read' as const } : m));
            toast.success("Marked as read");
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        }
    };

    const archiveMessage = async (id: string) => {
        try {
            await updateDoc(doc(db, "contacts", id), {
                status: 'archived'
            });

            setMessages(messages.map(m => m.id === id ? { ...m, status: 'archived' as const } : m));
            toast.success("Message archived");
        } catch (error) {
            console.error("Error archiving:", error);
            toast.error("Failed to archive");
        }
    };

    const deleteMessage = async (id: string) => {
        if (!confirm("Are you sure you want to delete this message?")) return;

        try {
            await deleteDoc(doc(db, "contacts", id));
            setMessages(messages.filter(m => m.id !== id));
            toast.success("Message deleted");
        } catch (error) {
            console.error("Error deleting:", error);
            toast.error("Failed to delete");
        }
    };

    const updatePriority = async (id: string, priority: 'low' | 'medium' | 'high') => {
        try {
            await updateDoc(doc(db, "contacts", id), { priority });
            setMessages(messages.map(m => m.id === id ? { ...m, priority } : m));
            toast.success(`Priority updated to ${priority}`);
        } catch (error) {
            console.error("Error updating priority:", error);
            toast.error("Failed to update priority");
        }
    };

    const stats = {
        total: messages.length,
        unread: messages.filter(m => m.status === 'unread').length,
        read: messages.filter(m => m.status === 'read').length,
        archived: messages.filter(m => m.status === 'archived').length
    };

    if (isLoading) {
        return (
            <div className="p-12 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Contact Inquiries</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage customer contact requests
                    </p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchMessages}>
                    Refresh
                </Button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Unread</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{stats.unread}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Read</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{stats.read}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Archived</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-500">{stats.archived}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search messages..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="Filter by priority" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Messages Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                <TabsList className="grid w-full max-w-md grid-cols-4">
                    <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
                    <TabsTrigger value="unread">Unread ({stats.unread})</TabsTrigger>
                    <TabsTrigger value="read">Read ({stats.read})</TabsTrigger>
                    <TabsTrigger value="archived">Archived ({stats.archived})</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-6">
                    <div className="grid gap-4">
                        
                        {filteredMessages.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground border rounded-lg bg-muted/10">
                                <Mail className="h-10 w-10 mx-auto mb-3 opacity-20" />
                                <p>No messages in this category.</p>
                            </div>
                        ) : (
                            filteredMessages.map((msg) => {
                                let dateStr = "Unknown date";
                                if (msg.createdAt?.toDate) {
                                    dateStr = formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true });
                                } else if (msg.createdAt) {
                                    try {
                                        const date = new Date(msg.createdAt);
                                        if (!isNaN(date.getTime())) {
                                            dateStr = formatDistanceToNow(date, { addSuffix: true });
                                        }
                                    } catch (e) { }
                                }

                                const subject = msg.projectType
                                    ? `Project Inquiry: ${msg.projectType}`
                                    : (msg.subject || "No Subject");

                                const name = msg.firstName
                                    ? `${msg.firstName} ${msg.lastName || ''}`
                                    : (msg.email.split('@')[0]);

                                return (
                                    <Card
                                        key={msg.id}
                                        className={cn(
                                            "transition-all hover:shadow-md",
                                            msg.status === 'unread' && 'border-primary/50 bg-primary/5'
                                        )}
                                    >
                                        <CardHeader className="flex flex-row items-start justify-between pb-3">
                                            <div className="space-y-1 flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {msg.status === 'unread' && (
                                                        <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                                                    )}
                                                    <CardTitle className="text-base">{subject}</CardTitle>
                                                    {msg.priority && (
                                                        <Badge variant={
                                                            msg.priority === 'high' ? 'destructive' :
                                                            msg.priority === 'medium' ? 'default' : 'secondary'
                                                        } className="text-[10px]">
                                                            {msg.priority}
                                                        </Badge>
                                                    )}
                                                </div>
                                                <CardDescription className="flex items-center gap-2 text-xs">
                                                    <Mail className="h-3 w-3" />
                                                    <span className="font-medium text-foreground">{name}</span>
                                                    <span className="opacity-70">&lt;{msg.email}&gt;</span>
                                                </CardDescription>
                                            </div>
                                            <div className="flex items-center text-xs text-muted-foreground whitespace-nowrap ml-4">
                                                <Clock className="h-3 w-3 mr-1" />
                                                {dateStr}
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid gap-2 mb-4 text-sm">
                                                {msg.budget && (
                                                    <div className="flex gap-2">
                                                        <span className="font-semibold w-16 text-muted-foreground">Budget:</span>
                                                        <span>{msg.budget}</span>
                                                    </div>
                                                )}
                                                <div className="flex gap-2">
                                                    <span className="font-semibold w-16 text-muted-foreground shrink-0">Details:</span>
                                                    <p className="whitespace-pre-line text-foreground/90">{msg.details}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap justify-between items-center mt-4 gap-2 pt-4 border-t border-border/50">
                                                <div className="flex gap-2">
                                                    <Button size="sm" variant="outline" onClick={() => {
                                                        window.open(`mailto:${msg.email}?subject=Re: ${subject}`);
                                                    }}>
                                                        Reply via Email
                                                    </Button>
                                                    {msg.status === 'unread' && (
                                                        <Button size="sm" variant="secondary" onClick={() => markAsRead(msg.id, msg.status)}>
                                                            <CheckCircle className="h-4 w-4 mr-2" />
                                                            Mark Read
                                                        </Button>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <Select value={msg.priority || 'medium'} onValueChange={(v) => updatePriority(msg.id, v as any)}>
                                                        <SelectTrigger className="h-8 w-[100px] text-xs">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="low">Low</SelectItem>
                                                            <SelectItem value="medium">Medium</SelectItem>
                                                            <SelectItem value="high">High</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    {msg.status !== 'archived' && (
                                                        <Button size="sm" variant="ghost" onClick={() => archiveMessage(msg.id)}>
                                                            <Archive className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    <Button size="sm" variant="ghost" onClick={() => deleteMessage(msg.id)}>
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
