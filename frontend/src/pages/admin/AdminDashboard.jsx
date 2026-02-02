import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../../api/adminApi";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend
} from "recharts";
import AdminRidesTable from "./AdminRidesTable";
import {
  MdPeople,
  MdDirectionsCar,
  MdLocalTaxi,
  MdCheckCircle,
  MdTrendingUp
} from "react-icons/md";
import { useTheme } from "../../context/ThemeContext";
import AdminMap from "./AdminMap";
import AdminAnalyticsCharts from "./AdminAnalyticsCharts";
import "./css/AdminDashboard.css";

const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444"];

export default function AdminDashboard() {
  const { theme } = useTheme();
  const [data, setData] = useState(null);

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
    getAdminAnalytics()
      .then(setData)
      .catch(err => console.error("Admin analytics error", err));
  }, []);

  if (!data) return (
    <div className="dashboard-container">
      <div className="loading-spinner">Loading dashboard...</div>
    </div>
  );

  const rideChart = [
    { name: "Completed", value: data.completedRides, color: "#10b981" },
    { name: "Ongoing", value: data.ongoingRides, color: "#f59e0b" },
    { name: "Total", value: data.totalRides, color: "#3b82f6" }
  ];

  const driverChart = [
    { name: "Available", value: data.availableDrivers },
    { name: "Busy", value: data.busyDrivers }
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Overview</h2>
        <p className="dashboard-subtitle">Welcome back, here is what's happening today.</p>
      </div>

      {/* KPI CARDS */}
      <div className="kpi-grid">
        <KpiCard
          title="Total Users"
          value={data.totalUsers}
          icon={<MdPeople />}
          trend="+12%"
          color="blue"
        />
        <KpiCard
          title="Total Drivers"
          value={data.totalDrivers}
          icon={<MdDirectionsCar />}
          trend="+5%"
          color="orange"
        />
        <KpiCard
          title="Total Rides"
          value={data.totalRides}
          icon={<MdLocalTaxi />}
          trend="+8%"
          color="indigo"
        />
        <KpiCard
          title="Completed Rides"
          value={data.completedRides}
          icon={<MdCheckCircle />}
          trend="+94%"
          color="green"
        />
      </div>



      {/* LIVE MAP */}
      <div className="mt-6 mb-6">
        <div className="chart-header mb-4">
          <div className="flex items-center justify-between">
            <h4 className="chart-title">Live Control Tower</h4>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100 animate-pulse">
              ● Real-time
            </span>
          </div>
        </div>
        <AdminMap />
      </div>

      {/* NEW ANALYTICS CHARTS */}
      <AdminAnalyticsCharts />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="chart-box">
          <div className="chart-header">
            <h4 className="chart-title">Ride Statistics</h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rideChart} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: axisColor }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: axisColor }} />
              <Tooltip
                cursor={{ fill: tooltipCursor }}
                contentStyle={tooltipStyle}
                itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {rideChart.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box">
          <div className="chart-header">
            <h4 className="chart-title">Driver Availability</h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={driverChart}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {driverChart.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={isDark ? '#1e293b' : '#fff'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: isDark ? '#f1f5f9' : '#0f172a' }} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" formatter={(value) => <span style={{ color: axisColor }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RIDES TABLE */}
      <div className="table-section">
        <div className="chart-header">
          <h4 className="chart-title">Recent Rides</h4>
        </div>
        <AdminRidesTable />
      </div>
    </div >
  );
}

const KpiCard = ({ title, value, icon, trend, color }) => (
  <div className="kpi-card">
    <div className="kpi-header">
      <span className="kpi-title">{title}</span>
      <div className={`kpi-icon icon-${color}`}>
        {icon}
      </div>
    </div>
    <div className="kpi-value">{value}</div>
    <div className="kpi-trend up">
      <MdTrendingUp />
      <span>{trend} vs last month</span>
    </div>
  </div>
);