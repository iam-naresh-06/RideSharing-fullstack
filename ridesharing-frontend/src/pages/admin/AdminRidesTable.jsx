import { useEffect, useState } from "react";
import { getAllRides } from "../../api/adminApi";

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

  if (loading) return <p>Loading rides...</p>;

  return (
    <>


      {/* FILTER */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <select
          className="table-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="REQUESTED">Requested</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      <table className="dashboard-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Driver</th>
            <th>Pickup</th>
            <th>Drop</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredRides.length === 0 ? (
            <tr>
              <td colSpan="6" align="center" style={{ padding: '2rem', color: '#64748b' }}>
                No rides found
              </td>
            </tr>
          ) : (
            filteredRides.map((r) => (
              <tr key={r.id}>
                <td style={{ fontFamily: 'monospace', color: '#64748b' }}>
                  {r.id.substring(0, 8)}...
                </td>
                <td>{r.userId}</td>
                <td>{r.driverId ? r.driverId : <span style={{ color: '#94a3b8' }}>-</span>}</td>
                <td>{r.pickupLocation}</td>
                <td>{r.dropLocation}</td>
                <td>
                  <span className={`status-badge status-${r.status.toLowerCase()}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  );
}