"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    BarChart3,
    Eye,
    Clock,
    Download,
    Share,
    X,
    TrendingUp,
    Users,
    Globe,
    MousePointer,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

interface AnalyticsData {
    views: number;
    shares: number;
    downloads: number;
    avgViewTime: string;
    topCountries: { name: string; flag: string; count: number }[];
    viewsOverTime: { date: string; count: number }[];
}

const MOCK_ANALYTICS: AnalyticsData = {
    views: 12847,
    shares: 342,
    downloads: 1256,
    avgViewTime: "2m 34s",
    topCountries: [
        { name: "United States", flag: "🇺🇸", count: 4521 },
        { name: "Germany", flag: "🇩🇪", count: 2134 },
        { name: "United Kingdom", flag: "🇬🇧", count: 1876 },
        { name: "France", flag: "🇫🇷", count: 987 },
        { name: "Japan", flag: "🇯🇵", count: 654 },
    ],
    viewsOverTime: [
        { date: "Mon", count: 1200 },
        { date: "Tue", count: 1800 },
        { date: "Wed", count: 2100 },
        { date: "Thu", count: 1900 },
        { date: "Fri", count: 2400 },
        { date: "Sat", count: 1600 },
        { date: "Sun", count: 1847 },
    ],
};

interface AnalyticsPanelProps {
    onClose?: () => void;
}

export function AnalyticsPanel({ onClose }: AnalyticsPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [data] = useState<AnalyticsData>(MOCK_ANALYTICS);

    const maxViews = Math.max(...data.viewsOverTime.map((d) => d.count));

    return (
        <div className="w-96 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[550px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-cyan-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                        <BarChart3 className="w-4 h-4 text-cyan-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Product Analytics
                            <PremiumBadge tier="business" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Insights for your 3D product
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            <FeatureLock featureId="apiAccess">
                {/* Stats Grid */}
                <div className="p-3 grid grid-cols-2 gap-2">
                    <StatCard
                        icon={Eye}
                        label="Total Views"
                        value={data.views.toLocaleString()}
                        trend="+12%"
                        trendUp
                    />
                    <StatCard
                        icon={Share}
                        label="Shares"
                        value={data.shares.toLocaleString()}
                        trend="+8%"
                        trendUp
                    />
                    <StatCard
                        icon={Download}
                        label="Downloads"
                        value={data.downloads.toLocaleString()}
                        trend="+24%"
                        trendUp
                    />
                    <StatCard
                        icon={Clock}
                        label="Avg. View Time"
                        value={data.avgViewTime}
                        trend="-2%"
                        trendUp={false}
                    />
                </div>

                {/* Views Chart */}
                <div className="px-3 pb-3">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-medium">Views This Week</span>
                            <span className="text-[10px] text-muted-foreground">Last 7 days</span>
                        </div>
                        <div className="flex items-end gap-1 h-20">
                            {data.viewsOverTime.map((day, i) => (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                                    <div
                                        className="w-full bg-cyan-500/80 rounded-t transition-all hover:bg-cyan-500"
                                        style={{ height: `${(day.count / maxViews) * 100}%` }}
                                    />
                                    <span className="text-[8px] text-muted-foreground">{day.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Top Countries */}
                <div className="px-3 pb-3">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                Top Countries
                            </span>
                        </div>
                        <div className="space-y-1.5">
                            {data.topCountries.slice(0, 4).map((country, i) => (
                                <div key={country.name} className="flex items-center gap-2 text-xs">
                                    <span className="text-sm">{country.flag}</span>
                                    <span className="flex-1 truncate">{country.name}</span>
                                    <span className="text-muted-foreground font-mono text-[10px]">
                                        {country.count.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">Updated 5 min ago</span>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                        <Download className="w-3 h-3" />
                        Export Report
                    </Button>
                </div>
            </FeatureLock>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    trend,
    trendUp,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
    trend: string;
    trendUp: boolean;
}) {
    return (
        <div className="p-2 rounded-lg bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between mb-1">
                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span
                    className={cn(
                        "text-[9px] font-medium flex items-center gap-0.5",
                        trendUp ? "text-green-500" : "text-red-500"
                    )}
                >
                    <TrendingUp className={cn("w-2.5 h-2.5", !trendUp && "rotate-180")} />
                    {trend}
                </span>
            </div>
            <div className="text-lg font-bold">{value}</div>
            <div className="text-[10px] text-muted-foreground">{label}</div>
        </div>
    );
}
