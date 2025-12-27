"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
    BarChart3,
    TrendingUp,
    Users,
    DollarSign,
    Eye,
    Clock,
    Download
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Progress } from "@/components/ui/progress";

interface AnalyticsData {
    userGrowth: { month: string; count: number }[];
    revenueGrowth: { month: string; revenue: number }[];
    topFeatures: { name: string; usage: number }[];
    userActivity: { active: number; inactive: number };
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData>({
        userGrowth: [],
        revenueGrowth: [],
        topFeatures: [],
        userActivity: { active: 0, inactive: 0 }
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            // Fetch real data from Firebase
            const usersSnapshot = await getDocs(collection(db, "users"));
            
            // Mock data for now - replace with real analytics
            const mockUserGrowth = [
                { month: "Jan", count: 45 },
                { month: "Feb", count: 72 },
                { month: "Mar", count: 98 },
                { month: "Apr", count: 125 },
                { month: "May", count: 157 },
                { month: "Jun", count: usersSnapshot.size }
            ];

            const mockRevenueGrowth = [
                { month: "Jan", revenue: 1200 },
                { month: "Feb", revenue: 1850 },
                { month: "Mar", revenue: 2400 },
                { month: "Apr", revenue: 3100 },
                { month: "May", revenue: 3800 },
                { month: "Jun", revenue: 4500 }
            ];

            const mockTopFeatures = [
                { name: "3D Configurator", usage: 95 },
                { name: "Export Options", usage: 78 },
                { name: "AI Textures", usage: 65 },
                { name: "Real-time Preview", usage: 89 },
                { name: "Collaboration", usage: 42 }
            ];

            // Count active users (last 7 days)
            let activeCount = 0;
            usersSnapshot.forEach(doc => {
                const data = doc.data();
                if (data.lastActive?.toDate) {
                    const daysSince = (Date.now() - data.lastActive.toDate().getTime()) / (1000 * 60 * 60 * 24);
                    if (daysSince <= 7) activeCount++;
                }
            });

            setData({
                userGrowth: mockUserGrowth,
                revenueGrowth: mockRevenueGrowth,
                topFeatures: mockTopFeatures,
                userActivity: {
                    active: activeCount,
                    inactive: usersSnapshot.size - activeCount
                }
            });
        } catch (error) {
            console.error("Error fetching analytics:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const exportData = () => {
        const csv = [
            ["Month", "Users", "Revenue"],
            ...data.userGrowth.map((item, i) => [
                item.month,
                item.count,
                data.revenueGrowth[i]?.revenue || 0
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Track platform performance and user behavior
                    </p>
                </div>
                <Button onClick={exportData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                </Button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Users
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.userGrowth[data.userGrowth.length - 1]?.count || 0}
                        </div>
                        <p className="text-xs text-green-500 mt-1">+12% from last month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active Users
                        </CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.userActivity.active}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Revenue (MTD)
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            €{data.revenueGrowth[data.revenueGrowth.length - 1]?.revenue.toLocaleString() || 0}
                        </div>
                        <p className="text-xs text-green-500 mt-1">+18% from last month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Engagement Rate
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {((data.userActivity.active / (data.userActivity.active + data.userActivity.inactive || 1)) * 100).toFixed(1)}%
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Weekly active</p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="growth" className="w-full">
                <TabsList>
                    <TabsTrigger value="growth">Growth Trends</TabsTrigger>
                    <TabsTrigger value="features">Feature Usage</TabsTrigger>
                    <TabsTrigger value="activity">User Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="growth" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Growth</CardTitle>
                                <CardDescription>Monthly user acquisition</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {data.userGrowth.map((item, i) => {
                                        const maxCount = Math.max(...data.userGrowth.map(d => d.count));
                                        const percentage = (item.count / maxCount) * 100;
                                        return (
                                            <div key={item.month}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-muted-foreground">{item.month}</span>
                                                    <span className="font-semibold">{item.count} users</span>
                                                </div>
                                                <Progress value={percentage} />
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Growth</CardTitle>
                                <CardDescription>Monthly recurring revenue</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {data.revenueGrowth.map((item, i) => {
                                        const maxRevenue = Math.max(...data.revenueGrowth.map(d => d.revenue));
                                        const percentage = (item.revenue / maxRevenue) * 100;
                                        return (
                                            <div key={item.month}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-muted-foreground">{item.month}</span>
                                                    <span className="font-semibold">€{item.revenue.toLocaleString()}</span>
                                                </div>
                                                <Progress value={percentage} className="[&>div]:bg-green-500" />
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-6 mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Feature Usage</CardTitle>
                            <CardDescription>Most popular features</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {data.topFeatures.map((feature) => (
                                    <div key={feature.name}>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="font-medium">{feature.name}</span>
                                            <span className="text-muted-foreground">{feature.usage}%</span>
                                        </div>
                                        <Progress value={feature.usage} />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="activity" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Activity Status</CardTitle>
                                <CardDescription>Last 7 days</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-medium">Active Users</span>
                                        <span className="text-sm font-semibold">{data.userActivity.active}</span>
                                    </div>
                                    <Progress 
                                        value={(data.userActivity.active / (data.userActivity.active + data.userActivity.inactive || 1)) * 100} 
                                        className="[&>div]:bg-green-500"
                                    />
                                </div>
                                <div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-medium">Inactive Users</span>
                                        <span className="text-sm font-semibold">{data.userActivity.inactive}</span>
                                    </div>
                                    <Progress 
                                        value={(data.userActivity.inactive / (data.userActivity.active + data.userActivity.inactive || 1)) * 100}
                                        className="[&>div]:bg-gray-400"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Platform Health</CardTitle>
                                <CardDescription>Key performance indicators</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Uptime</span>
                                    <span className="font-semibold text-green-500">99.9%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Avg. Response Time</span>
                                    <span className="font-semibold">124ms</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Error Rate</span>
                                    <span className="font-semibold text-green-500">0.02%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">User Satisfaction</span>
                                    <span className="font-semibold">4.8/5.0</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
