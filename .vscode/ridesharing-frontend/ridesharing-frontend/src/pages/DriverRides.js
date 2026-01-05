import { useEffect, useState } from "react";
import api from "../api/api";

function DriverRides() {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    api.get("/api/rides/driver/1").then(res => setRides(res.data));
  }, []);

  const startRide = (id) => api.patch(`/api/rides/${id}/start`);
  const completeRide = (id) => api.patch(`/api/rides/${id}/complete`);

  return (
    <div>
      <h2>Driver Rides</h2>
      {rides.map(r => (
        <div key={r.id}>
          {r.pickupLocation} → {r.dropLocation} [{r.status}]
          <button onClick={() => startRide(r.id)}>Start</button>
          <button onClick={() => completeRide(r.id)}>Complete</button>
        </div>
      ))}
    </div>
  );
}

export default DriverRides;
