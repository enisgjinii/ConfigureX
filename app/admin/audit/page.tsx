"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    Search,
    RefreshCw,
    Download,
    Filter,
    Loader2,
    Activity,
    User,
    Box,
    Mail,
    Settings,
    Key,
    Webhook,
    FileText,
    LogIn,
    LogOut,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import {
    getAuditLogs,
    getActionDescription,
    getActionColor,
    AuditLogEntry,
    AuditAction,
} from "@/lib/audit-log";
import { cn } from "@/lib/utils";

const ACTION_CATEGORIES = [
    { value: "all", label: "All Actions" },
    { value: "user", label: "User Actions" },
    { value: "model", label: "Model Actions" },
    { value: "contact", label: "Contact Actions" },
    { value: "settings", label: "Settings" },
    { value: "api_key", label: "API Keys" },
    { value: "webhook", label: "Webhooks" },
    { value: "auth", label: "Authentication" },
];

function getActionIcon(action: AuditAction) {
    if (action.startsWith("user.")) return User;
    if (action.startsWith("model.")) return Box;
    if (action.startsWith("contact.")) return Mail;
    if (action.startsWith("settings.")) return Settings;
    if (action.startsWith("api_key.")) return Key;
    if (action.startsWith("webhook.")) return Webhook;
    if (action.startsWith("email.")) return Mail;
    if (action.startsWith("report.")) return FileText;
    if (action === "login.success" || action === "login.failed") return LogIn;
    if (action === "logout") return LogOut;
    return Activity;
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [filteredLogs, setFilteredLogs] = useState<AuditLogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");

    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            const data = await getAuditLogs({ limitCount: 500 });
            setLogs(data);
            setFilteredLogs(data);
        } catch (error) {
            console.error("Failed to fetch audit logs:", error);
            toast.error("Failed to load audit logs");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    useEffect(() => {
        let result = logs;

        // Filter by search
        if (searchQuery) {
            const lowerSearch = searchQuery.toLowerCase();
            result = result.filter(
                (log) =>
                    log.actorEmail.toLowerCase().includes(lowerSearch) ||
                    log.action.toLowerCase().includes(lowerSearch) ||
                    log.targetId?.toLowerCase().includes(lowerSearch) ||
                    JSON.stringify(log.details).toLowerCase().includes(lowerSearch)
            );
        }

        // Filter by category
        if (categoryFilter !== "all") {
            if (categoryFilter === "auth") {
                result = result.filter(
                    (log) =>
                        log.action.startsWith("login.") || log.action === "logout"
                );
            } else {
                result = result.filter((log) =>
                    log.action.startsWith(`${categoryFilter}.`)
                );
            }
        }

        setFilteredLogs(result);
    }, [logs, searchQuery, categoryFilter]);

    const handleExport = () => {
        const csvHeaders = "Timestamp,Action,Actor,Target,Details\n";
        const csvData = filteredLogs
            .map((log) => {
                const timestamp = log.createdAt instanceof Date
                    ? log.createdAt.toISOString()
                    : log.createdAt?.toDate?.()?.toISOString() || "N/A";
                return `${timestamp},"${log.action}","${log.actorEmail}","${log.targetId || "N/A"}","${JSON.stringify(log.details || {}).replace(/"/g, '""')}"`;
            })
            .join("\n");

        const blob = new Blob([csvHeaders + csvData], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        toast.success("Audit logs exported");
    };

    // Stats
    const stats = {
        total: logs.length,
        today: logs.filter((log) => {
            const date = log.createdAt instanceof Date
                ? log.createdAt
                : log.createdAt?.toDate?.();
            if (!date) return false;
            const today = new Date();
            return date.toDateString() === today.toDateString();
        }).length,
        userActions: logs.filter((log) => log.action.startsWith("user.")).length,
        authEvents: logs.filter(
            (log) => log.action.startsWith("login.") || log.action === "logout"
        ).length,
    };

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Activity className="h-8 w-8" />
                        Audit Logs
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Track all admin actions and system events
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExport} variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                    </Button>
                    <Button onClick={fetchLogs} variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Events
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Today
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">{stats.today}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            User Actions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-500">
                            {stats.userActions}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Auth Events
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-500">
                            {stats.authEvents}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by actor, action, or target..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                        {ACTION_CATEGORIES.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Table */}
            <Card>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]"></TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Actor</TableHead>
                                <TableHead>Target</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead className="text-right">Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredLogs.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        No audit logs found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredLogs.map((log) => {
                                    const Icon = getActionIcon(log.action);
                                    const dateStr = log.createdAt instanceof Date
                                        ? formatDistanceToNow(log.createdAt, { addSuffix: true })
                                        : log.createdAt?.toDate
                                            ? formatDistanceToNow(log.createdAt.toDate(), {
                                                addSuffix: true,
                                            })
                                            : "Unknown";

                                    return (
                                        <TableRow key={log.id}>
                                            <TableCell>
                                                <div
                                                    className={cn(
                                                        "h-8 w-8 rounded-full flex items-center justify-center",
                                                        getActionColor(log.action)
                                                    )}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    <Badge
                                                        variant="outline"
                                                        className={cn("w-fit text-xs", getActionColor(log.action))}
                                                    >
                                                        {log.action}
                                                    </Badge>
                                                    <span className="text-sm text-muted-foreground">
                                                        {getActionDescription(log.action)}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-sm">
                                                        {log.actorEmail}
                                                    </span>
                                                    <span className="text-[10px] text-muted-foreground font-mono">
                                                        {log.actorId.slice(0, 12)}...
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {log.targetId ? (
                                                    <div className="flex flex-col">
                                                        <Badge variant="secondary" className="w-fit text-xs">
                                                            {log.targetType}
                                                        </Badge>
                                                        <span className="text-[10px] text-muted-foreground font-mono mt-1">
                                                            {log.targetId.slice(0, 12)}...
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="max-w-[200px]">
                                                {log.details ? (
                                                    <code className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded block truncate">
                                                        {JSON.stringify(log.details)}
                                                    </code>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right text-sm text-muted-foreground whitespace-nowrap">
                                                {dateStr}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            <div className="text-xs text-muted-foreground">
                Showing {filteredLogs.length} of {logs.length} audit log entries
            </div>
        </div>
    );
}
