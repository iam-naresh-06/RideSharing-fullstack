import { useEffect, useState } from "react";
import { getAllDrivers, toggleDriverStatus } from "../../api/adminApi";

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDrivers = async () => {
    try {
      const data = await getAllDrivers();
      setDrivers(data);
    } catch (err) {
      console.error("Failed to load drivers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  const handleToggle = async (id) => {
    await toggleDriverStatus(id);
    loadDrivers(); // refresh list
  };

  if (loading) return <h3>Loading drivers...</h3>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin – Drivers</h2>

      <table style={tableStyle}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Vehicle</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {drivers.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.email}</td>
              <td>{d.phone}</td>
              <td>{d.vehicleNumber}</td>
              <td>
                <span
                  style={{
                    color: d.enabled ? "green" : "red",
                    fontWeight: "bold",
                  }}
                >
                  {d.enabled ? "ENABLED" : "DISABLED"}
                </span>
              </td>
              <td>
                <button
                  onClick={() => handleToggle(d.id)}
                  style={{
                    background: d.enabled ? "#f44336" : "#4CAF50",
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
    </div>
  );
}

/* ===== Styles ===== */

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};