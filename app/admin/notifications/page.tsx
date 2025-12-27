"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Bell, Send, Users, User, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { sendNotification, NotificationType, AppNotification } from "@/lib/notifications";
import { db } from "@/lib/firestore";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

export default function NotificationsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [sentNotifications, setSentNotifications] = useState<AppNotification[]>([]);
    const [formData, setFormData] = useState({
        target: "all",
        userId: "",
        title: "",
        message: "",
        type: "info" as NotificationType,
        actionUrl: "",
        actionLabel: "",
    });

    const fetchNotifications = async () => {
        setIsFetching(true);
        try {
            const notificationsRef = collection(db, "notifications");
            const q = query(notificationsRef, orderBy("createdAt", "desc"), limit(50));
            const snap = await getDocs(q);

            const notifications: AppNotification[] = [];
            snap.forEach((doc) => {
                const data = doc.data();
                notifications.push({
                    id: doc.id,
                    userId: data.userId,
                    title: data.title,
                    message: data.message,
                    type: data.type,
                    read: data.read,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    expiresAt: data.expiresAt?.toDate(),
                    actionUrl: data.actionUrl,
                    actionLabel: data.actionLabel,
                });
            });

            setSentNotifications(notifications);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await sendNotification({
                userId: formData.target === "all" ? "all" : formData.userId,
                title: formData.title,
                message: formData.message,
                type: formData.type,
                actionUrl: formData.actionUrl || undefined,
                actionLabel: formData.actionLabel || undefined,
            });

            toast.success("Notification sent successfully");
            setFormData({
                target: "all",
                userId: "",
                title: "",
                message: "",
                type: "info",
                actionUrl: "",
                actionLabel: "",
            });

            // Refresh the list
            fetchNotifications();
        } catch (error) {
            console.error(error);
            toast.error("Failed to send notification");
        } finally {
            setIsLoading(false);
        }
    };

    const getTypeBadgeColor = (type: NotificationType) => {
        switch (type) {
            case "success": return "bg-green-500/10 text-green-500";
            case "warning": return "bg-yellow-500/10 text-yellow-500";
            case "error": return "bg-red-500/10 text-red-500";
            default: return "bg-blue-500/10 text-blue-500";
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
                <p className="text-muted-foreground mt-2">
                    Send in-app notifications and announcements to users.
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Send Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Send className="h-5 w-5" />
                            Send Notification
                        </CardTitle>
                        <CardDescription>
                            Create a new notification. The All Users option broadcasts to everyone.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Target</Label>
                                    <Select
                                        value={formData.target}
                                        onValueChange={(val) => setFormData({ ...formData, target: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-4 w-4" />
                                                    All Users
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="user">
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4" />
                                                    Specific User
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Type</Label>
                                    <Select
                                        value={formData.type}
                                        onValueChange={(val) => setFormData({ ...formData, type: val as NotificationType })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="info">Info</SelectItem>
                                            <SelectItem value="success">Success</SelectItem>
                                            <SelectItem value="warning">Warning</SelectItem>
                                            <SelectItem value="error">Error</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {formData.target === "user" && (
                                <div className="space-y-2">
                                    <Label>User ID</Label>
                                    <Input
                                        placeholder="Enter user ID..."
                                        value={formData.userId}
                                        onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                                        required
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label>Title</Label>
                                <Input
                                    placeholder="Notification Title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Message</Label>
                                <Textarea
                                    placeholder="The content of the notification..."
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    required
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Action URL (Optional)</Label>
                                    <Input
                                        placeholder="https://..."
                                        value={formData.actionUrl}
                                        onChange={(e) => setFormData({ ...formData, actionUrl: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Action Label</Label>
                                    <Input
                                        placeholder="View Details"
                                        value={formData.actionLabel}
                                        onChange={(e) => setFormData({ ...formData, actionLabel: e.target.value })}
                                    />
                                </div>
                            </div>

                            <Button type="submit" disabled={isLoading} className="w-full">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="mr-2 h-4 w-4" />
                                        Send Notification
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Stats */}
                <div className="space-y-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg">Quick Stats</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                                <p className="text-3xl font-bold">{sentNotifications.length}</p>
                                <p className="text-sm text-muted-foreground">Total Sent</p>
                            </div>
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                                <p className="text-3xl font-bold">
                                    {sentNotifications.filter(n => n.userId === "all").length}
                                </p>
                                <p className="text-sm text-muted-foreground">Broadcasts</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Recent Notifications */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5" />
                                Sent Notifications
                            </CardTitle>
                            <CardDescription>
                                History of all notifications sent through the admin panel.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" onClick={fetchNotifications} disabled={isFetching}>
                            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isFetching ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : sentNotifications.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No notifications sent yet.
                        </div>
                    ) : (
                        <div className="border rounded-lg overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Target</TableHead>
                                        <TableHead>Sent</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sentNotifications.slice(0, 20).map((notification) => (
                                        <TableRow key={notification.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{notification.title}</p>
                                                    <p className="text-xs text-muted-foreground truncate max-w-xs">
                                                        {notification.message}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={getTypeBadgeColor(notification.type)}>
                                                    {notification.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {notification.userId === "all" ? (
                                                    <Badge variant="secondary">All Users</Badge>
                                                ) : (
                                                    <span className="text-sm font-mono truncate max-w-20 block">
                                                        {notification.userId.slice(0, 8)}...
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {notification.createdAt.toLocaleDateString()}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
