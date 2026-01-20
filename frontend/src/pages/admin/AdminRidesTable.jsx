import { useEffect, useState } from "react";
import { getAllRides } from "../../api/adminApi";
import "./css/AdminRides.css";

export default function AdminRidesTable() {
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    try {
      const data = await getAllRides();
      setRides(data);
    } catch (err) {
      console.error("Failed to load rides", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRides =
    filter === "ALL"
      ? rides
      : rides.filter((r) => r.status === filter);

  const formatDate = (timestamp) => {
    if (!timestamp) return "-";
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "-";
    return `₹${amount.toFixed(2)}`;
  };

  if (loading) return (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800"></div>
    </div>
  );

  return (
    <div className="admin-rides-table-container">

      {/* FILTER CONTROLS */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-700">All Rides</h3>
        <select
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="REQUESTED">Requested</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>User</th>
              <th>Driver</th>
              <th>Route</th>
              <th>Fare</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredRides.length === 0 ? (
              <tr>
                <td colSpan="6" align="center" style={{ padding: '3rem', color: '#64748b' }}>
                  No rides found
                </td>
              </tr>
            ) : (
              filteredRides.map((r) => (
                <tr key={r.id}>
                  {/* DATE */}
                  <td className="whitespace-nowrap">
                    <span className="font-medium text-slate-700">
                      {formatDate(r.createdAt)}
                    </span>
                  </td>

                  {/* USER */}
                  <td>
                    <div className="user-info">
                      <span className="user-email">{r.userEmail || "Unknown"}</span>
                      <span className="user-id">ID: {r.userId}</span>
                    </div>
                  </td>

                  {/* DRIVER */}
                  <td>
                    {r.driverId ? (
                      <div className="user-info">
                        <span className="user-email">{r.driverEmail || "Unknown Driver"}</span>
                        <span className="user-id">ID: {r.driverId}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Pending</span>
                    )}
                  </td>

                  {/* ROUTE */}
                  <td>
                    <div className="flex flex-col gap-1 max-w-[200px]">
                      <div className="flex items-center gap-2 text-xs truncate" title={r.pickupLocation}>
                        <span className="w-2 h-2 rounded-full bg-green-500 shrink-0"></span>
                        <span className="truncate">{r.pickupLocation}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs truncate" title={r.dropLocation}>
                        <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                        <span className="truncate">{r.dropLocation}</span>
                      </div>
                    </div>
                  </td>

                  {/* FARE */}
                  <td>
                    <span className="price-text">{formatCurrency(r.fare)}</span>
                  </td>

                  {/* STATUS */}
                  <td>
                    <span className={`status-badge status-${r.status?.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}