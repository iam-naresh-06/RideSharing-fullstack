import { useEffect, useState } from "react";
import UserTopBar from "./UserTopBar";
import RideBottomSheet from "../../components/RideBottomSheet";
import MapPicker from "../../components/MapPicker";
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide } from "../../api/userRideApi";
import { calculateFare } from "../../utils/fareUtils";

export default function UserDashboard() {
  const { refresh } = useUserRides();

  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");

  const [routeInfo, setRouteInfo] = useState(null);
  const [fare, setFare] = useState(null);
  const [vehicleType, setVehicleType] = useState("CAR"); // Default to CAR
  const [submitting, setSubmitting] = useState(false);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [draggingSheet, setDraggingSheet] = useState(false);

  useEffect(() => {
    if (routeInfo?.distanceKm) {
      setFare(calculateFare(routeInfo.distanceKm, vehicleType));
    } else {
      setFare(null);
    }
  }, [routeInfo, vehicleType]);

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
        vehicleType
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
    <div className="h-screen w-screen relative overflow-hidden overscroll-none font-sans">
      <UserTopBar />

      {/* MAP */}
      <div
        className={`fixed inset-0 z-10 transition-all duration-300 will-change-transform ${sheetOpen ? "backdrop-blur-[5px] brightness-[0.88] scale-[1.015]" : ""
          }`}
      >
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
        <div
          className="fixed inset-0 bg-slate-900/35 z-20 animate-[fadeIn_0.3s_ease]"
          onClick={() => setSheetOpen(false)}
        />
      )}

      {/* BOTTOM SHEET */}
      {/* RideBottomSheet is fixed z-[1001], so it sits on top. We don't need a wrapper here. */}
      {/* We add pointer-events-auto just in case, but the component handles it. */}
      <RideBottomSheet
        pickupAddress={pickupAddress}
        dropAddress={dropAddress}
        routeInfo={routeInfo}
        fare={fare}
        submitting={submitting}
        onRequestRide={handleRequestRide}
        vehicleType={vehicleType}
        setVehicleType={setVehicleType}
        onOpen={() => setSheetOpen(true)}
        onClose={() => setSheetOpen(false)}
        onDragStart={() => setDraggingSheet(true)}
        onDragEnd={() => setDraggingSheet(false)}
      />
    </div>
  );
}