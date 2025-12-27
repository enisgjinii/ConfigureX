"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    FileText,
    Download,
    Loader2,
    BarChart3,
    Users,
    CreditCard,
    Box,
    Calendar,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit, where } from "firebase/firestore";
import { createAuditLog } from "@/lib/audit-log";
import { useAuth } from "@/lib/auth-context";

interface ReportConfig {
    name: string;
    description: string;
    icon: any;
    metrics: string[];
    color: string;
}

const REPORT_TYPES: Record<string, ReportConfig> = {
    users: {
        name: "User Report",
        description: "User signups, tiers, and activity",
        icon: Users,
        metrics: ["email", "tier", "status", "credits", "createdAt", "lastActive"],
        color: "bg-blue-500/10 text-blue-500",
    },
    revenue: {
        name: "Revenue Report",
        description: "Subscription revenue and billing",
        icon: CreditCard,
        metrics: ["amount", "currency", "status", "tier", "createdAt"],
        color: "bg-green-500/10 text-green-500",
    },
    models: {
        name: "Models Report",
        description: "3D model uploads and usage",
        icon: Box,
        metrics: ["name", "type", "size", "status", "uploadedAt"],
        color: "bg-purple-500/10 text-purple-500",
    },
    analytics: {
        name: "Analytics Report",
        description: "Platform usage and engagement",
        icon: BarChart3,
        metrics: ["totalUsers", "activeUsers", "revenue", "models", "date"],
        color: "bg-orange-500/10 text-orange-500",
    },
};

