import { useEffect, useState, useRef } from "react";
import UserTopBar from "./UserTopBar";
import RideBottomSheet from "../../components/RideBottomSheet";
import ActiveRideSheet from "../../components/ActiveRideSheet";
import MapPicker from "../../components/MapPicker";
import RatingModal from "../../components/RatingModal"; // Import RatingModal
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide, cancelRide } from "../../api/userRideApi";
import { calculateFare } from "../../utils/fareUtils";
import { getRoute } from "../../utils/osrm";
import "./css/userDashboard.css";
import socketService from "../../utils/socketService"; // Import Socket
import { useToast } from "../../context/ToastContext"; // START

import LocationSearch from "../../components/LocationSearch";

export default function UserDashboard() {
  const { rides, refresh } = useUserRides();
  const toast = useToast(); // START

  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");

  const [routeInfo, setRouteInfo] = useState(null);
  const [fare, setFare] = useState(null);
  const [vehicleType, setVehicleType] = useState("CAR");
  const [submitting, setSubmitting] = useState(false);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [draggingSheet, setDraggingSheet] = useState(false);

  // Real-time driver location
  const [liveDriverLocation, setLiveDriverLocation] = useState(null);

  // Active Ride Logic
  const activeRide = rides.find(r =>
    ["REQUESTED", "ASSIGNED", "ACCEPTED", "ARRIVING", "STARTED", "ONGOING"].includes(r.status)
  );

  // Rating Modal Logic
  const [ratingRide, setRatingRide] = useState(null);
  const prevActiveRideIdRef = useRef(null);

  useEffect(() => {
    if (activeRide) {
      prevActiveRideIdRef.current = activeRide.id;
    } else if (prevActiveRideIdRef.current) {
      // Active ride disappeared, check if it was completed
      const recentRide = rides.find(r => r.id === prevActiveRideIdRef.current);
      if (recentRide && recentRide.status === "COMPLETED") {
        setRatingRide(recentRide);
      }
      prevActiveRideIdRef.current = null;
    }
  }, [activeRide, rides]);

  // Connect Socket
  useEffect(() => {
    socketService.connect();
    return () => socketService.disconnect();
  }, []);

  // Listen for Live Driver Updates
  useEffect(() => {
    if (activeRide && activeRide.id) {
      const sub = socketService.subscribe(`/topic/ride/${activeRide.id}`, (msg) => {
        if (msg.type === "LOCATION_UPDATE") {
          setLiveDriverLocation({ lat: msg.lat, lng: msg.lng });
        }
      });
      return () => sub && sub.unsubscribe();
    }
  }, [activeRide]);

  // Poll for updates (Fallback & Status Checks)
  useEffect(() => {
    let interval;
    if (activeRide) {
      interval = setInterval(refresh, 5000);
    }
    return () => clearInterval(interval);
  }, [activeRide, refresh]);

  // Load active ride route onto map
  useEffect(() => {
    if (activeRide && !routeInfo) {
      const loadActiveRoute = async () => {
        try {
          const p = {
            lat: parseFloat(activeRide.pickupLat),
            lng: parseFloat(activeRide.pickupLng)
          };
          const d = {
            lat: parseFloat(activeRide.dropLat),
            lng: parseFloat(activeRide.dropLng)
          };

          setPickup(p);
          setDrop(d);
          setPickupAddress(activeRide.pickupAddress);
          setDropAddress(activeRide.dropAddress);

          const route = await getRoute(p, d);
          setRouteInfo(route);
        } catch (e) {
          console.error("Failed to load active route", e);
        }
      };
      loadActiveRoute();
    }
  }, [activeRide, routeInfo]); // Dependencies: run when activeRide changes

  useEffect(() => {
    // Only calc fare for new requests, not active rides
    if (routeInfo?.distanceKm && !activeRide) {
      setFare(calculateFare(routeInfo.distanceKm, vehicleType));
    } else if (!activeRide) {
      setFare(null);
    }
  }, [routeInfo, vehicleType, activeRide]);

  // Handle Search Selections
  const handleSearchResult = (item, type) => {
    const coords = { lat: item.lat, lng: item.lng };
    if (type === 'pickup') {
      setPickup(coords);
      setPickupAddress(item.display_name);
    } else {
      setDrop(coords);
      setDropAddress(item.display_name);
    }
  };

  const handleRequestRide = async () => {
    if (!pickup || !drop || !routeInfo) {
      toast.warning("Select pickup & drop points");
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

      // Clear local state, refresh will fetch the new active ride
      setPickup(null);
      setDrop(null);
      setPickupAddress("");
      setDropAddress("");
      setRouteInfo(null);
      setFare(null);
      setSheetOpen(false); // Close request sheet

      refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRide = async () => {
    if (!activeRide) return;

    // eslint-disable-next-line no-restricted-globals
    if (!confirm("Are you sure you want to cancel this ride?")) return;

    try {
      await cancelRide(activeRide.id);

      // Reset local map state immediately
      setPickup(null);
      setDrop(null);
      setRouteInfo(null);
      setFare(null);

      // Refresh rides to update status
      refresh();
    } catch (error) {
      console.error("Failed to cancel ride:", error);
      toast.error("Found error while cancelling ride");
    }
  };

  return (
    <div className="h-screen w-screen relative overflow-hidden overscroll-none font-sans">
      <UserTopBar />

      {/* SEARCH PANEL (Only show if no active ride) */}
      {!activeRide && (
        <LocationSearch
          onPickupSelect={(item) => handleSearchResult(item, 'pickup')}
          onDropSelect={(item) => handleSearchResult(item, 'drop')}
          savedPickupAddress={pickupAddress}
          savedDropAddress={dropAddress}
        />
      )}

      {/* MAP */}
      <div
        className={`fixed inset-0 z-0 transition-all duration-300 will-change-transform ${sheetOpen && !activeRide ? "backdrop-blur-[2px] brightness-[0.95]" : ""
          }`}
      >
        <MapPicker
          pickup={pickup}
          drop={drop}
          driverLocation={liveDriverLocation} // <--- Pass live location
          setPickup={activeRide ? () => { } : setPickup} // Lock map if active ride
          setDrop={activeRide ? () => { } : setDrop}
          setPickupAddress={setPickupAddress}
          setDropAddress={setDropAddress}
          setRouteInfo={setRouteInfo}
          mapLocked={sheetOpen || draggingSheet || !!activeRide}
        />
      </div>

      {/* BACKDROP for Request Sheet */}
      {sheetOpen && !activeRide && (
        <div
          className="fixed inset-0 bg-slate-900/35 z-20 animate-[fadeIn_0.3s_ease]"
          onClick={() => setSheetOpen(false)}
        />
      )}

      {/* BOTTOM SHEET: SHOW ACTIVE OR REQUEST */}
      {activeRide ? (
        <ActiveRideSheet
          ride={activeRide}
          onCancel={handleCancelRide}
        />
      ) : (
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
      )}

      {/* RATING MODAL */}
      <RatingModal
        isOpen={!!ratingRide}
        onClose={() => setRatingRide(null)}
        ride={ratingRide}
        userType="USER"
        onSuccess={() => {
          setRatingRide(null);
          refresh();
        }}
      />
    </div>
  );
}