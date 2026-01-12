import { useEffect, useState } from "react";
import { getAllUsers, toggleUserStatus } from "../../api/adminApi";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= LOAD USERS =================
  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch {
      setToast({
        type: "error",
        message: "Failed to load users",
      });
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ================= CONFIRM FLOW =================
  const askConfirm = (user) => {
    setSelected(user);
    setOpen(true);
  };

  const handleConfirm = async () => {
    if (!selected || loading) return;

    setLoading(true);

    try {
      await toggleUserStatus(selected.id);

      setToast({
        type: "success",
        message: `User ${
          selected.enabled ? "disabled" : "enabled"
        } successfully`,
      });

      await loadUsers();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err?.response?.status === 403
            ? "Permission denied"
            : "Action failed. Please try again.",
      });
    } finally {
      setLoading(false);
      setOpen(false);
      setSelected(null);
    }
  };

  // ================= RENDER =================
  return (
    <div style={{ padding: 20 }}>
      <h2>Admin – Users</h2>

      <table border="1" cellPadding="10" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan="6" align="center">
                No users found
              </td>
            </tr>
          )}

          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>{u.role}</td>
              <td>{u.enabled ? "ACTIVE" : "DISABLED"}</td>
              <td>
                <button
                  disabled={loading}
                  onClick={() => askConfirm(u)}
                  style={{
                    backgroundColor: u.enabled ? "#e53935" : "#4CAF50",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    cursor: "pointer",
                  }}
                >
                  {u.enabled ? "Disable" : "Enable"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===== CONFIRM MODAL ===== */}
      <ConfirmModal
        open={open}
        title="Confirm Action"
        message={`Are you sure you want to ${
          selected?.enabled ? "disable" : "enable"
        } this user?`}
        confirmText={selected?.enabled ? "Disable" : "Enable"}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />

      {/* ===== TOAST ===== */}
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