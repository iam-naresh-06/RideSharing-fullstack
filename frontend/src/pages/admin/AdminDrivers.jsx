import { useEffect, useState } from "react";
import { getAllDrivers, toggleDriverStatus, getDriverDetails } from "../../api/adminApi";
import { FiUserCheck, FiUserX, FiEye } from "react-icons/fi";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import DriverDetailModal from "./DriverDetailModal";
import Toast from "../../components/Toast";
import RatingDisplay from "../../components/RatingDisplay";
import "./css/AdminDrivers.css";

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [confirmDriver, setConfirmDriver] = useState(null);
  const [viewDriver, setViewDriver] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleView = async (driverId) => {
    try {
      setLoading(true);
      const details = await getDriverDetails(driverId);
      setViewDriver(details);
    } catch {
      setToast({ type: "error", message: "Failed to load details" });
    } finally {
      setLoading(false);
    }
  };

  const [page, setPage] = useState(1);
  const pageSize = 20;

  // ================= LOAD =================
  const loadDrivers = async () => {
    try {
      const data = await getAllDrivers();
      setDrivers(data);
      setFiltered(data);
    } catch {
      setToast({ type: "error", message: "Failed to load drivers" });
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  // ================= FILTER =================
  useEffect(() => {
    let result = [...drivers];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        d =>
          (d.name || "").toLowerCase().includes(q) ||
          (d.email || "").toLowerCase().includes(q) ||
          (d.phone || "").toLowerCase().includes(q) ||
          (d.vehicleNumber || "").toLowerCase().includes(q) ||
          (d.vehicleType || "").toLowerCase().includes(q) ||
          (d.vehicleModel || "").toLowerCase().includes(q)
      );
    }

    if (status !== "ALL") {
      result = result.filter(d => {
        if (status === "PENDING") return d.verificationStatus === "PENDING";
        if (status === "ACTIVE") return d.enabled;
        if (status === "DISABLED") return !d.enabled;
        return true;
      });
    }

    setFiltered(result);
    setPage(1);
  }, [search, status, drivers]);

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // ================= ACTION =================
  const confirmToggle = async () => {
    if (!confirmDriver) return;

    setLoading(true);
    try {
      await toggleDriverStatus(confirmDriver.id);
      setToast({
        type: "success",
        message: `Driver ${confirmDriver.enabled ? "disabled" : "enabled"
          } successfully`,
      });
      await loadDrivers();
    } catch {
      setToast({ type: "error", message: "Action failed" });
    } finally {
      setConfirmDriver(null);
      setLoading(false);
    }
  };

  const handleVerify = async (driverId, status) => {
    try {
      await import("../../api/adminApi").then(mod => mod.verifyDriver(driverId, status));
      setToast({ type: "success", message: `Driver ${status.toLowerCase()} successfully` });
      await loadDrivers();

      if (viewDriver && viewDriver.driver.id === driverId) {
        setViewDriver(null);
      }
    } catch (err) {
      console.error(err);
      setToast({ type: "error", message: "Verification failed" });
    }
  };

  // ================= RENDER =================
  return (
    <div className="admin-drivers">

      <h2>Admin – Drivers</h2>

      {/* SEARCH & FILTER */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            placeholder="Search drivers..."
            className="input max-w-xs"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 dark:text-white"
          >
            <option value="ALL">All</option>
            <option value="PENDING">Pending Approval</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>
        </div>
      </div>

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Vehicle No</th>
            <th>Type</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {paginated.length === 0 && (
            <tr>
              <td colSpan="8" className="empty">No drivers found</td>
            </tr>
          )}

          {paginated.map(d => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.phone}</td>
              <td>{d.vehicleNumber}</td>
              <td className="capitalize">
                {d.vehicleType}
                {d.vehicleModel && <span className="text-slate-400 text-xs block">{d.vehicleModel}</span>}
              </td>
              <td>
                <RatingDisplay
                  rating={d.averageRating}
                  totalRatings={d.totalRatings}
                  size="small"
                />
              </td>
              <td>
                <span className={d.verificationStatus === "PENDING" ? "status-pending" : (d.enabled ? "active" : "disabled")}>
                  {d.verificationStatus === "PENDING" ? "PENDING" : (d.enabled ? "ACTIVE" : "DISABLED")}
                </span>
              </td>
              <td>
                <div className="flex gap-2">
                  <button
                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg transition"
                    title="View Details"
                    onClick={() => handleView(d.id)}
                  >
                    <FiEye size={18} />
                  </button>
                  <button
                    className={d.enabled ? "disable-btn" : "enable-btn"}
                    disabled={loading}
                    onClick={() => setConfirmDriver(d)}
                    title={d.enabled ? "Disable Driver" : "Enable Driver"}
                  >
                    {d.enabled ? <FiUserX size={18} /> : <FiUserCheck size={18} />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            Prev
          </button>
          <span>{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
            Next
          </button>
        </div>
      )}

      {/* CONFIRM MODAL */}
      <ConfirmActionModal
        isOpen={!!confirmDriver}
        onClose={() => setConfirmDriver(null)}
        onConfirm={confirmToggle}
        title="Confirm Action"
        message={`Are you sure you want to ${confirmDriver?.enabled ? "disable" : "enable"
          } this driver?`}
        confirmText={confirmDriver?.enabled ? "Disable" : "Enable"}
        confirmColor={confirmDriver?.enabled ? "bg-red-500" : "bg-emerald-500"}
      />

      {/* TOAST */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <DriverDetailModal
        isOpen={!!viewDriver}
        onClose={() => setViewDriver(null)}
        data={{ ...viewDriver, onVerify: handleVerify }}
      />

    </div>
  );
}