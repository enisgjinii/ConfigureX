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
import {
    MoreHorizontal,
    Search,
    Filter,
    ArrowUpDown,
    Check,
    CreditCard,
    Shield
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { TIER_INFO, SubscriptionTier } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface AdminUser {
    id: string;
    email: string;
    subscriptionTier: SubscriptionTier;
    credits: number;
    subscriptionStatus: string;
    stripeCustomerId?: string;
    lastActive?: any;
    createdAt?: any;
}

export default function UsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [tierFilter, setTierFilter] = useState<SubscriptionTier | "all">("all");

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

        setFilteredUsers(result);
    }, [users, searchQuery, tierFilter]);

    // Handle tier update
    const handleUpdateTier = async (userId: string, newTier: SubscriptionTier) => {
        if (!confirm(`Are you sure you want to change this user's tier to ${newTier.toUpperCase()}?`)) return;

        try {
            await updateDoc(doc(db, "users", userId), {
                subscriptionTier: newTier,
                subscriptionStatus: 'active', // override status too
                lastAdminUpdate: new Date()
            });

            // Optimistic update
            setUsers(users.map(u =>
                u.id === userId ? { ...u, subscriptionTier: newTier } : u
            ));

            toast.success(`Updated user tier to ${newTier}`);
        } catch (error) {
            console.error("Update error:", error);
            toast.error("Failed to update user tier");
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
                <Button onClick={fetchUsers} variant="outline" size="sm">
                    Refresh List
                </Button>
            </div>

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
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Email / ID</TableHead>
                            <TableHead>Current Tier</TableHead>
                            <TableHead>Credits</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    Loading users...
                                </TableCell>
                            </TableRow>
                        ) : filteredUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No users found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{user.email}</span>
                                            <span className="text-[10px] text-muted-foreground font-mono">{user.id}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className={cn(
                                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold w-fit",
                                            user.subscriptionTier === "free" && "bg-secondary text-secondary-foreground",
                                            user.subscriptionTier === "pro" && "bg-blue-500/10 text-blue-500",
                                            user.subscriptionTier === "business" && "bg-purple-500/10 text-purple-500",
                                            user.subscriptionTier === "enterprise" && "bg-amber-500/10 text-amber-500",
                                        )}>
                                            {TIER_INFO[user.subscriptionTier].name}
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.credits}</TableCell>
                                    <TableCell>
                                        <span className={cn(
                                            "text-xs capitalize",
                                            user.subscriptionStatus === 'active' ? "text-green-500" : "text-muted-foreground"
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

            <div className="text-xs text-muted-foreground text-center">
                Showing {filteredUsers.length} of {users.length} users
            </div>
        </div>
    );
}