export default function ReportsPage() {
    const { user } = useAuth();
    const [reportType, setReportType] = useState("users");
    const [dateRange, setDateRange] = useState("30");
    const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [reportData, setReportData] = useState<any[] | null>(null);

    useEffect(() => {
        setSelectedMetrics(REPORT_TYPES[reportType].metrics);
    }, [reportType]);

    const generateReport = async () => {
        if (!user) return;

        setIsGenerating(true);
        try {
            let data: any[] = [];
            const days = parseInt(dateRange);
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);

            switch (reportType) {
                case "users":
                    const usersSnapshot = await getDocs(collection(db, "users"));
                    usersSnapshot.forEach((doc) => {
                        const d = doc.data();
                        data.push({
                            id: doc.id,
                            email: d.email || doc.id,
                            tier: d.subscriptionTier || "free",
                            status: d.subscriptionStatus || "active",
                            credits: d.credits || 0,
                            createdAt: d.createdAt?.toDate?.()?.toISOString() || "N/A",
                            lastActive: d.lastActive?.toDate?.()?.toISOString() || "N/A",
                        });
                    });
                    break;

                case "revenue":
                    // Get billing data from all users
                    const billingSnapshot = await getDocs(collection(db, "subscriptions"));
                    billingSnapshot.forEach((doc) => {
                        const d = doc.data();
                        data.push({
                            id: doc.id,
                            userId: d.userId,
                            tier: d.tier || "unknown",
                            status: d.status || "unknown",
                            amount: d.amount || 0,
                            currency: d.currency || "usd",
                            createdAt: d.createdAt?.toDate?.()?.toISOString() || "N/A",
                        });
                    });
                    break;

                case "models":
                    const modelsSnapshot = await getDocs(collection(db, "models"));
                    modelsSnapshot.forEach((doc) => {
                        const d = doc.data();
                        data.push({
                            id: doc.id,
                            name: d.name,
                            type: d.type,
                            size: d.size,
                            status: d.status || "public",
                            uploadedAt: d.uploadedAt?.toDate?.()?.toISOString() || "N/A",
                        });
                    });
                    break;

                case "analytics":
                    // Generate summary data
                    const [usersData, modelsData, subsData] = await Promise.all([
                        getDocs(collection(db, "users")),
                        getDocs(collection(db, "models")),
                        getDocs(collection(db, "subscriptions")),
                    ]);

                    const tierCounts: Record<string, number> = { free: 0, pro: 0, business: 0, enterprise: 0 };
                    usersData.forEach((doc) => {
                        const tier = doc.data().subscriptionTier || "free";
                        tierCounts[tier] = (tierCounts[tier] || 0) + 1;
                    });

                    data = [{
                        totalUsers: usersData.size,
                        freeUsers: tierCounts.free,
                        proUsers: tierCounts.pro,
                        businessUsers: tierCounts.business,
                        enterpriseUsers: tierCounts.enterprise,
                        totalModels: modelsData.size,
                        totalSubscriptions: subsData.size,
                        generatedAt: new Date().toISOString(),
                    }];
                    break;
            }

            setReportData(data);

            await createAuditLog({
                action: "report.generated",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                details: { reportType, dateRange, recordCount: data.length },
            });

            toast.success(`Report generated with ${data.length} records`);
        } catch (error) {
            console.error("Failed to generate report:", error);
            toast.error("Failed to generate report");
        } finally {
            setIsGenerating(false);
        }
    };

    const downloadReport = (format: "csv" | "json") => {
        if (!reportData) return;

        let content: string;
        let filename: string;
        let mimeType: string;

        if (format === "csv") {
            const headers = Object.keys(reportData[0] || {}).join(",");
            const rows = reportData.map((row) => Object.values(row).join(",")).join("\n");
            content = headers + "\n" + rows;
            filename = `${reportType}-report-${new Date().toISOString().split("T")[0]}.csv`;
            mimeType = "text/csv";
        } else {
            content = JSON.stringify(reportData, null, 2);
            filename = `${reportType}-report-${new Date().toISOString().split("T")[0]}.json`;
            mimeType = "application/json";
        }

        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        toast.success(`Downloaded ${filename}`);
    };

    const config = REPORT_TYPES[reportType];
    const Icon = config.icon;

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <FileText className="h-8 w-8" />
                        Custom Reports
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Generate and download custom data reports
                    </p>
                </div>
            </div>

            {/* Report Type Selection */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(REPORT_TYPES).map(([key, conf]) => (
                    <Card
                        key={key}
                        className={`cursor-pointer transition-all ${reportType === key ? "ring-2 ring-primary" : "hover:bg-muted/50"
                            }`}
                        onClick={() => setReportType(key)}
                    >
                        <CardHeader className="pb-2">
                            <div className={`w-10 h-10 rounded-lg ${conf.color} flex items-center justify-center mb-2`}>
                                <conf.icon className="h-5 w-5" />
                            </div>
                            <CardTitle className="text-sm font-medium">{conf.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground">{conf.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Configuration */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Icon className="h-5 w-5" />
                        {config.name} Configuration
                    </CardTitle>
                    <CardDescription>Configure your report parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Date Range */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            Date Range
                        </label>
                        <Select value={dateRange} onValueChange={setDateRange}>
                            <SelectTrigger className="w-full md:w-[200px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7">Last 7 days</SelectItem>
                                <SelectItem value="30">Last 30 days</SelectItem>
                                <SelectItem value="90">Last 90 days</SelectItem>
                                <SelectItem value="365">Last year</SelectItem>
                                <SelectItem value="0">All time</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Metrics Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Include Metrics</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {config.metrics.map((metric) => (
                                <label
                                    key={metric}
                                    className="flex items-center gap-2 text-sm p-2 border rounded-lg hover:bg-muted/50 cursor-pointer"
                                >
                                    <Checkbox
                                        checked={selectedMetrics.includes(metric)}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedMetrics([...selectedMetrics, metric]);
                                            } else {
                                                setSelectedMetrics(selectedMetrics.filter((m) => m !== metric));
                                            }
                                        }}
                                    />
                                    <span className="capitalize">{metric.replace(/([A-Z])/g, " $1")}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Generate Button */}
                    <div className="flex gap-2">
                        <Button onClick={generateReport} disabled={isGenerating}>
                            {isGenerating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                            Generate Report
                        </Button>
                        {reportData && (
                            <>
                                <Button variant="outline" onClick={() => downloadReport("csv")}>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download CSV
                                </Button>
                                <Button variant="outline" onClick={() => downloadReport("json")}>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download JSON
                                </Button>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Report Preview */}
            {reportData && (
                <Card>
                    <CardHeader>
                        <CardTitle>Report Preview</CardTitle>
                        <CardDescription>{reportData.length} records found</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        {Object.keys(reportData[0] || {}).map((key) => (
                                            <th key={key} className="text-left p-2 font-medium capitalize">
                                                {key.replace(/([A-Z])/g, " $1")}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.slice(0, 10).map((row, i) => (
                                        <tr key={i} className="border-b">
                                            {Object.values(row).map((val: any, j) => (
                                                <td key={j} className="p-2 text-muted-foreground">
                                                    {typeof val === "object" ? JSON.stringify(val) : String(val).slice(0, 50)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {reportData.length > 10 && (
                            <p className="text-xs text-muted-foreground mt-2">
                                Showing 10 of {reportData.length} records. Download for full data.
                            </p>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
