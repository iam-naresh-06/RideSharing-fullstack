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
      <h3>All Rides</h3>

      {/* FILTER */}
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="ALL">All</option>
        <option value="REQUESTED">Requested</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="ONGOING">Ongoing</option>
        <option value="COMPLETED">Completed</option>
      </select>

      <table
        border="1"
        cellPadding="10"
        style={{ width: "100%", marginTop: 10 }}
      >
        <thead>
          <tr>
            <th>ID</th>
            <th>User ID</th>
            <th>Driver ID</th>
            <th>Pickup</th>
            <th>Drop</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredRides.length === 0 ? (
            <tr>
              <td colSpan="6" align="center">
                No rides found
              </td>
            </tr>
          ) : (
            filteredRides.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.userId}</td>
                <td>{r.driverId ?? "-"}</td>
                <td>{r.pickupLocation}</td>
                <td>{r.dropLocation}</td>
                <td>
                  <strong>{r.status}</strong>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  );
}