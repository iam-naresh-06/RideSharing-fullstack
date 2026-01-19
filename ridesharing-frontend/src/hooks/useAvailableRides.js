import { useState, useCallback, useEffect } from "react";
import { getAvailableRides } from "../api/driverRideApi";

export const useAvailableRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAvailableRides();
      setRides(data || []);
    } catch {
      setError("Failed to load available rides");
    }
    finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    rides,
    loading,
    error,
    refresh
  };
};