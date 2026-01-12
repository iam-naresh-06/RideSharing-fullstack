import { useEffect, useState } from "react";
import { getAllUsers, toggleUserStatus } from "../../api/adminApi";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to load users", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggle = async (id) => {
    await toggleUserStatus(id);
    loadUsers();
  };

  if (loading) return <h3>Loading users...</h3>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin – Users</h2>

      <table style={tableStyle}>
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
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>{u.role}</td>
              <td>
                <span
                  style={{
                    color: u.enabled ? "green" : "red",
                    fontWeight: "bold",
                  }}
                >
                  {u.enabled ? "ENABLED" : "DISABLED"}
                </span>
              </td>
              <td>
                <button
                  onClick={() => handleToggle(u.id)}
                  style={{
                    background: u.enabled ? "#f44336" : "#4CAF50",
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
    </div>
  );
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};