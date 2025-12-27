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
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Webhook,
    RefreshCw,
    Loader2,
    Search,
    Eye,
    Check,
    X,
    Clock,
    Download,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import {
    getWebhookLogs,
    getStatusColor,
    getSourceColor,
    WebhookLogEntry,
    WebhookEventStatus,
} from "@/lib/webhook-logs";
import { cn } from "@/lib/utils";

export default function WebhookLogsPage() {
    const [logs, setLogs] = useState<WebhookLogEntry[]>([]);
    const [filteredLogs, setFilteredLogs] = useState<WebhookLogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [sourceFilter, setSourceFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedLog, setSelectedLog] = useState<WebhookLogEntry | null>(null);

    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            const data = await getWebhookLogs({ limitCount: 500 });
            setLogs(data);
            setFilteredLogs(data);
        } catch (error) {
            console.error("Failed to fetch webhook logs:", error);
            toast.error("Failed to load webhook logs");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    useEffect(() => {
        let result = logs;

        if (searchQuery) {
            const lowerSearch = searchQuery.toLowerCase();
            result = result.filter(
                (log) =>
                    log.eventType.toLowerCase().includes(lowerSearch) ||
                    log.eventId.toLowerCase().includes(lowerSearch)
            );
        }

        if (sourceFilter !== "all") {
            result = result.filter((log) => log.source === sourceFilter);
        }

        if (statusFilter !== "all") {
            result = result.filter((log) => log.status === statusFilter);
        }

        setFilteredLogs(result);
    }, [logs, searchQuery, sourceFilter, statusFilter]);

    const handleExport = () => {
        const csvHeaders = "Timestamp,Event Type,Event ID,Source,Status,Processing Time,Error\n";
        const csvData = filteredLogs
            .map((log) => {
                const timestamp =
                    log.createdAt instanceof Date
                        ? log.createdAt.toISOString()
                        : log.createdAt?.toDate?.()?.toISOString() || "N/A";
                return `${timestamp},"${log.eventType}","${log.eventId}","${log.source}","${log.status}",${log.processingTimeMs || 0},"${log.errorMessage || ""}"`;
            })
            .join("\n");

        const blob = new Blob([csvHeaders + csvData], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `webhook-logs-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        toast.success("Webhook logs exported");
    };

    const stats = {
        total: logs.length,
        success: logs.filter((l) => l.status === "success").length,
        failed: logs.filter((l) => l.status === "failed").length,
        pending: logs.filter((l) => l.status === "pending").length,
    };

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Webhook className="h-8 w-8" />
                        Webhook Logs
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Monitor incoming webhook events and their processing status
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExport} variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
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
                            Successful
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{stats.success}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Failed
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{stats.failed}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Success Rate
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {stats.total > 0
                                ? Math.round((stats.success / stats.total) * 100)
                                : 0}
                            %
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by event type or ID..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                    <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue placeholder="Source" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Sources</SelectItem>
                        <SelectItem value="stripe">Stripe</SelectItem>
                        <SelectItem value="squarespace">Squarespace</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[150px]">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Table */}
            <Card>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Status</TableHead>
                                <TableHead>Event Type</TableHead>
                                <TableHead>Event ID</TableHead>
                                <TableHead>Source</TableHead>
                                <TableHead>Processing</TableHead>
                                <TableHead>Time</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredLogs.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        No webhook logs found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredLogs.map((log) => {
                                    const dateStr =
                                        log.createdAt instanceof Date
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
                                                        getStatusColor(log.status)
                                                    )}
                                                >
                                                    {log.status === "success" && (
                                                        <Check className="h-4 w-4" />
                                                    )}
                                                    {log.status === "failed" && <X className="h-4 w-4" />}
                                                    {log.status === "pending" && (
                                                        <Clock className="h-4 w-4" />
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <code className="text-xs bg-muted px-2 py-1 rounded">
                                                    {log.eventType}
                                                </code>
                                            </TableCell>
                                            <TableCell className="font-mono text-xs text-muted-foreground">
                                                {log.eventId.slice(0, 16)}...
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={cn("text-xs", getSourceColor(log.source))}
                                                >
                                                    {log.source}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {log.processingTimeMs ? `${log.processingTimeMs}ms` : "—"}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                                {dateStr}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setSelectedLog(log)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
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
                Showing {filteredLogs.length} of {logs.length} webhook events
            </div>

            {/* Detail Dialog */}
            <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Webhook Event Details</DialogTitle>
                    </DialogHeader>
                    {selectedLog && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Event Type
                                    </label>
                                    <p className="font-mono text-sm">{selectedLog.eventType}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Status
                                    </label>
                                    <Badge
                                        className={cn("text-xs mt-1", getStatusColor(selectedLog.status))}
                                    >
                                        {selectedLog.status}
                                    </Badge>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Event ID
                                    </label>
                                    <p className="font-mono text-xs break-all">{selectedLog.eventId}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Source
                                    </label>
                                    <p className="capitalize">{selectedLog.source}</p>
                                </div>
                            </div>

                            {selectedLog.errorMessage && (
                                <div>
                                    <label className="text-sm font-medium text-red-500">
                                        Error Message
                                    </label>
                                    <p className="text-sm text-red-500 bg-red-500/10 p-2 rounded mt-1">
                                        {selectedLog.errorMessage}
                                    </p>
                                </div>
                            )}

                            {selectedLog.payload && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Payload
                                    </label>
                                    <pre className="text-xs bg-muted p-3 rounded mt-1 overflow-x-auto">
                                        {JSON.stringify(selectedLog.payload, null, 2)}
                                    </pre>
                                </div>
                            )}

                            {selectedLog.response && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Response
                                    </label>
                                    <pre className="text-xs bg-muted p-3 rounded mt-1 overflow-x-auto">
                                        {JSON.stringify(selectedLog.response, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
