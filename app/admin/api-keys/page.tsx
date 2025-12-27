"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Key,
    RefreshCw,
    Loader2,
    Plus,
    Copy,
    Trash2,
    Ban,
    Check,
    Eye,
    EyeOff,
    AlertTriangle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { createAuditLog } from "@/lib/audit-log";
import { cn } from "@/lib/utils";
import { db } from "@/lib/firebase";
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    orderBy,
    query,
    serverTimestamp,
} from "firebase/firestore";

interface ApiKeyData {
    id: string;
    name: string;
    prefix: string;
    permissions: string[];
    createdByEmail: string;
    createdAt: any;
    lastUsedAt?: any;
    isActive: boolean;
    usageCount: number;
}

const PERMISSIONS = [
    { id: "models.read", label: "Read 3D Models" },
    { id: "models.write", label: "Upload/Delete Models" },
    { id: "users.read", label: "Read User Data" },
    { id: "analytics.read", label: "Read Analytics" },
    { id: "webhooks.trigger", label: "Trigger Webhooks" },
];

export default function ApiKeysPage() {
    const { user } = useAuth();
    const [keys, setKeys] = useState<ApiKeyData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState("");
    const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createdKey, setCreatedKey] = useState<string | null>(null);
    const [showKey, setShowKey] = useState(false);
    const [deleteKeyId, setDeleteKeyId] = useState<string | null>(null);

    const fetchKeys = async () => {
        setIsLoading(true);
        try {
            const snapshot = await getDocs(
                query(collection(db, "api_keys"), orderBy("createdAt", "desc"))
            );
            const data: ApiKeyData[] = [];
            snapshot.forEach((doc) => {
                const d = doc.data();
                data.push({
                    id: doc.id,
                    name: d.name,
                    prefix: d.prefix,
                    permissions: d.permissions || [],
                    createdByEmail: d.createdByEmail,
                    createdAt: d.createdAt,
                    lastUsedAt: d.lastUsedAt,
                    isActive: d.isActive !== false,
                    usageCount: d.usageCount || 0,
                });
            });
            setKeys(data);
        } catch (error) {
            console.error("Failed to fetch API keys:", error);
            toast.error("Failed to load API keys");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchKeys();
    }, []);

    const generateKey = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let key = "cx_";
        for (let i = 0; i < 32; i++) {
            key += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return key;
    };

    const handleCreateKey = async () => {
        if (!newKeyName || !user) return;

        setIsSubmitting(true);
        try {
            const key = generateKey();
            const prefix = key.slice(0, 11);

            await addDoc(collection(db, "api_keys"), {
                name: newKeyName,
                key: key, // In production, you'd hash this
                prefix,
                permissions: newKeyPermissions,
                createdBy: user.uid,
                createdByEmail: user.email,
                createdAt: serverTimestamp(),
                isActive: true,
                usageCount: 0,
            });

            await createAuditLog({
                action: "api_key.created",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetType: "api_key",
                details: { name: newKeyName, permissions: newKeyPermissions },
            });

            setCreatedKey(key);
            setNewKeyName("");
            setNewKeyPermissions([]);
            await fetchKeys();
            toast.success("API key created successfully");
        } catch (error) {
            console.error("Failed to create API key:", error);
            toast.error("Failed to create API key");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRevokeKey = async (keyId: string) => {
        if (!user) return;

        try {
            await updateDoc(doc(db, "api_keys", keyId), {
                isActive: false,
                revokedAt: serverTimestamp(),
            });

            await createAuditLog({
                action: "api_key.revoked",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetId: keyId,
                targetType: "api_key",
            });

            setKeys(keys.map((k) => (k.id === keyId ? { ...k, isActive: false } : k)));
            toast.success("API key revoked");
        } catch (error) {
            console.error("Failed to revoke API key:", error);
            toast.error("Failed to revoke API key");
        }
    };

    const handleDeleteKey = async () => {
        if (!deleteKeyId || !user) return;

        try {
            await deleteDoc(doc(db, "api_keys", deleteKeyId));

            await createAuditLog({
                action: "api_key.revoked",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetId: deleteKeyId,
                targetType: "api_key",
                details: { action: "deleted" },
            });

            setKeys(keys.filter((k) => k.id !== deleteKeyId));
            setDeleteKeyId(null);
            toast.success("API key deleted");
        } catch (error) {
            console.error("Failed to delete API key:", error);
            toast.error("Failed to delete API key");
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Key className="h-8 w-8" />
                        API Keys
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Manage API keys for external integrations
                    </p>
                </div>
                <div className="flex gap-2">
                    <Dialog open={isCreateOpen} onOpenChange={(open) => {
                        setIsCreateOpen(open);
                        if (!open) {
                            setCreatedKey(null);
                            setShowKey(false);
                        }
                    }}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Create API Key
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            {createdKey ? (
                                <>
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-2">
                                            <Check className="h-5 w-5 text-green-500" />
                                            API Key Created
                                        </DialogTitle>
                                        <DialogDescription>
                                            Copy your API key now. You will not be able to see it again!
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg font-mono text-sm">
                                            <span className="flex-1 truncate">
                                                {showKey ? createdKey : "•".repeat(40)}
                                            </span>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => setShowKey(!showKey)}
                                            >
                                                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => copyToClipboard(createdKey)}
                                            >
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <p className="text-xs text-amber-500 mt-2 flex items-center gap-1">
                                            <AlertTriangle className="h-3 w-3" />
                                            Store this key securely. It will not be shown again.
                                        </p>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={() => {
                                            setIsCreateOpen(false);
                                            setCreatedKey(null);
                                            setShowKey(false);
                                        }}>
                                            Done
                                        </Button>
                                    </DialogFooter>
                                </>
                            ) : (
                                <>
                                    <DialogHeader>
                                        <DialogTitle>Create API Key</DialogTitle>
                                        <DialogDescription>
                                            Create a new API key for external integrations.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Key Name</label>
                                            <Input
                                                placeholder="My Integration"
                                                value={newKeyName}
                                                onChange={(e) => setNewKeyName(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Permissions</label>
                                            <div className="space-y-2">
                                                {PERMISSIONS.map((perm) => (
                                                    <label
                                                        key={perm.id}
                                                        className="flex items-center gap-2 text-sm"
                                                    >
                                                        <Checkbox
                                                            checked={newKeyPermissions.includes(perm.id)}
                                                            onCheckedChange={(checked) => {
                                                                if (checked) {
                                                                    setNewKeyPermissions([...newKeyPermissions, perm.id]);
                                                                } else {
                                                                    setNewKeyPermissions(
                                                                        newKeyPermissions.filter((p) => p !== perm.id)
                                                                    );
                                                                }
                                                            }}
                                                        />
                                                        {perm.label}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={handleCreateKey}
                                            disabled={isSubmitting || !newKeyName}
                                        >
                                            {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                            Create Key
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </DialogContent>
                    </Dialog>
                    <Button onClick={fetchKeys} variant="outline" size="icon">
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Keys
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{keys.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">
                            {keys.filter((k) => k.isActive).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Revoked
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">
                            {keys.filter((k) => !k.isActive).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Usage
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {keys.reduce((sum, k) => sum + k.usageCount, 0)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Table */}
            <Card>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Key</TableHead>
                                <TableHead>Permissions</TableHead>
                                <TableHead>Usage</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : keys.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        No API keys created yet
                                    </TableCell>
                                </TableRow>
                            ) : (
                                keys.map((key) => (
                                    <TableRow key={key.id}>
                                        <TableCell className="font-medium">{key.name}</TableCell>
                                        <TableCell>
                                            <code className="text-xs bg-muted px-2 py-1 rounded">
                                                {key.prefix}...
                                            </code>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {key.permissions.slice(0, 2).map((p) => (
                                                    <Badge key={p} variant="secondary" className="text-[10px]">
                                                        {p.split(".")[0]}
                                                    </Badge>
                                                ))}
                                                {key.permissions.length > 2 && (
                                                    <Badge variant="outline" className="text-[10px]">
                                                        +{key.permissions.length - 2}
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{key.usageCount} calls</TableCell>
                                        <TableCell>
                                            <Badge
                                                className={cn(
                                                    "text-xs",
                                                    key.isActive
                                                        ? "bg-green-500/10 text-green-500"
                                                        : "bg-red-500/10 text-red-500"
                                                )}
                                            >
                                                {key.isActive ? "Active" : "Revoked"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {key.createdAt?.toDate
                                                ? formatDistanceToNow(key.createdAt.toDate(), {
                                                    addSuffix: true,
                                                })
                                                : "Unknown"}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                {key.isActive && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleRevokeKey(key.id)}
                                                    >
                                                        <Ban className="h-4 w-4 text-orange-500" />
                                                    </Button>
                                                )}
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setDeleteKeyId(key.id)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteKeyId} onOpenChange={() => setDeleteKeyId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete API Key</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. Any integrations using this key will
                            stop working immediately.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteKey}
                            className="bg-red-500 hover:bg-red-600"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
