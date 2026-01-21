import { useEffect, useState } from "react";
import { getAllRides } from "../../api/adminApi";
import "./css/AdminRides.css";

export default function AdminRidesTable() {
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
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

  const filteredRides = rides.filter((r) => {
    const matchesFilter = filter === "ALL" || r.status === filter;
    const q = search.toLowerCase();
    const matchesSearch = !search.trim() ||
      (r.userEmail || "").toLowerCase().includes(q) ||
      (r.driverEmail || "").toLowerCase().includes(q) ||
      (r.userId || "").toString().includes(q) ||
      (r.driverId || "").toString().includes(q) ||
      (r.pickupLocation || "").toLowerCase().includes(q) ||
      (r.dropLocation || "").toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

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
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800 dark:border-slate-200"></div>
    </div>
  );

  return (
    <div className="admin-rides-table-container">

      {/* FILTER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">All Rides</h3>

        <div className="flex gap-2 w-full sm:w-auto">
          <input
            placeholder="Search rides..."
            className="input max-w-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-white"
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