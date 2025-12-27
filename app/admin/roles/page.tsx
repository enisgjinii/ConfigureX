"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
    Search,
    RefreshCw,
    UserCog,
    Shield,
    Loader2,
    Plus,
    Trash2,
    Check,
    X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
    getAdminUsers,
    assignRole,
    updateRole,
    removeRole,
    ROLE_DEFINITIONS,
    AdminUserRole,
    Role,
} from "@/lib/roles";
import { createAuditLog } from "@/lib/audit-log";
import { cn } from "@/lib/utils";

export default function RolesPage() {
    const { user } = useAuth();
    const [admins, setAdmins] = useState<AdminUserRole[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [newAdminEmail, setNewAdminEmail] = useState("");
    const [newAdminRole, setNewAdminRole] = useState<Role>("viewer");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchAdmins = async () => {
        setIsLoading(true);
        try {
            const data = await getAdminUsers();
            setAdmins(data);
        } catch (error) {
            console.error("Failed to fetch admin users:", error);
            toast.error("Failed to load admin users");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const filteredAdmins = admins.filter(
        (admin) =>
            admin.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            admin.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddAdmin = async () => {
        if (!newAdminEmail || !user) return;

        setIsSubmitting(true);
        try {
            // Generate a simple ID from email for demo purposes
            const userId = newAdminEmail.replace(/[^a-zA-Z0-9]/g, "_");

            await assignRole(userId, newAdminEmail, newAdminRole, user.uid);

            await createAuditLog({
                action: "user.updated",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetId: userId,
                targetType: "user",
                details: { role: newAdminRole, email: newAdminEmail },
            });

            toast.success(`Added ${newAdminEmail} as ${ROLE_DEFINITIONS[newAdminRole].name}`);
            setNewAdminEmail("");
            setNewAdminRole("viewer");
            setIsAddDialogOpen(false);
            await fetchAdmins();
        } catch (error) {
            console.error("Failed to add admin:", error);
            toast.error("Failed to add admin user");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateRole = async (adminId: string, newRole: Role) => {
        if (!user) return;

        try {
            await updateRole(adminId, newRole);

            await createAuditLog({
                action: "user.updated",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetId: adminId,
                targetType: "user",
                details: { newRole },
            });

            setAdmins(
                admins.map((a) => (a.id === adminId ? { ...a, role: newRole } : a))
            );
            toast.success(`Role updated to ${ROLE_DEFINITIONS[newRole].name}`);
        } catch (error) {
            console.error("Failed to update role:", error);
            toast.error("Failed to update role");
        }
    };

    const handleRemoveAdmin = async (adminId: string, email: string) => {
        if (!user) return;
        if (!confirm(`Remove admin access for ${email}?`)) return;

        try {
            await removeRole(adminId);

            await createAuditLog({
                action: "user.deleted",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                targetId: adminId,
                targetType: "user",
                details: { removedEmail: email },
            });

            setAdmins(admins.filter((a) => a.id !== adminId));
            toast.success(`Removed admin access for ${email}`);
        } catch (error) {
            console.error("Failed to remove admin:", error);
            toast.error("Failed to remove admin");
        }
    };

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <UserCog className="h-8 w-8" />
                        Role Management
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Manage admin users and their permissions
                    </p>
                </div>
                <div className="flex gap-2">
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Admin
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add Admin User</DialogTitle>
                                <DialogDescription>
                                    Assign admin access to a user by their email address.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Email Address</label>
                                    <Input
                                        placeholder="admin@example.com"
                                        value={newAdminEmail}
                                        onChange={(e) => setNewAdminEmail(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Role</label>
                                    <Select value={newAdminRole} onValueChange={(v) => setNewAdminRole(v as Role)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(ROLE_DEFINITIONS).map(([key, def]) => (
                                                <SelectItem key={key} value={key}>
                                                    <div className="flex items-center gap-2">
                                                        <Badge className={cn("text-xs", def.color)}>
                                                            {def.name}
                                                        </Badge>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleAddAdmin} disabled={isSubmitting || !newAdminEmail}>
                                    {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                    Add Admin
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Button onClick={fetchAdmins} variant="outline" size="icon">
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Role Legend */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(ROLE_DEFINITIONS).map(([key, def]) => (
                    <Card key={key}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Badge className={cn("text-xs", def.color)}>{def.name}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground">{def.description}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {def.permissions.length} permissions
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Search */}
            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search admins..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <Card>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Assigned By</TableHead>
                                <TableHead>Assigned</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredAdmins.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        No admin users found. Add your first admin above.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAdmins.map((admin) => (
                                    <TableRow key={admin.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Shield className="h-4 w-4 text-primary" />
                                                <span className="font-medium">{admin.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                value={admin.role}
                                                onValueChange={(v) => handleUpdateRole(admin.id, v as Role)}
                                            >
                                                <SelectTrigger className="w-[140px]">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(ROLE_DEFINITIONS).map(([key, def]) => (
                                                        <SelectItem key={key} value={key}>
                                                            <Badge className={cn("text-xs", def.color)}>
                                                                {def.name}
                                                            </Badge>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {admin.assignedBy.slice(0, 12)}...
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {formatDistanceToNow(admin.assignedAt, { addSuffix: true })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleRemoveAdmin(admin.id, admin.email)}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-500" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            <div className="text-xs text-muted-foreground">
                {filteredAdmins.length} admin user(s)
            </div>
        </div>
    );
}
