"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
    Camera,
    Mail,
    User as UserIcon,
    Briefcase,
    MapPin,
    Link as LinkIcon,
    Calendar,
    Check,
    Loader2,
    Upload,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { doc, updateDoc, getDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { updateProfile } from "firebase/auth";

export default function ProfilePage() {
    const { user, updateUserProfile } = useAuth();
    const { tier } = useSubscription();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form state
    const [displayName, setDisplayName] = useState("");
    const [bio, setBio] = useState("");
    const [company, setCompany] = useState("");
    const [location, setLocation] = useState("");
    const [website, setWebsite] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [joinedDate, setJoinedDate] = useState<Date | null>(null);

    const loadUserProfile = useCallback(async () => {
        if (!user) return;

        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                setBio(data.bio || "");
                setCompany(data.company || "");
                setLocation(data.location || "");
                setWebsite(data.website || "");
                if (data.createdAt) {
                    setJoinedDate(data.createdAt.toDate());
                }
            }
        } catch (error) {
            console.error("Error loading profile:", error);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            setDisplayName(user.displayName || "");
            setAvatarUrl(user.photoURL || "");
            loadUserProfile();
        }
    }, [user, loadUserProfile]);

    const handleSaveProfile = async () => {
        if (!user || !displayName.trim()) {
            toast.error("Display name is required");
            return;
        }

        setIsLoading(true);
        try {
            // Update Firebase Auth profile
            await updateUserProfile(displayName);

            // Update Firestore user document
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                displayName,
                bio,
                company,
                location,
                website,
                updatedAt: Timestamp.now(),
            });

            setIsSaved(true);
            toast.success("Profile updated successfully!");

            setTimeout(() => setIsSaved(false), 2000);
        } catch (error: any) {
            console.error("Error updating profile:", error);
            toast.error("Failed to update profile");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // Validate file
        if (!file.type.startsWith("image/")) {
            toast.error("Please upload an image file");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image must be less than 2MB");
            return;
        }

        setIsUploadingAvatar(true);

        try {
            const storage = getStorage();
            const storageRef = ref(storage, `avatars/${user.uid}/${Date.now()}_${file.name}`);

            // Upload file
            await uploadBytes(storageRef, file);

            // Get download URL
            const downloadURL = await getDownloadURL(storageRef);

            // Update user profile
            if (user) {
                await updateProfile(user, {
                    photoURL: downloadURL,
                });
            }

            // Update Firestore
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                photoURL: downloadURL,
                updatedAt: Timestamp.now(),
            });

            setAvatarUrl(downloadURL);
            toast.success("Avatar updated successfully!");
        } catch (error: any) {
            console.error("Error uploading avatar:", error);
            toast.error("Failed to upload avatar");
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const hasChanges =
        displayName !== (user?.displayName || "") ||
        bio !== "" ||
        company !== "" ||
        location !== "" ||
        website !== "";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
                <p className="text-muted-foreground">
                    Manage your personal information and public profile.
                </p>
            </div>

            {/* Profile Picture Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Profile Picture</CardTitle>
                    <CardDescription>
                        Upload a profile picture. JPG, PNG or GIF. Max 2MB.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <Avatar className="h-24 w-24 ring-2 ring-offset-2 ring-primary/20">
                                <AvatarImage src={avatarUrl || undefined} alt={displayName} />
                                <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                                    {displayName?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                            {isUploadingAvatar && (
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                                </div>
                            )}
                        </div>
                        <div className="space-y-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleAvatarUpload}
                                disabled={isUploadingAvatar}
                            />
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploadingAvatar}
                                    className="gap-2"
                                >
                                    {isUploadingAvatar ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Upload className="w-4 h-4" />
                                    )}
                                    Upload New
                                </Button>
                                {avatarUrl && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={async () => {
                                            if (!user) return;
                                            try {
                                                if (user) {
                                                    await updateProfile(user, { photoURL: "" });
                                                }
                                                await updateDoc(doc(db, "users", user.uid), {
                                                    photoURL: "",
                                                });
                                                setAvatarUrl("");
                                                toast.success("Avatar removed");
                                            } catch (error) {
                                                toast.error("Failed to remove avatar");
                                            }
                                        }}
                                        disabled={isUploadingAvatar}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Recommended: Square image, at least 400x400px
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Basic Information Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                        Update your personal details and contact information.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="displayName" className="flex items-center gap-2">
                                <UserIcon className="w-4 h-4 text-muted-foreground" />
                                Display Name *
                            </Label>
                            <Input
                                id="displayName"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                placeholder="Your name"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-muted-foreground" />
                                Email
                            </Label>
                            <Input
                                id="email"
                                value={user?.email || ""}
                                disabled
                                className="bg-muted/30"
                            />
                            <p className="text-xs text-muted-foreground">
                                Email cannot be changed from here
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            rows={4}
                            maxLength={500}
                        />
                        <p className="text-xs text-muted-foreground text-right">
                            {bio.length}/500 characters
                        </p>
                    </div>

                    <Separator />

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="company" className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-muted-foreground" />
                                Company
                            </Label>
                            <Input
                                id="company"
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                placeholder="Your company name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location" className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-muted-foreground" />
                                Location
                            </Label>
                            <Input
                                id="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="City, Country"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="website" className="flex items-center gap-2">
                            <LinkIcon className="w-4 h-4 text-muted-foreground" />
                            Website
                        </Label>
                        <Input
                            id="website"
                            type="url"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            placeholder="https://yourwebsite.com"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Account Info Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-sm text-muted-foreground">Current Plan</Label>
                            <div className="flex items-center gap-2">
                                <Badge className={cn("text-sm", getTierColorClass(tier))}>
                                    {TIER_INFO[tier].name}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                    {TIER_INFO[tier].price}
                                </span>
                            </div>
                        </div>

                        {joinedDate && (
                            <div className="space-y-2">
                                <Label className="text-sm text-muted-foreground flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Member Since
                                </Label>
                                <p className="text-sm font-medium">
                                    {joinedDate.toLocaleDateString("en-US", {
                                        month: "long",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-3">
                <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    disabled={isLoading || !hasChanges}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSaveProfile}
                    disabled={isLoading || !displayName.trim() || !hasChanges}
                    className={cn(
                        "min-w-[120px]",
                        isSaved && "bg-green-500 hover:bg-green-600"
                    )}
                >
                    {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isSaved ? (
                        <>
                            <Check className="mr-2 h-4 w-4" />
                            Saved
                        </>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
            </div>
        </div>
    );
}
