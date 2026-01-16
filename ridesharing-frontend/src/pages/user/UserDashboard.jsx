import { useEffect, useState } from "react";
import UserTopBar from "./UserTopBar";
import RideBottomSheet from "../../components/RideBottomSheet";
import MapPicker from "../../components/MapPicker";
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide } from "../../api/userRideApi";
import { calculateFare } from "../../utils/fareUtils";
import "./css/userDashboard.css";

export default function UserDashboard() {
  const { refresh } = useUserRides();

  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");

  const [routeInfo, setRouteInfo] = useState(null);
  const [fare, setFare] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [draggingSheet, setDraggingSheet] = useState(false);

  useEffect(() => {
    if (routeInfo?.distanceKm) {
      setFare(calculateFare(routeInfo.distanceKm));
    } else {
      setFare(null);
    }
  }, [routeInfo]);

  const handleRequestRide = async () => {
    if (!pickup || !drop || !routeInfo) {
      alert("Select pickup & drop points");
      return;
    }

    try {
      setSubmitting(true);

      await requestRide({
        pickupLat: pickup.lat,
        pickupLng: pickup.lng,
        pickupAddress,

        dropLat: drop.lat,
        dropLng: drop.lng,
        dropAddress,

        distance: routeInfo.distanceKm,
        fare,
      });

      setPickup(null);
      setDrop(null);
      setPickupAddress("");
      setDropAddress("");
      setRouteInfo(null);
      setFare(null);

      refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="user-dashboard-root">
      <UserTopBar />

      {/* MAP */}
      <div className={`map-layer ${sheetOpen ? "map-blur" : ""}`}>
        <MapPicker
          pickup={pickup}
          drop={drop}
          setPickup={setPickup}
          setDrop={setDrop}
          setPickupAddress={setPickupAddress}
          setDropAddress={setDropAddress}
          setRouteInfo={setRouteInfo}
          mapLocked={sheetOpen || draggingSheet}
        />
      </div>

      {/* BACKDROP */}
      {sheetOpen && (
        <div className="map-backdrop" onClick={() => setSheetOpen(false)} />
      )}

      {/* BOTTOM SHEET */}
      <div className="ride-panel">
        <RideBottomSheet
          pickupAddress={pickupAddress}
          dropAddress={dropAddress}
          routeInfo={routeInfo}
          fare={fare}
          submitting={submitting}
          onRequestRide={handleRequestRide}
          onOpen={() => setSheetOpen(true)}
          onClose={() => setSheetOpen(false)}
          onDragStart={() => setDraggingSheet(true)}
          onDragEnd={() => setDraggingSheet(false)}
        />
      </div>
    </div>
  );
}