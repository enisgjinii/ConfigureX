"use client";

import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import {
    MoreHorizontal,
    Search,
    Filter,
    ArrowUpDown,
    Check,
    CreditCard,
    Shield,
    Download,
    Mail,
    Ban,
    CheckCircle,
    UserPlus,
    Upload,
    SlidersHorizontal,
    Calendar,
    X
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { TIER_INFO, SubscriptionTier } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmailModal } from "@/components/admin/EmailModal";

interface AdminUser {
    id: string;
    email: string;
    subscriptionTier: SubscriptionTier;
    credits: number;
    subscriptionStatus: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    lastActive?: any;
    createdAt?: any;
}

const MODEL_LIMITS: Record<SubscriptionTier, string> = {
    free: "3 Models",
    pro: "Unlimited",
    business: "Unlimited",
    enterprise: "Unlimited"
};

type SortField = 'email' | 'tier' | 'credits' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export default function UsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [tierFilter, setTierFilter] = useState<SubscriptionTier | "all">("all");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [sortField, setSortField] = useState<SortField>('createdAt');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [creditsRange, setCreditsRange] = useState<[number, number]>([0, 1000]);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

    // Fetch users
    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "users"));
            const usersData: AdminUser[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                usersData.push({
                    id: doc.id,
                    email: data.email || doc.id,
                    subscriptionTier: (data.subscriptionTier as SubscriptionTier) || "free",
                    credits: typeof data.credits === "number" ? data.credits : 10,
                    subscriptionStatus: data.subscriptionStatus || "active",
                    stripeCustomerId: data.stripeCustomerId,
                    stripeSubscriptionId: data.stripeSubscriptionId,
                    lastActive: data.lastActive,
                    createdAt: data.createdAt
                });
            });

            setUsers(usersData);
            setFilteredUsers(usersData);
        } catch (error) {
            console.error("Error fetching users:", error);
            toast.error("Failed to load users");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const fetch = async () => {
            await fetchUsers();
        };
        fetch();
    }, []);

    // Filter logic
    useEffect(() => {
        let result = users;

        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(u =>
                u.email.toLowerCase().includes(lowerQuery) ||
                u.id.toLowerCase().includes(lowerQuery)
            );
        }

        if (tierFilter !== "all") {
            result = result.filter(u => u.subscriptionTier === tierFilter);
        }

        if (statusFilter !== "all") {
            result = result.filter(u => u.subscriptionStatus === statusFilter);
        }

        // Sort
        result = [...result].sort((a, b) => {
            let aVal: any;
            let bVal: any;

            if (sortField === 'createdAt') {
                aVal = a.createdAt?.toDate?.()?.getTime() || 0;
                bVal = b.createdAt?.toDate?.()?.getTime() || 0;
            } else if (sortField === 'tier') {
                aVal = a.subscriptionTier;
                bVal = b.subscriptionTier;
            } else {
                aVal = a[sortField];
                bVal = b[sortField];
            }

            if (sortOrder === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });

        setFilteredUsers(result);
    }, [users, searchQuery, tierFilter, statusFilter, sortField, sortOrder]);

    // Handle tier update
    const handleUpdateTier = async (userId: string, newTier: SubscriptionTier) => {
        if (!confirm(`Are you sure you want to change this user's tier to ${newTier.toUpperCase()}?`)) return;

        try {
            await updateDoc(doc(db, "users", userId), {
                subscriptionTier: newTier,
                subscriptionStatus: 'active',
                lastAdminUpdate: new Date()
            });

            setUsers(users.map(u =>
                u.id === userId ? { ...u, subscriptionTier: newTier } : u
            ));

            toast.success(`Updated user tier to ${newTier}`);
        } catch (error) {
            console.error("Update error:", error);
            toast.error("Failed to update user tier");
        }
    };

    // Export to CSV
    const handleExport = () => {
        const csvHeaders = "Email,Tier,Status,Credits,Created At,Stripe Customer ID\n";
        const csvData = filteredUsers.map(u =>
            `${u.email},${u.subscriptionTier},${u.subscriptionStatus},${u.credits},${u.createdAt?.toDate?.().toLocaleDateString() || 'N/A'},${u.stripeCustomerId || 'N/A'}`
        ).join('\n');

        const blob = new Blob([csvHeaders + csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Users exported successfully');
    };

    // Bulk actions
    const handleSelectAll = () => {
        if (selectedUsers.size === filteredUsers.length) {
            setSelectedUsers(new Set());
        } else {
            setSelectedUsers(new Set(filteredUsers.map(u => u.id)));
        }
    };

    const handleBulkTierUpdate = async (newTier: SubscriptionTier) => {
        if (selectedUsers.size === 0) {
            toast.error("No users selected");
            return;
        }

        if (!confirm(`Update ${selectedUsers.size} users to ${newTier.toUpperCase()}?`)) return;

        try {
            const promises = Array.from(selectedUsers).map(userId =>
                updateDoc(doc(db, "users", userId), {
                    subscriptionTier: newTier,
                    lastAdminUpdate: new Date()
                })
            );

            await Promise.all(promises);
            await fetchUsers();
            setSelectedUsers(new Set());
            toast.success(`Updated ${selectedUsers.size} users`);
        } catch (error) {
            console.error("Bulk update error:", error);
            toast.error("Failed to update users");
        }
    };

    return (
        <div className="p-6 lg:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Users</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage user accounts and subscriptions
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExport} variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button onClick={fetchUsers} variant="outline" size="sm">
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedUsers.size > 0 && (
                <Card className="p-4 bg-primary/5 border-primary/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Badge variant="secondary">{selectedUsers.size} selected</Badge>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedUsers(new Set())}
                            >
                                Clear
                            </Button>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setIsEmailModalOpen(true)}
                            >
                                <Mail className="h-4 w-4 mr-2" />
                                Send Email
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="default">
                                        Bulk Update Tier
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => handleBulkTierUpdate('free')}>
                                        Set to Free
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleBulkTierUpdate('pro')}>
                                        Set to Pro
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleBulkTierUpdate('business')}>
                                        Set to Business
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleBulkTierUpdate('enterprise')}>
                                        Set to Enterprise
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </Card>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search users by email or ID..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <select
                        className="h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                        value={tierFilter}
                        onChange={(e) => setTierFilter(e.target.value as any)}
                    >
                        <option value="all">All Tiers</option>
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                        <option value="business">Business</option>
                        <option value="enterprise">Enterprise</option>
                    </select>
                    <select
                        className="h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="canceled">Canceled</option>
                        <option value="past_due">Past Due</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">
                                <Checkbox
                                    checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                                    onCheckedChange={handleSelectAll}
                                />
                            </TableHead>
                            <TableHead>User Identification</TableHead>
                            <TableHead>Stripe Plan</TableHead>
                            <TableHead>Model Access</TableHead>
                            <TableHead>Credits</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                    Loading users...
                                </TableCell>
                            </TableRow>
                        ) : filteredUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                    No users found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedUsers.has(user.id)}
                                            onCheckedChange={(checked) => {
                                                const newSelected = new Set(selectedUsers);
                                                if (checked) {
                                                    newSelected.add(user.id);
                                                } else {
                                                    newSelected.delete(user.id);
                                                }
                                                setSelectedUsers(newSelected);
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{user.email}</span>
                                            <span className="text-[10px] text-muted-foreground font-mono" title={user.id}>
                                                ID: {user.id.slice(0, 8)}...
                                            </span>
                                            {user.stripeCustomerId && (
                                                <span className="text-[10px] text-blue-500 font-mono mt-0.5" title={user.stripeCustomerId}>
                                                    Stripe: {user.stripeCustomerId.slice(0, 8)}...
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className={cn(
                                                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold w-fit",
                                                user.subscriptionTier === "free" && "bg-secondary text-secondary-foreground",
                                                user.subscriptionTier === "pro" && "bg-blue-500/10 text-blue-500",
                                                user.subscriptionTier === "business" && "bg-purple-500/10 text-purple-500",
                                                user.subscriptionTier === "enterprise" && "bg-amber-500/10 text-amber-500",
                                            )}>
                                                {TIER_INFO[user.subscriptionTier].name}
                                            </div>
                                            {user.stripeSubscriptionId && (
                                                <span className="text-[10px] text-muted-foreground font-mono">
                                                    Sub: {user.stripeSubscriptionId.slice(0, 8)}...
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <Shield className={cn("w-3.5 h-3.5", user.subscriptionTier === 'free' ? "text-muted-foreground" : "text-green-500")} />
                                            {MODEL_LIMITS[user.subscriptionTier]}
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.credits}</TableCell>
                                    <TableCell>
                                        <span className={cn(
                                            "text-xs capitalize px-2 py-0.5 rounded-full",
                                            user.subscriptionStatus === 'active' ? "bg-green-500/10 text-green-500" : "bg-gray-100 text-gray-500"
                                        )}>
                                            {user.subscriptionStatus}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user.id)}>
                                                    Copy User ID
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user.email)}>
                                                    Copy Email
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuLabel>Change Tier</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleUpdateTier(user.id, "free")}>
                                                    Set to Free
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleUpdateTier(user.id, "pro")}>
                                                    Set to Pro
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleUpdateTier(user.id, "business")}>
                                                    Set to Business
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleUpdateTier(user.id, "enterprise")}>
                                                    Set to Enterprise
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div>
                    Showing {filteredUsers.length} of {users.length} users
                    {selectedUsers.size > 0 && <span className="ml-2">({selectedUsers.size} selected)</span>}
                </div>
                <div className="flex items-center gap-4">
                    <span>Free: {users.filter(u => u.subscriptionTier === 'free').length}</span>
                    <span>Pro: {users.filter(u => u.subscriptionTier === 'pro').length}</span>
                    <span>Business: {users.filter(u => u.subscriptionTier === 'business').length}</span>
                </div>
            </div>

            {/* Email Modal */}
            <EmailModal
                open={isEmailModalOpen}
                onOpenChange={setIsEmailModalOpen}
                recipients={Array.from(selectedUsers).map(id => {
                    const user = users.find(u => u.id === id);
                    return { id, email: user?.email || id };
                })}
            />
        </div>
    );
}
