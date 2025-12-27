"use client";

import { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Bell, Send, Users, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { sendNotification, NotificationType } from "@/lib/notifications";

export default function NotificationsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        target: "all",
        userId: "",
        title: "",
        message: "",
        type: "info" as NotificationType,
        actionUrl: "",
        actionLabel: "",
    });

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
        } catch (error) {
            console.error(error);
            toast.error("Failed to send notification");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
                <p className="text-muted-foreground mt-2">
                    Send in-app notifications and announcements to users.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Send className="h-5 w-5" />
                        Send Notification
                    </CardTitle>
                    <CardDescription>
                        Create a new notification. "All Users" will broadcast to everyone.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Target Audience</Label>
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
                                <Label>Notification Type</Label>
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
                                rows={4}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Action URL (Optional)</Label>
                                <Input
                                    placeholder="https://..."
                                    value={formData.actionUrl}
                                    onChange={(e) => setFormData({ ...formData, actionUrl: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Action Label (Optional)</Label>
                                <Input
                                    placeholder="e.g., View Details"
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
        </div>
    );
}
