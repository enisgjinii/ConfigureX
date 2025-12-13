"use client";

import { useState } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import {
  Loader2,
  Palette,
  User,
  Bell,
  Shield,
  Upload,
  Sparkles,
} from "lucide-react";
import { useTheme } from "next-themes";

export default function SettingsPage() {
  const { user } = useAuth();
  const { setTheme, theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  // Mock state for notification settings
  const [notifications, setNotifications] = useState({
    emailResult: true,
    emailMarketing: false,
    securityAlerts: true,
  });

  // Mock state for profile
  const [profile, setProfile] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
  });

  // Mock state for branding
  const [branding, setBranding] = useState({
    customLogo: null as string | null,
    brandColor: "#000000",
    removeBranding: false,
  });

  const handleProfileUpdate = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success("Profile updated successfully");
    setIsLoading(false);
  };

  return (
    <div className="space-y-8">
      <AdminHeader />

      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account settings and preferences.
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-4 max-w-5xl mx-auto w-full">
        {/* Profile Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <CardTitle>Profile</CardTitle>
            </div>
            <CardDescription>Update your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.photoURL || ""} />
                <AvatarFallback className="text-lg">
                  {user?.email?.charAt(0).toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm">
                Change Avatar
              </Button>
            </div>
            <Separator />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Display Name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={profile.email}
                  disabled
                  className="bg-muted"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleProfileUpdate} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </CardFooter>
        </Card>

        {/* Appearance Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              <CardTitle>Appearance</CardTitle>
            </div>
            <CardDescription>
              Customize the look and feel of the dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Theme Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Select your preferred theme for the interface.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-secondary p-1 rounded-lg border border-border">
                <Button
                  variant={theme === "light" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setTheme("light")}
                  className="h-8"
                >
                  Light
                </Button>
                <Button
                  variant={theme === "dark" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                  className="h-8"
                >
                  Dark
                </Button>
                <Button
                  variant={theme === "system" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setTheme("system")}
                  className="h-8"
                >
                  System
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <CardTitle>Notifications</CardTitle>
            </div>
            <CardDescription>Configure how you receive alerts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Result Emails</Label>
                <p className="text-sm text-muted-foreground">
                  Receive emails when a new model is ready.
                </p>
              </div>
              <Switch
                checked={notifications.emailResult}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, emailResult: checked })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Security Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Receive emails about suspicious activity.
                </p>
              </div>
              <Switch
                checked={notifications.securityAlerts}
                onCheckedChange={(checked) =>
                  setNotifications({
                    ...notifications,
                    securityAlerts: checked,
                  })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Marketing Emails</Label>
                <p className="text-sm text-muted-foreground">
                  Receive emails about new features and offers.
                </p>
              </div>
              <Switch
                checked={notifications.emailMarketing}
                onCheckedChange={(checked) =>
                  setNotifications({
                    ...notifications,
                    emailMarketing: checked,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Branding Section - NEW FEATURE */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <CardTitle>Branding & White-label</CardTitle>
            </div>
            <CardDescription>
              Customize the viewer with your own brand identity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Custom Logo</Label>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg border border-dashed border-primary/50 flex items-center justify-center bg-background">
                    {branding.customLogo ? (
                      <img
                        src={branding.customLogo}
                        alt="Logo"
                        className="max-h-8 max-w-8"
                      />
                    ) : (
                      <Upload className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info("Logo upload simulated")}
                  >
                    Upload Logo
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Brand Color</Label>
                <div className="flex items-center gap-4">
                  <div className="h-10 w-full rounded-md border border-input bg-background flex items-center px-3 gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: branding.brandColor }}
                    />
                    <span className="text-sm font-mono">
                      {branding.brandColor}
                    </span>
                  </div>
                  <Input
                    type="color"
                    className="w-12 h-10 p-1 cursor-pointer"
                    value={branding.brandColor}
                    onChange={(e) =>
                      setBranding({ ...branding, brandColor: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-primary/20" />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">
                  Remove "Powered by ConfigureX"
                </Label>
                <p className="text-sm text-muted-foreground">
                  Hide the platform branding from the 3D viewer footer.
                </p>
              </div>
              <Switch
                checked={branding.removeBranding}
                onCheckedChange={(checked) =>
                  setBranding({ ...branding, removeBranding: checked })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
