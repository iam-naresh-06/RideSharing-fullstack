import { useEffect, useState, useRef } from "react";
import { FiArrowLeft } from "react-icons/fi"; // Import Back Icon

import RideBottomSheet from "../../components/RideBottomSheet";
import ActiveRideSheet from "../../components/ActiveRideSheet";
import MapPicker from "../../components/MapPicker";
import RatingModal from "../../components/RatingModal"; // Import RatingModal
import UserHome from "../../components/UserHome"; // Import UserHome
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide, cancelRide } from "../../api/userRideApi";
import { getFareEstimate } from "../../api/rideApi";
// import { calculateFare } from "../../utils/fareUtils";
import { getRoute } from "../../utils/osrm";
import "./css/userDashboard.css";
import socketService from "../../utils/socketService"; // Import Socket
import { useToast } from "../../context/ToastContext"; // START
import { reverseGeocode } from "../../utils/locationSearch";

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

  // VIEW MODE: HOME or MAP
  const [viewMode, setViewMode] = useState("HOME");

  // Active Ride Logic
  const activeRide = rides.find(r =>
    ["REQUESTED", "ASSIGNED", "ACCEPTED", "ARRIVING", "STARTED", "ONGOING"].includes(r.status)
  );

  // If active ride exists, force MAP view
  useEffect(() => {
    if (activeRide) {
      setViewMode("MAP");
    }
  }, [activeRide]);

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

  // Get User Current Location on Mount
  const hasFetchedLocation = useRef(false);

  useEffect(() => {
    if (!activeRide && !pickup && !hasFetchedLocation.current) {
      if (navigator.geolocation) {
        hasFetchedLocation.current = true; // Mark as fetched immediately
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const result = await reverseGeocode(latitude, longitude);
            if (result) {
              setPickup({ lat: result.lat, lng: result.lng });
              setPickupAddress(result.display_name.split(',')[0]); // Use short address
            }
          },
          (error) => {
            console.error("Error getting location: ", error);
            // Optional: toast.error("Could not get your location");
          }
        );
      }
    }
  }, [activeRide, pickup]); // Run once or when activeRide clears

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
    const fetchFare = async () => {
      if (routeInfo?.distanceKm && !activeRide) {
        try {
          const price = await getFareEstimate(vehicleType, routeInfo.distanceKm);
          setFare(price);
        } catch (err) {
          console.error("Failed to estimate fare", err);
          // Optional: toast.error("Could not fetch price")
        }
      } else if (!activeRide) {
        setFare(null);
      }
    };
    fetchFare();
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

  const [paymentMethod, setPaymentMethod] = useState("CASH"); // Add state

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
        vehicleType,
        paymentMethod // Pass to API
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
    <div className="relative h-full w-full overflow-hidden overscroll-none font-sans">

      {/* --- HOME VIEW --- */}
      {viewMode === "HOME" && !activeRide && (
        <UserHome
          userName="User"
          onSearchClick={() => setViewMode("MAP")}
          onLocationSelect={(loc) => {
            // If location has coords (fetched from history?), setDrop
            // For now, allow mock
            if (loc.lat && loc.lng) {
              setDrop({ lat: loc.lat, lng: loc.lng });
              setDropAddress(loc.display_name);
            }
            setViewMode("MAP");
          }}
        />
      )}

      {/* --- MAP VIEW --- */}
      {/* Render Map if viewMode is MAP OR activeRide exists (always Map for active ride) */}
      {(viewMode === "MAP" || activeRide) && (
        <>
          {/* BACK BUTTON (Only if no active ride) */}
          {!activeRide && (
            <button
              onClick={() => setViewMode("HOME")}
              className="absolute top-4 left-4 z-50 bg-white/90 dark:bg-slate-800/90 p-3 rounded-full shadow-md backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-transform active:scale-95"
            >
              <FiArrowLeft size={20} className="text-slate-700 dark:text-slate-200" />
            </button>
          )}

          {/* SEARCH PANEL (Only show if no active ride) */}
          {!activeRide && (
            <div className="mt-16"> {/* Add top margin to clear Back button */}
              <LocationSearch
                onPickupSelect={(item) => handleSearchResult(item, 'pickup')}
                onDropSelect={(item) => handleSearchResult(item, 'drop')}
                savedPickupAddress={pickupAddress}
                savedDropAddress={dropAddress}
              />
            </div>
          )}

          {/* MAP LAYER */}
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
        </>
      )}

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
        viewMode === "MAP" && routeInfo && (
          <RideBottomSheet
            pickupAddress={pickupAddress}
            dropAddress={dropAddress}
            routeInfo={routeInfo}
            fare={fare}
            submitting={submitting}
            onRequestRide={handleRequestRide}
            vehicleType={vehicleType}
            setVehicleType={setVehicleType}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            onOpen={() => setSheetOpen(true)}
            onClose={() => setSheetOpen(false)}
            onDragStart={() => setDraggingSheet(true)}
            onDragEnd={() => setDraggingSheet(false)}
          />
        )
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