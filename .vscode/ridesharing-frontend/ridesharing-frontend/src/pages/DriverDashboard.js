import { useEffect, useState } from "react";
import api from "../api/api";

function DriverDashboard({ driverId }) {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    api.get(`/api/rides/driver/${driverId}`)
       .then(res => setRides(res.data));
  }, [driverId]);

  const assign = id => api.patch(`/api/rides/${id}/assign`);
  const start = id => api.patch(`/api/rides/${id}/start`);
  const complete = id => api.patch(`/api/rides/${id}/complete`);

  return (
    <div>
      <h2>Driver Dashboard</h2>
      {rides.map(r => (
        <div key={r.id}>
          {r.pickupLocation} → {r.dropLocation} [{r.status}]
          <button onClick={() => assign(r.id)}>Assign</button>
          <button onClick={() => start(r.id)}>Start</button>
          <button onClick={() => complete(r.id)}>Complete</button>
        </div>
      ))}
    </div>
  );
}

export default DriverDashboard;
