"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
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
import {
  collection,
  doc,
  updateDoc,
  getDocs,
  query,
  where,
  limit,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  useSubscription,
  TIER_INFO,
  getTierColorClass,
} from "@/lib/subscription";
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
  const [clientDocId, setClientDocId] = useState<string | null>(null);
  const [initialProfile, setInitialProfile] = useState({
    displayName: "",
    bio: "",
    company: "",
    location: "",
    website: "",
  });

  const loadUserProfile = useCallback(async () => {
    if (!user) return;

    try {
      const clientQuery = query(
        collection(db, "clients"),
        where("userId", "==", user.uid),
        limit(1)
      );
      const clientSnap = await getDocs(clientQuery);

      if (!clientSnap.empty) {
        const clientDoc = clientSnap.docs[0];
        const data = clientDoc.data();
        setClientDocId(clientDoc.id);
        setBio(data.bio || "");
        setCompany(data.company || "");
        setLocation(data.location || "");
        setWebsite(data.website || "");
        if (data.photoURL && !user?.photoURL) {
          setAvatarUrl(data.photoURL);
        }
        if (data.createdAt?.toDate) {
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
      setInitialProfile((prev) => ({
        ...prev,
        displayName: user.displayName || "",
      }));
      loadUserProfile();
    }
  }, [user, loadUserProfile]);

  useEffect(() => {
    if (!user) return;
    setInitialProfile({
      displayName: user.displayName || "",
      bio,
      company,
      location,
      website,
    });
  }, [user, clientDocId]);

  const handleSaveProfile = async () => {
    if (!user || !displayName.trim()) {
      toast.error("Display name is required");
      return;
    }

    setIsLoading(true);
    try {
      // Update Firebase Auth profile
      await updateUserProfile(displayName);

      // Update Firestore client document
      if (clientDocId) {
        const clientRef = doc(db, "clients", clientDocId);
        await updateDoc(clientRef, {
          name: displayName,
          displayName,
          bio,
          company,
          location,
          website,
          updatedAt: Timestamp.now(),
        });
      } else {
        const clientRef = doc(db, "clients");
        await setDoc(clientRef, {
          userId: user.uid,
          name: displayName,
          displayName,
          email: user.email || "",
          subscriptionPlan: tier || "free",
          status: "active",
          bio,
          company,
          location,
          website,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          projects: [],
          apiKeys: [],
        });
        setClientDocId(clientRef.id);
      }

      setIsSaved(true);
      setInitialProfile({
        displayName,
        bio,
        company,
        location,
        website,
      });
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
      const storageRef = ref(
        storage,
        `avatars/${user.uid}/${Date.now()}_${file.name}`,
      );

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

      // Update Firestore client profile
      if (clientDocId) {
        const clientRef = doc(db, "clients", clientDocId);
        await updateDoc(clientRef, {
          photoURL: downloadURL,
          updatedAt: Timestamp.now(),
        });
      }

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
    displayName !== initialProfile.displayName ||
    bio !== initialProfile.bio ||
    company !== initialProfile.company ||
    location !== initialProfile.location ||
    website !== initialProfile.website;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Profile</h2>
          <p className="text-sm text-muted-foreground">
            Manage your personal information and public profile.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Badge className={cn("text-xs", getTierColorClass(tier))}>
            {TIER_INFO[tier].name}
          </Badge>
          <span className="text-muted-foreground">{TIER_INFO[tier].price}</span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[280px_1fr]">
        <Card className="h-fit xl:sticky xl:top-24">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Profile Picture</CardTitle>
            <CardDescription className="text-xs">
              JPG, PNG or GIF (max 2MB).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative mx-auto w-fit">
              <Avatar className="h-24 w-24 ring-2 ring-primary/20 ring-offset-2">
                <AvatarImage src={avatarUrl || undefined} alt={displayName} />
                <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                  {displayName?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              {isUploadingAvatar && (
                <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              title="Upload profile picture"
              aria-label="Upload profile picture"
              className="hidden"
              onChange={handleAvatarUpload}
              disabled={isUploadingAvatar}
            />

            <div className="grid gap-2">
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
                      await updateProfile(user, { photoURL: "" });
                      if (clientDocId) {
                        await updateDoc(doc(db, "clients", clientDocId), {
                          photoURL: "",
                        });
                      }
                      setAvatarUrl("");
                      toast.success("Avatar removed");
                    } catch (error) {
                      toast.error("Failed to remove avatar");
                    }
                  }}
                  disabled={isUploadingAvatar}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  <X className="w-4 h-4" /> Remove
                </Button>
              )}
            </div>

            {joinedDate && (
              <div className="rounded-md border bg-muted/20 px-3 py-2 text-xs text-muted-foreground space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Member since</span>
                </div>
                <p className="text-foreground font-medium">
                  {joinedDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Basic Information</CardTitle>
            <CardDescription className="text-xs">
              Keep your profile details up to date.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="displayName" className="flex items-center gap-2 text-xs">
                  <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />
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

              <div className="space-y-1.5">
                <Label htmlFor="email" className="flex items-center gap-2 text-xs">
                  <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                  Email
                </Label>
                <Input
                  id="email"
                  value={user?.email || ""}
                  disabled
                  className="bg-muted/30"
                />
                <p className="text-[11px] text-muted-foreground">Email cannot be changed here.</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio" className="text-xs">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={4}
                maxLength={500}
              />
              <p className="text-[11px] text-muted-foreground text-right">{bio.length}/500</p>
            </div>

            <Separator />

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="company" className="flex items-center gap-2 text-xs">
                  <Briefcase className="w-3.5 h-3.5 text-muted-foreground" />
                  Company
                </Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Your company"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location" className="flex items-center gap-2 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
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

            <div className="space-y-1.5">
              <Label htmlFor="website" className="flex items-center gap-2 text-xs">
                <LinkIcon className="w-3.5 h-3.5 text-muted-foreground" />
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
      </div>

      <div className="sticky bottom-4 z-20">
        <div className="ml-auto w-fit rounded-xl border bg-background/90 backdrop-blur px-3 py-2 shadow-lg">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              disabled={isLoading || !hasChanges}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSaveProfile}
              disabled={isLoading || !displayName.trim() || !hasChanges}
              className={cn(
                "min-w-[120px]",
                isSaved && "bg-green-500 hover:bg-green-600",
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
      </div>
    </div>
  );
}
