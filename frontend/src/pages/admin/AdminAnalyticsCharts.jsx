import React, { useEffect, useState } from 'react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getRevenueOverTime, getRidesOverTime } from '../../api/adminApi';
import { useTheme } from '../../context/ThemeContext';

export default function AdminAnalyticsCharts() {
    const { theme } = useTheme();
    const [revenueData, setRevenueData] = useState([]);
    const [ridesData, setRidesData] = useState([]);
    const [loading, setLoading] = useState(true);

    const isDark = theme === 'dark';
    const axisColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const tooltipCursor = isDark ? '#1e293b' : '#f1f5f9';
    const tooltipStyle = {
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        color: isDark ? '#f1f5f9' : '#0f172a',
        borderRadius: '8px',
        border: '1px solid',
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [rev, rides] = await Promise.all([
                    getRevenueOverTime(30),
                    getRidesOverTime(30)
                ]);
                setRevenueData(rev);
                setRidesData(rides);
            } catch (error) {
                console.error("Failed to fetch analytics charts data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="p-4 text-center text-gray-500">Loading charts...</div>;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* REVENUE CHART */}
            <div className="chart-box bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="chart-header mb-4">
                    <h4 className="chart-title text-lg font-semibold text-slate-800 dark:text-slate-100">Revenue Trend (30 Days)</h4>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: axisColor, fontSize: 12 }}
                            tickFormatter={(str) => {
                                const d = new Date(str);
                                return `${d.getMonth() + 1}/${d.getDate()}`;
                            }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: axisColor, fontSize: 12 }}
                            tickFormatter={(val) => `₹${val}`}
                        />
                        <Tooltip
                            contentStyle={tooltipStyle}
                            itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a' }}
                            formatter={(value) => [`₹${value}`, 'Revenue']}
                            labelFormatter={(label) => new Date(label).toLocaleDateString()}
                        />
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#10b981"
                            strokeWidth={3}
                            dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* RIDES CHART */}
            <div className="chart-box bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="chart-header mb-4">
                    <h4 className="chart-title text-lg font-semibold text-slate-800 dark:text-slate-100">Rides Trend (30 Days)</h4>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={ridesData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: axisColor, fontSize: 12 }}
                            tickFormatter={(str) => {
                                const d = new Date(str);
                                return `${d.getMonth() + 1}/${d.getDate()}`;
                            }}
                        />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} />
                        <Tooltip
                            cursor={{ fill: tooltipCursor }}
                            contentStyle={tooltipStyle}
                            itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a' }}
                            formatter={(value) => [value, 'Rides']}
                            labelFormatter={(label) => new Date(label).toLocaleDateString()}
                        />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
