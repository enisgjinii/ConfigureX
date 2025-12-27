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
    DollarSign
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
    recentUsers: Array<{
        email: string;
        tier: SubscriptionTier;
        createdAt?: Date;
    }>;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        proUsers: 0,
        businessUsers: 0,
        enterpriseUsers: 0,
        recentUsers: []
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const usersRef = collection(db, "users");
                const usersSnapshot = await getDocs(usersRef);

                let proCount = 0;
                let businessCount = 0;
                let enterpriseCount = 0;
                const users: DashboardStats["recentUsers"] = [];

                usersSnapshot.forEach((doc) => {
                    const data = doc.data();
                    const tier = data.subscriptionTier as SubscriptionTier;

                    if (tier === "pro") proCount++;
                    else if (tier === "business") businessCount++;
                    else if (tier === "enterprise") enterpriseCount++;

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

                setStats({
                    totalUsers: usersSnapshot.size,
                    proUsers: proCount,
                    businessUsers: businessCount,
                    enterpriseUsers: enterpriseCount,
                    recentUsers: users.slice(0, 5)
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
            href: "/admin/users"
        },
        {
            title: "Pro Subscribers",
            value: stats.proUsers,
            icon: CreditCard,
            change: "+8%",
            positive: true,
            href: "/admin/plans"
        },
        {
            title: "Business Tier",
            value: stats.businessUsers,
            icon: TrendingUp,
            change: "+23%",
            positive: true,
            href: "/admin/plans"
        },
        {
            title: "Enterprise",
            value: stats.enterpriseUsers,
            icon: DollarSign,
            change: "0",
            positive: true,
            href: "/admin/plans"
        }
    ];

    return (
        <div className="p-6 lg:p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground mt-1">Welcome back! Here's your overview.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat) => (
                    <Link key={stat.title} href={stat.href}>
                        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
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
                                <div className={cn(
                                    "flex items-center text-xs mt-1",
                                    stat.positive ? "text-green-500" : "text-red-500"
                                )}>
                                    {stat.positive ? (
                                        <ArrowUpRight className="h-3 w-3 mr-1" />
                                    ) : (
                                        <ArrowDownRight className="h-3 w-3 mr-1" />
                                    )}
                                    {stat.change} from last month
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* Quick Actions & Recent Users */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common admin tasks</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3">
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
                                <Activity className="h-5 w-5" />
                                <span className="text-xs">Contacts</span>
                            </Link>
                        </Button>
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
        </div>
    );
}
