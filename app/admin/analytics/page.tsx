"use client"

import { AdminHeader } from "@/components/admin/admin-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OverviewChart, ModelsDistributionChart } from "@/components/admin/analytics/charts"
import { Button } from "@/components/ui/button"
import { CalendarDateRangePicker } from "@/components/admin/date-range-picker"
import { Download, TrendingUp, Users, Eye, MousePointerClick } from "lucide-react"

export default function AnalyticsPage() {
    return (
        <div className="space-y-8">
            <AdminHeader />

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Advanced Analytics</h1>
                    <p className="text-muted-foreground mt-1">Deep insights into user behavior and configurator performance.</p>
                </div>
                <div className="flex items-center gap-2">
                    <CalendarDateRangePicker />
                    <Button variant="outline" size="icon">
                        <Download className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">45,231</div>
                        <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Interactions</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2,350</div>
                        <p className="text-xs text-muted-foreground">+10.5% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">3.2%</div>
                        <p className="text-xs text-muted-foreground">+1.2% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">573</div>
                        <p className="text-xs text-muted-foreground">+201 since last hour</p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="geographic">Geographic</TabsTrigger>
                    <TabsTrigger value="engagement">Engagement</TabsTrigger>
                    <TabsTrigger value="devices">Devices</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    {/* Main Charts */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                        <Card className="col-span-4">
                            <CardHeader>
                                <CardTitle>Engagement Over Time</CardTitle>
                                <CardDescription>Daily active users and session duration.</CardDescription>
                            </CardHeader>
                            <CardContent className="pl-2">
                                <OverviewChart />
                            </CardContent>
                        </Card>
                        <Card className="col-span-3">
                            <CardHeader>
                                <CardTitle>Popular Models</CardTitle>
                                <CardDescription>Top viewed and configured products.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ModelsDistributionChart data={[
                                    { name: 'Chair V1', value: 400 },
                                    { name: 'Table X', value: 300 },
                                    { name: 'Lamp Pro', value: 300 },
                                    { name: 'Sofa K', value: 200 },
                                ]} />
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="geographic" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Global Traffic</CardTitle>
                            <CardDescription>User locations by country.</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
                            <p className="text-muted-foreground">Map Visualization Component (Coming Soon)</p>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="engagement" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Heatmaps</CardTitle>
                            <CardDescription>Where users are clicking on your models.</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
                            <p className="text-muted-foreground">Heatmap Component (Coming Soon)</p>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="devices">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Device Usage</CardTitle>
                                <CardDescription>Desktop vs Mobile vs Tablet.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px] flex items-center justify-center bg-muted/20 rounded-lg">
                                <div className="text-center space-y-2">
                                    <div className="text-4xl font-bold text-primary">65%</div>
                                    <div className="text-sm text-muted-foreground">Desktop Users</div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Browser Usage</CardTitle>
                                <CardDescription>Chrome vs Safari vs Firefox.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px] flex items-center justify-center bg-muted/20 rounded-lg">
                                <div className="text-center space-y-2">
                                    <div className="text-4xl font-bold text-primary">82%</div>
                                    <div className="text-sm text-muted-foreground">Chrome Users</div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
