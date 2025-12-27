"use client";

import { useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Settings, Save, RefreshCw, Database, Mail, Shield, Bell } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
    const [isSaving, setIsSaving] = useState(false);
    const [settings, setSettings] = useState({
        siteName: "ConfigureX",
        siteDescription: "Advanced 3D Product Configurator",
        contactEmail: "support@configurex.io",
        maintenanceMode: false,
        allowSignups: true,
        requireEmailVerification: true,
        enableAnalytics: true,
        maxUploadSize: 50,
        storageLimit: 1024,
        enableNotifications: true,
        emailNotifications: true,
        slackWebhook: "",
        stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
        firebaseApiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
    });

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Simulate saving to backend/database
            await new Promise(resolve => setTimeout(resolve, 1000));
            toast.success("Settings saved successfully");
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Admin Settings</h1>
                    <p className="text-muted-foreground mt-1">
                        Configure your platform settings and preferences
                    </p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                        <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4 mr-2" />
                            Save Changes
                        </>
                    )}
                </Button>
            </div>

            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full max-w-2xl grid-cols-4">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="integrations">Integrations</TabsTrigger>
                    <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>General Settings</CardTitle>
                            <CardDescription>Basic platform configuration</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="siteName">Site Name</Label>
                                <Input
                                    id="siteName"
                                    value={settings.siteName}
                                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="siteDescription">Site Description</Label>
                                <Textarea
                                    id="siteDescription"
                                    value={settings.siteDescription}
                                    onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contactEmail">Contact Email</Label>
                                <Input
                                    id="contactEmail"
                                    type="email"
                                    value={settings.contactEmail}
                                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                                />
                            </div>

                            <div className="flex items-center justify-between py-3 border-t">
                                <div className="space-y-0.5">
                                    <Label htmlFor="maintenance">Maintenance Mode</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Temporarily disable public access
                                    </p>
                                </div>
                                <Switch
                                    id="maintenance"
                                    checked={settings.maintenanceMode}
                                    onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between py-3 border-t">
                                <div className="space-y-0.5">
                                    <Label htmlFor="analytics">Enable Analytics</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Track user behavior and platform metrics
                                    </p>
                                </div>
                                <Switch
                                    id="analytics"
                                    checked={settings.enableAnalytics}
                                    onCheckedChange={(checked) => setSettings({ ...settings, enableAnalytics: checked })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Storage Limits</CardTitle>
                            <CardDescription>Configure storage and upload limits</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="maxUpload">Max Upload Size (MB)</Label>
                                <Input
                                    id="maxUpload"
                                    type="number"
                                    value={settings.maxUploadSize}
                                    onChange={(e) => setSettings({ ...settings, maxUploadSize: parseInt(e.target.value) })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="storageLimit">Total Storage Limit (MB)</Label>
                                <Input
                                    id="storageLimit"
                                    type="number"
                                    value={settings.storageLimit}
                                    onChange={(e) => setSettings({ ...settings, storageLimit: parseInt(e.target.value) })}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="users" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>User Management</CardTitle>
                            <CardDescription>Configure user registration and authentication</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-3">
                                <div className="space-y-0.5">
                                    <Label htmlFor="signups">Allow New Signups</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Enable new user registration
                                    </p>
                                </div>
                                <Switch
                                    id="signups"
                                    checked={settings.allowSignups}
                                    onCheckedChange={(checked) => setSettings({ ...settings, allowSignups: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between py-3 border-t">
                                <div className="space-y-0.5">
                                    <Label htmlFor="emailVerify">Require Email Verification</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Users must verify email before access
                                    </p>
                                </div>
                                <Switch
                                    id="emailVerify"
                                    checked={settings.requireEmailVerification}
                                    onCheckedChange={(checked) => setSettings({ ...settings, requireEmailVerification: checked })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Admin Access</CardTitle>
                            <CardDescription>Manage admin permissions</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg bg-muted/50">
                                    <p className="text-sm font-medium mb-2">Current Admin Emails</p>
                                    <div className="flex flex-wrap gap-2">
                                        <code className="px-2 py-1 text-xs bg-background rounded">enisgjini@icloud.com</code>
                                        <code className="px-2 py-1 text-xs bg-background rounded">admin@configurex.io</code>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Configure in app/admin/layout.tsx
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="integrations" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>API Keys & Integrations</CardTitle>
                            <CardDescription>Configure external service integrations</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="stripeKey">Stripe Publishable Key</Label>
                                <Input
                                    id="stripeKey"
                                    type="password"
                                    value={settings.stripePublishableKey}
                                    onChange={(e) => setSettings({ ...settings, stripePublishableKey: e.target.value })}
                                    placeholder="pk_test_..."
                                />
                                <p className="text-xs text-muted-foreground">
                                    Update in .env.local file
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="firebaseKey">Firebase API Key</Label>
                                <Input
                                    id="firebaseKey"
                                    type="password"
                                    value={settings.firebaseApiKey}
                                    onChange={(e) => setSettings({ ...settings, firebaseApiKey: e.target.value })}
                                    placeholder="AIza..."
                                />
                                <p className="text-xs text-muted-foreground">
                                    Update in .env.local file
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slackWebhook">Slack Webhook URL (Optional)</Label>
                                <Input
                                    id="slackWebhook"
                                    type="url"
                                    value={settings.slackWebhook}
                                    onChange={(e) => setSettings({ ...settings, slackWebhook: e.target.value })}
                                    placeholder="https://hooks.slack.com/..."
                                />
                                <p className="text-xs text-muted-foreground">
                                    Receive admin notifications in Slack
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Settings</CardTitle>
                            <CardDescription>Configure how you receive alerts</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between py-3">
                                <div className="space-y-0.5">
                                    <Label htmlFor="notifications">Enable Notifications</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Receive platform alerts
                                    </p>
                                </div>
                                <Switch
                                    id="notifications"
                                    checked={settings.enableNotifications}
                                    onCheckedChange={(checked) => setSettings({ ...settings, enableNotifications: checked })}
                                />
                            </div>

                            <div className="flex items-center justify-between py-3 border-t">
                                <div className="space-y-0.5">
                                    <Label htmlFor="emailNotif">Email Notifications</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified via email
                                    </p>
                                </div>
                                <Switch
                                    id="emailNotif"
                                    checked={settings.emailNotifications}
                                    onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
                                    disabled={!settings.enableNotifications}
                                />
                            </div>

                            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                                <p className="text-sm font-medium">Notification Events</p>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                    <li>• New user registrations</li>
                                    <li>• New contact form submissions</li>
                                    <li>• Subscription changes</li>
                                    <li>• System errors and warnings</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
