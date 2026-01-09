import { useState } from "react";
import api from "../../api/api";

function RequestRide({ userId }) {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");

  const requestRide = async () => {
    await api.post("/api/rides/request", {
      userId,
      pickupLocation: pickup,
      dropLocation: drop,
    });
    alert("Ride requested");
  };

  return (
    <div>
      <input placeholder="Pickup" onChange={e => setPickup(e.target.value)} />
      <input placeholder="Drop" onChange={e => setDrop(e.target.value)} />
      <button onClick={requestRide}>Request Ride</button>
    </div>
  );
}

export default RequestRide;
