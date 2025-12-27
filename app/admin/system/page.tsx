"use client";

import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Activity,
    Server,
    Database,
    Globe,
    Clock,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Cpu,
    Users,
    CreditCard,
    Box,
    MessageSquare,
    RefreshCw,
    Loader2
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface HealthData {
    status: "healthy" | "unhealthy";
    timestamp: string;
    latency: {
        api: number;
        database: number;
    };
    metrics: {
        totalUsers: number;
        activeSubscriptions: number;
        totalModels: number;
        pendingContacts: number;
        recentAuditEvents: number;
        errorRate: string;
        requestsPerMinute: number;
    };
    services: {
        database: "operational" | "degraded" | "down";
        api: "operational" | "degraded" | "down";
        auth: "operational" | "degraded" | "down" | "unknown";
        storage: "operational" | "degraded" | "down" | "unknown";
    };
}

function StatusBadge({ status }: { status: string }) {
    const colorMap: Record<string, string> = {
        operational: "bg-green-500/10 text-green-500 border-green-500/20",
        degraded: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
        down: "bg-red-500/10 text-red-500 border-red-500/20",
        unknown: "bg-gray-500/10 text-gray-500 border-gray-500/20",
    };

    const dotColor: Record<string, string> = {
        operational: "bg-green-500",
        degraded: "bg-yellow-500",
        down: "bg-red-500",
        unknown: "bg-gray-500",
    };

    return (
        <Badge variant="outline" className={`gap-2 ${colorMap[status] || colorMap.unknown}`}>
            <span className={`h-2 w-2 rounded-full ${dotColor[status] || dotColor.unknown}`} />
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
    );
}

export default function SystemHealthPage() {
    const [healthData, setHealthData] = useState<HealthData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchHealth = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/admin/health");
            const data = await response.json();
            setHealthData(data);
            setLastUpdated(new Date());
        } catch (error) {
            console.error("Failed to fetch health data:", error);
            toast.error("Failed to fetch system health");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchHealth();
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">System Status</h1>
                    <p className="text-muted-foreground mt-2">
                        Real-time monitoring of system performance and infrastructure.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {lastUpdated && (
                        <p className="text-sm text-muted-foreground">
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </p>
                    )}
                    <Button variant="outline" size="sm" onClick={fetchHealth} disabled={isLoading}>
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <RefreshCw className="h-4 w-4" />
                        )}
                        <span className="ml-2">Refresh</span>
                    </Button>
                </div>
            </div>

            {isLoading && !healthData ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : healthData ? (
                <>
                    {/* Key Metrics */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.totalUsers}</div>
                                <p className="text-xs text-muted-foreground">Registered accounts</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                                <CreditCard className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.activeSubscriptions}</div>
                                <p className="text-xs text-muted-foreground">Paying customers</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">3D Models</CardTitle>
                                <Box className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.totalModels}</div>
                                <p className="text-xs text-muted-foreground">In catalog</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pending Contacts</CardTitle>
                                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.pendingContacts}</div>
                                <p className="text-xs text-muted-foreground">New messages</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Performance Stats */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">API Latency</CardTitle>
                                <Clock className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.latency.api}ms</div>
                                <p className="text-xs text-muted-foreground">Response time</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">DB Latency</CardTitle>
                                <Database className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.latency.database}ms</div>
                                <p className="text-xs text-muted-foreground">Firestore query</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.errorRate}%</div>
                                <p className="text-xs text-muted-foreground">From audit logs</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Activity</CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{healthData.metrics.recentAuditEvents}</div>
                                <p className="text-xs text-muted-foreground">Recent events</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Service Status */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Service Health</CardTitle>
                            <CardDescription>Status of core platform components</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Globe className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">API Server</p>
                                        <p className="text-xs text-muted-foreground">Next.js Edge Functions</p>
                                    </div>
                                </div>
                                <StatusBadge status={healthData.services.api} />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Database className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Database</p>
                                        <p className="text-xs text-muted-foreground">Firestore</p>
                                    </div>
                                </div>
                                <StatusBadge status={healthData.services.database} />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Users className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">Authentication</p>
                                        <p className="text-xs text-muted-foreground">Firebase Auth</p>
                                    </div>
                                </div>
                                <StatusBadge status={healthData.services.auth} />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Server className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">File Storage</p>
                                        <p className="text-xs text-muted-foreground">Firebase Storage</p>
                                    </div>
                                </div>
                                <StatusBadge status={healthData.services.storage} />
                            </div>
                        </CardContent>
                    </Card>
                </>
            ) : (
                <Card>
                    <CardContent className="py-10 text-center text-muted-foreground">
                        Failed to load system health data. Please try again.
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
