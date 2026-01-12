import { useEffect, useState } from "react";
import { getAllDrivers, toggleDriverStatus } from "../../api/adminApi";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= LOAD DRIVERS =================
  const loadDrivers = async () => {
    try {
      const data = await getAllDrivers();
      setDrivers(data);
    } catch {
      setToast({
        type: "error",
        message: "Failed to load drivers",
      });
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  // ================= CONFIRM FLOW =================
  const askConfirm = (driver) => {
    setSelected(driver);
    setOpen(true);
  };

  const handleConfirm = async () => {
    if (!selected || loading) return;

    setLoading(true);

    try {
      await toggleDriverStatus(selected.id);

      setToast({
        type: "success",
        message: `Driver ${
          selected.enabled ? "disabled" : "enabled"
        } successfully`,
      });

      await loadDrivers();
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
      <h2>Admin – Drivers</h2>

      <table border="1" cellPadding="10" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Vehicle</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {drivers.length === 0 && (
            <tr>
              <td colSpan="5" align="center">
                No drivers found
              </td>
            </tr>
          )}

          {drivers.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.vehicleNumber}</td>
              <td>{d.enabled ? "ACTIVE" : "DISABLED"}</td>
              <td>
                <button
                  disabled={loading}
                  onClick={() => askConfirm(d)}
                  style={{
                    backgroundColor: d.enabled ? "#e53935" : "#4CAF50",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    cursor: "pointer",
                  }}
                >
                  {d.enabled ? "Disable" : "Enable"}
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
        } this driver?`}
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