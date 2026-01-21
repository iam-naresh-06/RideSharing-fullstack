import { useEffect, useState } from "react";
import { getDriverRides, startRide, completeRide } from "../api/driverRideApi";

export const useDriverRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadDriverRides = async () => {
    try {
      setLoading(true);
      const data = await getDriverRides();
      setRides(data || []);
    } catch (e) {
      console.error("Failed to load driver rides", e);
      setRides([]);
    } finally {
      setLoading(false);
    }
  };

  const start = async (rideId, otp) => {
    await startRide(rideId, otp);
    await loadDriverRides();
  };

  const complete = async (rideId) => {
    await completeRide(rideId);
    await loadDriverRides();
  };

  useEffect(() => {
    loadDriverRides();
  }, []);

  return {
    rides,
    loading,
    start,
    complete,
    refresh: loadDriverRides,
  };
};