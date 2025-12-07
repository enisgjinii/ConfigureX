"use client"

import { useTheme } from "next-themes"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts"

export const OverviewChart = () => {
    const { theme } = useTheme()
    const data = [
        { name: "Jan", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Feb", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Mar", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Apr", total: Math.floor(Math.random() * 50) + 10 },
        { name: "May", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Jun", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Jul", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Aug", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Sep", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Oct", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Nov", total: Math.floor(Math.random() * 50) + 10 },
        { name: "Dec", total: Math.floor(Math.random() * 50) + 10 },
    ]

    return (
        <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
                <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                        borderRadius: '8px',
                        color: theme === 'dark' ? '#f3f4f6' : '#111827'
                    }}
                    cursor={{ fill: 'transparent' }}
                />
                <Bar
                    dataKey="total"
                    fill="currentColor"
                    radius={[4, 4, 0, 0]}
                    className="fill-primary"
                />
            </BarChart>
        </ResponsiveContainer>
    )
}

export const ModelsDistributionChart = ({ data }: { data: { name: string; value: number }[] }) => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip />
            </PieChart>
        </ResponsiveContainer>
    )
}
