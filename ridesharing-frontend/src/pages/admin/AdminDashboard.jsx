import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../../api/adminApi";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

const COLORS = ["#4CAF50", "#FF9800", "#2196F3", "#F44336"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAdminAnalytics()
      .then(setData)
      .catch(err => console.error("Admin analytics error", err));
  }, []);

  if (!data) return <h3>Loading admin dashboard...</h3>;

  const rideChart = [
    { name: "Completed", value: data.completedRides },
    { name: "Ongoing", value: data.ongoingRides },
    { name: "Total", value: data.totalRides }
  ];

  const driverChart = [
    { name: "Available", value: data.availableDrivers },
    { name: "Busy", value: data.busyDrivers }
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Dashboard</h2>

      {/* ===== KPI CARDS ===== */}
      <div style={gridStyle}>
        <Card title="Total Users" value={data.totalUsers} />
        <Card title="Total Drivers" value={data.totalDrivers} />
        <Card title="Total Rides" value={data.totalRides} />
        <Card title="Completed Rides" value={data.completedRides} />
      </div>

      {/* ===== CHARTS ===== */}
      <div style={gridStyle}>
        {/* Ride Status */}
        <ChartBox title="Ride Status">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={rideChart}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2196F3" />
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>

        {/* Driver Availability */}
        <ChartBox title="Driver Availability">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={driverChart}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
              >
                {driverChart.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>
    </div>
  );
}

/* ===== Reusable Components ===== */

const Card = ({ title, value }) => (
  <div style={cardStyle}>
    <h4>{title}</h4>
    <h2>{value}</h2>
  </div>
);

const ChartBox = ({ title, children }) => (
  <div style={chartBoxStyle}>
    <h4>{title}</h4>
    {children}
  </div>
);

/* ===== Styles ===== */

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 20,
  marginBottom: 30
};

const cardStyle = {
  padding: 20,
  borderRadius: 8,
  background: "#f5f5f5",
  textAlign: "center",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
};

const chartBoxStyle = {
  padding: 20,
  borderRadius: 8,
  background: "#ffffff",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
};