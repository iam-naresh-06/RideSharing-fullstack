import { useEffect, useState } from "react";
import { getUserRides, requestRide } from "../api/userRideApi";

export const useUserRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadUserRides = async () => {
    try {
      setLoading(true);
      const data = await getUserRides();
      setRides(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load rides");
    } finally {
      setLoading(false);
    }
  };

  const createRide = async (pickupLocation, dropLocation) => {
    await requestRide(pickupLocation, dropLocation);
    await loadUserRides(); // refresh list
  };

  useEffect(() => {
    loadUserRides();
  }, []);

  return {
    rides,
    loading,
    error,
    createRide,
    refresh: loadUserRides
  };
};
