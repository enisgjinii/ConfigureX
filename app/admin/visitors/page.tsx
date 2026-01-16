"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  Search,
  Download,
  RefreshCw,
  Loader2,
  MapPin,
  Clock,
  Users,
  UserCheck,
  TrendingUp,
  Eye,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { formatDistanceToNow, format, isToday, subDays } from "date-fns";

interface Visitor {
  id: string;
  fingerprint: string;
  ip: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  isp: string;
  timezone: string;
  lat: number;
  lon: number;
  browser: string;
  browserName: string;
  os: string;
  osName: string;
  deviceType: string;
  screenResolution: string;
  language: string;
  referrer: string;
  visitCount: number;
  pageViews: { url: string; timestamp: string }[];
  firstSeenAt: any;
  lastSeenAt: any;
}

// Country flag emoji from country code
function getFlag(countryCode: string): string {
  if (!countryCode || countryCode === "XX") return "🌐";
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((c) => 127397 + c.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

// Device icon
function DeviceIcon({ type }: { type: string }) {
  switch (type?.toLowerCase()) {
    case "mobile":
      return <Smartphone className="h-4 w-4" />;
    case "tablet":
      return <Tablet className="h-4 w-4" />;
    default:
      return <Monitor className="h-4 w-4" />;
  }
}

// Browser icon/badge color
function getBrowserColor(browser: string): string {
  const name = browser?.toLowerCase() || "";
  if (name.includes("chrome")) return "bg-green-500/20 text-green-400";
  if (name.includes("firefox")) return "bg-orange-500/20 text-orange-400";
  if (name.includes("safari")) return "bg-blue-500/20 text-blue-400";
  if (name.includes("edge")) return "bg-cyan-500/20 text-cyan-400";
  return "bg-gray-500/20 text-gray-400";
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const fetchVisitors = async () => {
    setIsLoading(true);
    try {
      const q = query(
        collection(db, "visitors"),
        orderBy("lastSeenAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data: Visitor[] = [];

      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Visitor);
      });

      setVisitors(data);
    } catch (err) {
      console.error("Error fetching visitors:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  // Get unique countries for filter
  const countries = useMemo(() => {
    const set = new Set(visitors.map((v) => v.country).filter(Boolean));
    return Array.from(set).sort();
  }, [visitors]);

  // Filter visitors
  const filteredVisitors = useMemo(() => {
    return visitors.filter((v) => {
      // Search filter
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches =
          v.ip?.toLowerCase().includes(q) ||
          v.city?.toLowerCase().includes(q) ||
          v.country?.toLowerCase().includes(q) ||
          v.browser?.toLowerCase().includes(q) ||
          v.os?.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Country filter
      if (countryFilter !== "all" && v.country !== countryFilter) return false;

      // Device filter
      if (deviceFilter !== "all" && v.deviceType !== deviceFilter) return false;

      // Date filter
      if (dateFilter !== "all" && v.lastSeenAt?.toDate) {
        const lastSeen = v.lastSeenAt.toDate();
        if (dateFilter === "today" && !isToday(lastSeen)) return false;
        if (dateFilter === "week" && lastSeen < subDays(new Date(), 7))
          return false;
        if (dateFilter === "month" && lastSeen < subDays(new Date(), 30))
          return false;
      }

      return true;
    });
  }, [visitors, searchQuery, countryFilter, deviceFilter, dateFilter]);

  // Stats
  const stats = useMemo(() => {
    const today = visitors.filter(
      (v) => v.lastSeenAt?.toDate && isToday(v.lastSeenAt.toDate())
    ).length;
    const uniqueCountries = new Set(visitors.map((v) => v.countryCode)).size;
    const returning = visitors.filter((v) => v.visitCount > 1).length;
    const returnRate =
      visitors.length > 0 ? ((returning / visitors.length) * 100).toFixed(1) : 0;
    const totalPageViews = visitors.reduce(
      (sum, v) => sum + (v.pageViews?.length || 0),
      0
    );

    return {
      total: visitors.length,
      today,
      uniqueCountries,
      returnRate,
      totalPageViews,
    };
  }, [visitors]);

  // Export to CSV
  const exportCSV = () => {
    const headers = [
      "IP",
      "Country",
      "City",
      "Browser",
      "OS",
      "Device",
      "Visits",
      "First Seen",
      "Last Seen",
    ];
    const rows = filteredVisitors.map((v) => [
      v.ip,
      v.country,
      v.city,
      v.browser,
      v.os,
      v.deviceType,
      v.visitCount,
      v.firstSeenAt?.toDate?.()
        ? format(v.firstSeenAt.toDate(), "yyyy-MM-dd HH:mm")
        : "",
      v.lastSeenAt?.toDate?.()
        ? format(v.lastSeenAt.toDate(), "yyyy-MM-dd HH:mm")
        : "",
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `visitors-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Visitor Tracking</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and analyze website visitors
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchVisitors}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Visitors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {stats.today}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Countries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uniqueCountries}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Return Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">
              {stats.returnRate}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Page Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPageViews}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by IP, city, country, browser..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={countryFilter} onValueChange={setCountryFilter}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            {countries.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={deviceFilter} onValueChange={setDeviceFilter}>
          <SelectTrigger className="w-full md:w-[150px]">
            <SelectValue placeholder="Device" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Devices</SelectItem>
            <SelectItem value="Desktop">Desktop</SelectItem>
            <SelectItem value="Mobile">Mobile</SelectItem>
            <SelectItem value="Tablet">Tablet</SelectItem>
          </SelectContent>
        </Select>
        <Select value={dateFilter} onValueChange={setDateFilter}>
          <SelectTrigger className="w-full md:w-[150px]">
            <SelectValue placeholder="Date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">Last 7 Days</SelectItem>
            <SelectItem value="month">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Visitors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Visitors</CardTitle>
          <CardDescription>
            {filteredVisitors.length} visitor{filteredVisitors.length !== 1 && "s"}{" "}
            {searchQuery || countryFilter !== "all" || deviceFilter !== "all"
              ? "(filtered)"
              : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredVisitors.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Globe className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p>No visitors found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Browser / OS</TableHead>
                    <TableHead>Device</TableHead>
                    <TableHead>Visits</TableHead>
                    <TableHead>Last Seen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVisitors.map((visitor) => {
                    const lastSeen = visitor.lastSeenAt?.toDate
                      ? formatDistanceToNow(visitor.lastSeenAt.toDate(), {
                          addSuffix: true,
                        })
                      : "Unknown";

                    return (
                      <TableRow key={visitor.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">
                              {getFlag(visitor.countryCode)}
                            </span>
                            <div>
                              <div className="font-medium">
                                {visitor.country}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {visitor.city}
                                {visitor.region && `, ${visitor.region}`}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                            {visitor.ip}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Badge
                              variant="secondary"
                              className={`text-xs ${getBrowserColor(visitor.browser)}`}
                            >
                              {visitor.browser}
                            </Badge>
                            <div className="text-xs text-muted-foreground">
                              {visitor.os}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <DeviceIcon type={visitor.deviceType} />
                            <span className="text-sm">{visitor.deviceType}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold">
                              {visitor.visitCount}
                            </span>
                            {visitor.visitCount > 1 && (
                              <Badge
                                variant="outline"
                                className="text-[10px] text-green-500 border-green-500/30"
                              >
                                returning
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {lastSeen}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Country Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Countries</CardTitle>
            <CardDescription>Visitor distribution by country</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(
                visitors.reduce(
                  (acc, v) => {
                    const key = v.country || "Unknown";
                    acc[key] = (acc[key] || 0) + 1;
                    return acc;
                  },
                  {} as Record<string, number>
                )
              )
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([country, count]) => {
                  const code = visitors.find((v) => v.country === country)?.countryCode || "XX";
                  const pct = ((count / visitors.length) * 100).toFixed(1);
                  return (
                    <div key={country} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span>{getFlag(code)}</span>
                        <span className="text-sm font-medium">{country}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-muted h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12 text-right">
                          {count}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Device Breakdown</CardTitle>
            <CardDescription>Visitors by device type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {["Desktop", "Mobile", "Tablet"].map((device) => {
                const count = visitors.filter((v) => v.deviceType === device).length;
                const pct = visitors.length > 0 ? ((count / visitors.length) * 100).toFixed(1) : 0;
                return (
                  <div key={device}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <DeviceIcon type={device} />
                        <span className="text-sm font-medium">{device}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          device === "Desktop"
                            ? "bg-blue-500"
                            : device === "Mobile"
                              ? "bg-green-500"
                              : "bg-orange-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
