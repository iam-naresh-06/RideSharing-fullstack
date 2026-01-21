import { useEffect, useState } from "react";
import { getAllDrivers, toggleDriverStatus } from "../../api/adminApi";
import { FiUserCheck, FiUserX } from "react-icons/fi";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import Toast from "../../components/Toast";
import RatingDisplay from "../../components/RatingDisplay";
import "./css/AdminDrivers.css";

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [confirmDriver, setConfirmDriver] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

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
          d.name.toLowerCase().includes(q) ||
          d.email.toLowerCase().includes(q) ||
          (d.vehicleNumber || "").toLowerCase().includes(q)
      );
    }

    if (status !== "ALL") {
      result = result.filter(d =>
        status === "ACTIVE" ? d.enabled : !d.enabled
      );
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
            <th>Vehicle</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {paginated.length === 0 && (
            <tr>
              <td colSpan="6" className="empty">No drivers found</td>
            </tr>
          )}

          {paginated.map(d => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.vehicleNumber}</td>
              <td>
                <RatingDisplay
                  rating={d.averageRating}
                  totalRatings={d.totalRatings}
                  size="small"
                />
              </td>
              <td>
                <span className={d.enabled ? "active" : "disabled"}>
                  {d.enabled ? "ACTIVE" : "DISABLED"}
                </span>
              </td>
              <td>
                <button
                  className={d.enabled ? "disable-btn" : "enable-btn"}
                  disabled={loading}
                  onClick={() => setConfirmDriver(d)}
                  title={d.enabled ? "Disable Driver" : "Enable Driver"}
                >
                  {d.enabled ? <FiUserX size={18} /> : <FiUserCheck size={18} />}
                </button>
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

    </div>
  );
}