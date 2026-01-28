import { useEffect, useState } from "react";
import { getAllUsers, toggleUserStatus, getUserDetails } from "../../api/adminApi";
import { FiUserCheck, FiUserX, FiEye } from "react-icons/fi";
import ConfirmActionModal from "../../components/ConfirmActionModal";
import UserDetailModal from "./UserDetailModal";
import Toast from "../../components/Toast";
import RatingDisplay from "../../components/RatingDisplay";
import "./css/AdminUsers.css";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [toast, setToast] = useState(null);

  const [confirmUser, setConfirmUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleView = async (userId) => {
    try {
      setLoading(true);
      const details = await getUserDetails(userId);
      setViewUser(details);
    } catch {
      setToast({ type: "error", message: "Failed to load details" });
    } finally {
      setLoading(false);
    }
  };

  const [page, setPage] = useState(1);
  const pageSize = 20;

  // ================= LOAD USERS =================
  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
      setFiltered(data);
    } catch {
      setToast({ type: "error", message: "Failed to load users" });
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ================= SEARCH + FILTER =================
  useEffect(() => {
    let result = [...users];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        u =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone?.includes(q)
      );
    }

    if (status !== "ALL") {
      result = result.filter(u =>
        status === "ACTIVE" ? u.enabled : !u.enabled
      );
    }

    setFiltered(result);
    setPage(1);
  }, [search, status, users]);

  // ================= PAGINATION =================
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // ================= TOGGLE =================
  const confirmToggle = async () => {
    if (!confirmUser) return;

    setLoading(true);
    try {
      await toggleUserStatus(confirmUser.id);
      setToast({
        type: "success",
        message: `User ${confirmUser.enabled ? "disabled" : "enabled"
          } successfully`,
      });
      await loadUsers();
    } catch {
      setToast({ type: "error", message: "Action failed" });
    } finally {
      setConfirmUser(null);
      setLoading(false);
    }
  };

  // ================= RENDER =================
  return (
    <div className="admin-users">

      <h2>Admin – Users</h2>

      {/* CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            placeholder="Search users..."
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
            <th>Phone</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {paginated.length === 0 && (
            <tr>
              <td colSpan="6" className="empty">
                No users found
              </td>
            </tr>
          )}

          {paginated.map(u => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone || "-"}</td>
              <td>
                <RatingDisplay
                  rating={u.averageRating}
                  totalRatings={u.totalRatings}
                  size="small"
                />
              </td>
              <td>
                <span className={u.enabled ? "active" : "disabled"}>
                  {u.enabled ? "ACTIVE" : "DISABLED"}
                </span>
              </td>
              <td>
                <div className="flex gap-2">
                  <button
                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg transition"
                    title="View Details"
                    onClick={() => handleView(u.id)}
                  >
                    <FiEye size={18} />
                  </button>
                  <button
                    className={u.enabled ? "disable-btn" : "enable-btn"}
                    disabled={loading}
                    onClick={() => setConfirmUser(u)}
                    title={u.enabled ? "Disable User" : "Enable User"}
                  >
                    {u.enabled ? <FiUserX size={18} /> : <FiUserCheck size={18} />}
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
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* CONFIRM MODAL */}
      <ConfirmActionModal
        isOpen={!!confirmUser}
        onClose={() => setConfirmUser(null)}
        onConfirm={confirmToggle}
        title="Confirm Action"
        message={`Are you sure you want to ${confirmUser?.enabled ? "disable" : "enable"
          } this user?`}
        confirmText={confirmUser?.enabled ? "Disable" : "Enable"}
        confirmColor={confirmUser?.enabled ? "bg-red-500" : "bg-emerald-500"}
      />

      {/* TOAST */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <UserDetailModal
        isOpen={!!viewUser}
        onClose={() => setViewUser(null)}
        data={viewUser}
      />

    </div>
  );
}