import { useEffect, useState } from "react";
import {
  getAvailableRides,
  acceptRide,
  declineRide
} from "../api/driverRideApi";

export const useAvailableRides = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadAvailableRides = async () => {
    setLoading(true);
    const data = await getAvailableRides();
    setRides(data);
    setLoading(false);
  };

  const accept = async (rideId) => {
    await acceptRide(rideId);
    await loadAvailableRides();
  };

  const decline = async (rideId) => {
    await declineRide(rideId);
    await loadAvailableRides();
  };

  useEffect(() => {
    loadAvailableRides();
  }, []);

  return {
    rides,
    loading,
    accept,
    decline,
    refresh: loadAvailableRides
  };
};
