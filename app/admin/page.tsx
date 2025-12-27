"use client";

import { useState, useEffect } from "react";
import {
    Users,
    CreditCard,
    Box,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    DollarSign,
    Globe,
    Mail,
    Eye,
    BarChart3,
    Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { TIER_INFO, SubscriptionTier } from "@/lib/subscription";
import { cn } from "@/lib/utils";

interface DashboardStats {
    totalUsers: number;
    proUsers: number;
    businessUsers: number;
    enterpriseUsers: number;
    totalModels: number;
    totalContacts: number;
    activeUsers: number;
    recentUsers: Array<{
        email: string;
        tier: SubscriptionTier;
        createdAt?: Date;
    }>;
    recentActivity: Array<{
        type: string;
        message: string;
        time: Date;
    }>;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        proUsers: 0,
        businessUsers: 0,
        enterpriseUsers: 0,
        totalModels: 0,
        totalContacts: 0,
        activeUsers: 0,
        recentUsers: [],
        recentActivity: []
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                // Fetch users
                const usersRef = collection(db, "users");
                const usersSnapshot = await getDocs(usersRef);

                let proCount = 0;
                let businessCount = 0;
                let enterpriseCount = 0;
                let activeCount = 0;
                const users: DashboardStats["recentUsers"] = [];

                usersSnapshot.forEach((doc) => {
                    const data = doc.data();
                    const tier = data.subscriptionTier as SubscriptionTier;

                    if (tier === "pro") proCount++;
                    else if (tier === "business") businessCount++;
                    else if (tier === "enterprise") enterpriseCount++;

                    // Count active users (logged in last 7 days)
                    if (data.lastActive?.toDate) {
                        const lastActive = data.lastActive.toDate();
                        const daysSinceActive = (Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
                        if (daysSinceActive <= 7) activeCount++;
                    }

                    users.push({
                        email: data.email || doc.id,
                        tier: tier || "free",
                        createdAt: data.createdAt?.toDate?.()
                    });
                });

                // Sort by most recent first
                users.sort((a, b) => {
                    if (!a.createdAt) return 1;
                    if (!b.createdAt) return -1;
                    return b.createdAt.getTime() - a.createdAt.getTime();
                });

                // Fetch contacts
                const contactsSnapshot = await getDocs(collection(db, "contacts"));

                // Fetch models (if you have a models collection)
                let modelsCount = 0;
                try {
                    const modelsSnapshot = await getDocs(collection(db, "models"));
                    modelsCount = modelsSnapshot.size;
                } catch (e) {
                    // Models collection might not exist yet
                }

                // Build activity feed
                const activity: DashboardStats["recentActivity"] = [];
                users.slice(0, 3).forEach(user => {
                    if (user.createdAt) {
                        activity.push({
                            type: 'user_signup',
                            message: `New user signed up: ${user.email}`,
                            time: user.createdAt
                        });
                    }
                });

                setStats({
                    totalUsers: usersSnapshot.size,
                    proUsers: proCount,
                    businessUsers: businessCount,
                    enterpriseUsers: enterpriseCount,
                    totalModels: modelsCount,
                    totalContacts: contactsSnapshot.size,
                    activeUsers: activeCount,
                    recentUsers: users.slice(0, 5),
                    recentActivity: activity.sort((a, b) => b.time.getTime() - a.time.getTime())
                });
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchStats();
    }, []);

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            change: "+12%",
            positive: true,
            href: "/admin/users",
            description: `${stats.activeUsers} active (7 days)`
        },
        {
            title: "Pro Subscribers",
            value: stats.proUsers,
            icon: CreditCard,
            change: "+8%",
            positive: true,
            href: "/admin/plans",
            description: "Monthly recurring"
        },
        {
            title: "Business Tier",
            value: stats.businessUsers,
            icon: TrendingUp,
            change: "+23%",
            positive: true,
            href: "/admin/plans",
            description: "Enterprise grade"
        },
        {
            title: "Total Models",
            value: stats.totalModels,
            icon: Box,
            change: "+15%",
            positive: true,
            href: "/admin/models",
            description: "3D assets library"
        },
        {
            title: "Contact Inquiries",
            value: stats.totalContacts,
            icon: Mail,
            change: "+5%",
            positive: true,
            href: "/admin/contacts",
            description: "Awaiting response"
        },
        {
            title: "Revenue (MRR)",
            value: `€${(stats.proUsers * 29 + stats.businessUsers * 99).toLocaleString()}`,
            icon: DollarSign,
            change: "+18%",
            positive: true,
            href: "/admin/plans",
            description: "Monthly recurring"
        }
    ];

    const conversionRate = stats.totalUsers > 0 
        ? (((stats.proUsers + stats.businessUsers + stats.enterpriseUsers) / stats.totalUsers) * 100).toFixed(1)
        : "0";

    return (
        <div className="p-6 lg:p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                    Welcome back! Here is your overview for today.
                </p>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {statCards.map((stat) => (
                    <Link key={stat.title} href={stat.href}>
                        <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {stat.title}
                                </CardTitle>
                                <stat.icon className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {isLoading ? "..." : stat.value}
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                    <div className={cn(
                                        "flex items-center text-xs",
                                        stat.positive ? "text-green-500" : "text-red-500"
                                    )}>
                                        {stat.positive ? (
                                            <ArrowUpRight className="h-3 w-3 mr-1" />
                                        ) : (
                                            <ArrowDownRight className="h-3 w-3 mr-1" />
                                        )}
                                        {stat.change}
                                    </div>
                                    {stat.description && (
                                        <p className="text-[10px] text-muted-foreground">{stat.description}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Conversion Rate */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Conversion Rate</CardTitle>
                        <CardDescription>Free to paid conversion</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold mb-2">{conversionRate}%</div>
                        <Progress value={parseFloat(conversionRate)} className="mb-2" />
                        <p className="text-xs text-muted-foreground">
                            {stats.proUsers + stats.businessUsers + stats.enterpriseUsers} of {stats.totalUsers} users are paying
                        </p>
                    </CardContent>
                </Card>

                {/* User Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Active Users</CardTitle>
                        <CardDescription>Last 7 days</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold mb-2">{isLoading ? "..." : stats.activeUsers}</div>
                        <Progress value={(stats.activeUsers / stats.totalUsers) * 100} className="mb-2" />
                        <p className="text-xs text-muted-foreground">
                            {((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}% of total users
                        </p>
                    </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Quick Stats</CardTitle>
                        <CardDescription>At a glance</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Free Users</span>
                            <span className="font-semibold">{stats.totalUsers - stats.proUsers - stats.businessUsers - stats.enterpriseUsers}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Avg. Revenue/User</span>
                            <span className="font-semibold">
                                €{stats.totalUsers > 0 ? ((stats.proUsers * 29 + stats.businessUsers * 99) / stats.totalUsers).toFixed(2) : "0"}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Pending Contacts</span>
                            <span className="font-semibold">{stats.totalContacts}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions & Recent Users */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>Latest platform events</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <p className="text-muted-foreground text-sm">Loading...</p>
                        ) : stats.recentActivity.length === 0 ? (
                            <p className="text-muted-foreground text-sm">No recent activity</p>
                        ) : (
                            <div className="space-y-4">
                                {stats.recentActivity.map((activity, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                            {activity.type === 'user_signup' && <Users className="h-4 w-4 text-primary" />}
                                            {activity.type === 'model_upload' && <Box className="h-4 w-4 text-primary" />}
                                            {activity.type === 'contact' && <Mail className="h-4 w-4 text-primary" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm">{activity.message}</p>
                                            <p className="text-xs text-muted-foreground flex items-center mt-1">
                                                <Clock className="h-3 w-3 mr-1" />
                                                {activity.time.toLocaleDateString()} {activity.time.toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Users */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Users</CardTitle>
                        <CardDescription>Latest signups</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <p className="text-muted-foreground text-sm">Loading...</p>
                        ) : stats.recentUsers.length === 0 ? (
                            <p className="text-muted-foreground text-sm">No users found</p>
                        ) : (
                            <div className="space-y-3">
                                {stats.recentUsers.map((user, i) => (
                                    <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                                                {user.email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium truncate max-w-[180px]">{user.email}</p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {user.createdAt?.toLocaleDateString() || "Unknown date"}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] px-2 py-0.5 rounded-full font-medium",
                                            user.tier === "pro" && "bg-blue-500/10 text-blue-500",
                                            user.tier === "business" && "bg-purple-500/10 text-purple-500",
                                            user.tier === "enterprise" && "bg-amber-500/10 text-amber-500",
                                            user.tier === "free" && "bg-gray-500/10 text-gray-500"
                                        )}>
                                            {TIER_INFO[user.tier].name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                        <Button variant="link" className="w-full mt-4" asChild>
                            <Link href="/admin/users">View all users →</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common admin tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button variant="outline" className="h-20 flex-col gap-2" asChild>
                        <Link href="/admin/users">
                            <Users className="h-5 w-5" />
                            <span className="text-xs">View Users</span>
                        </Link>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col gap-2" asChild>
                        <Link href="/admin/plans">
                            <CreditCard className="h-5 w-5" />
                            <span className="text-xs">Manage Plans</span>
                        </Link>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col gap-2" asChild>
                        <Link href="/admin/models">
                            <Box className="h-5 w-5" />
                            <span className="text-xs">Models Library</span>
                        </Link>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col gap-2" asChild>
                        <Link href="/admin/contacts">
                            <Mail className="h-5 w-5" />
                            <span className="text-xs">Contacts</span>
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
