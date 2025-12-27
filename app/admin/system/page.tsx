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
import {
    Activity,
    Server,
    Database,
    Globe,
    Clock,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Cpu
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

// Mock data generator for system health
const useSystemHealth = () => {
    const [stats, setStats] = useState({
        apiLatency: 45,
        dbLatency: 12,
        cpuUsage: 24,
        memoryUsage: 36,
        errorRate: 0.02,
        uptime: 99.98
    });

    useEffect(() => {
        const interval = setInterval(() => {
            setStats(prev => ({
                apiLatency: Math.max(20, Math.min(200, prev.apiLatency + (Math.random() - 0.5) * 50)),
                dbLatency: Math.max(5, Math.min(50, prev.dbLatency + (Math.random() - 0.5) * 10)),
                cpuUsage: Math.max(10, Math.min(90, prev.cpuUsage + (Math.random() - 0.5) * 20)),
                memoryUsage: Math.max(20, Math.min(80, prev.memoryUsage + (Math.random() - 0.5) * 10)),
                errorRate: Math.max(0, Math.min(5, prev.errorRate + (Math.random() - 0.5) * 0.1)),
                uptime: 99.98
            }));
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return stats;
};

function StatusIndicator({ status }: { status: "healthy" | "degraded" | "down" }) {
    if (status === "healthy") return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    if (status === "degraded") return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    return <XCircle className="h-5 w-5 text-red-500" />;
}

export default function SystemHealthPage() {
    const stats = useSystemHealth();

    const getStatus = (val: number, threshold: number): "healthy" | "degraded" | "down" => {
        if (val > threshold * 1.5) return "down";
        if (val > threshold) return "degraded";
        return "healthy";
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">System Status</h1>
                <p className="text-muted-foreground mt-2">
                    Real-time monitoring of system performance and infrastructure.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            API Up-time
                        </CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.uptime}%</div>
                        <p className="text-xs text-muted-foreground">
                            Last 30 days
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Avg. Latency
                        </CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{Math.round(stats.apiLatency)}ms</div>
                        <p className="text-xs text-muted-foreground">
                            Global Edge Network
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Error Rate
                        </CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.errorRate.toFixed(2)}%</div>
                        <p className="text-xs text-muted-foreground">
                            Last 60 minutes
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Nodes
                        </CardTitle>
                        <Server className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12</div>
                        <p className="text-xs text-muted-foreground">
                            Auto-scaling enabled
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Infrastructure Health</CardTitle>
                        <CardDescription>
                            Status of core platform services
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Globe className="h-5 w-5 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">Edge Network (CDN)</p>
                                    <p className="text-xs text-muted-foreground">Vercel Edge</p>
                                </div>
                            </div>
                            <Badge variant="outline" className="gap-2 bg-green-500/10 text-green-500 border-green-500/20">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                Operational
                            </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Database className="h-5 w-5 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">Primary Database</p>
                                    <p className="text-xs text-muted-foreground">Firestore (us-central1)</p>
                                </div>
                            </div>
                            <Badge variant="outline" className="gap-2 bg-green-500/10 text-green-500 border-green-500/20">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                Operational
                            </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Server className="h-5 w-5 text-muted-foreground" />
                                <div className="space-y-0.5">
                                    <p className="text-sm font-medium">Backup Systems</p>
                                    <p className="text-xs text-muted-foreground">Daily Snapshots</p>
                                </div>
                            </div>
                            <Badge variant="outline" className="gap-2 bg-green-500/10 text-green-500 border-green-500/20">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                Operational
                            </Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Resource Usage</CardTitle>
                        <CardDescription>
                            Real-time compute and memory metrics
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Cpu className="h-4 w-4" />
                                    <span>CPU Load</span>
                                </div>
                                <span className="font-medium">{Math.round(stats.cpuUsage)}%</span>
                            </div>
                            <Progress value={stats.cpuUsage} />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Database className="h-4 w-4" />
                                    <span>Memory Usage</span>
                                </div>
                                <span className="font-medium">{Math.round(stats.memoryUsage)}%</span>
                            </div>
                            <Progress value={stats.memoryUsage} className="bg-blue-100" />
                            {/* Note: Progress component default color is primary, customized via className if needed but usually just value. */}
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <Globe className="h-4 w-4" />
                                    <span>Bandwidth (Est.)</span>
                                </div>
                                <span className="font-medium">450 MB/s</span>
                            </div>
                            <Progress value={45} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
