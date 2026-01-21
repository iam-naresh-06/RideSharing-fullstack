import { useEffect, useMemo, useState } from "react";
import DriverTopBar from "./DriverTopBar";
import DriverMap from "../../components/DriverMap";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import {
  acceptRide,
  declineRide,
  updateDriverLocation,
} from "../../api/driverRideApi";

import { useAvailableRides } from "../../hooks/useAvailableRides";
import { useDriverRides } from "../../hooks/useDriverRides";
import DriverRideBottomSheet from "../../components/DriverRideBottomSheet";
import RatingModal from "../../components/RatingModal"; // Import RatingModal
import socketService from "../../utils/socketService";

export default function DriverDashboard() {
  const [activeRideId, setActiveRideId] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);

  const {
    rides: availableRides = [],
    loading: availableLoading,
    refresh: refreshAvailable,
  } = useAvailableRides();

  // Connect Socket
  useEffect(() => {
    socketService.connect();
    return () => socketService.disconnect();
  }, []);

  // Poll for available rides every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshAvailable();
    }, 5000);
    return () => clearInterval(interval);
  }, [refreshAvailable]);

  const {
    rides: myRides = [],
    loading: myRidesLoading,
    start,
    complete,
    refresh: refreshMyRides,
  } = useDriverRides();

  // Auto-select active ride if exists
  useEffect(() => {
    if (myRides.length > 0 && !activeRideId) {
      const active = myRides.find(r => ["ACCEPTED", "STARTED", "ARRIVING"].includes(r.status));
      if (active) setActiveRideId(active.id);
    }
  }, [myRides, activeRideId]);

  const activeRide = useMemo(
    () => myRides.find((r) => r.id === activeRideId),
    [myRides, activeRideId]
  );

  // ---------------- ACTIONS ----------------

  const handleAccept = async (id) => {
    await acceptRide(id);
    setActiveRideId(id); // <--- Switch to Active Mode immediately
    refreshAvailable();
    refreshMyRides();
  };

  const handleDecline = async (id) => {
    await declineRide(id);
    refreshAvailable();
  };

  const handleStartRide = async (otp) => {
    if (!activeRideId) return;
    await start(activeRideId, otp);
    refreshMyRides();
  };

  const [ratingRide, setRatingRide] = useState(null); // Rating Modal State

  const handleCompleteRide = async () => {
    if (!activeRideId) return;

    // Save reference for rating before clearing active state
    // activeRide is the current active object from useMemo
    const rideToRate = activeRide;

    await complete(activeRideId);
    setActiveRideId(null);
    refreshMyRides();

    if (rideToRate) {
      setRatingRide(rideToRate);
    }
  };

  // ---------------- LIVE LOCATION ----------------

  useEffect(() => {
    // Always track location if online
    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = [
            pos.coords.latitude,
            pos.coords.longitude,
          ];

          setDriverLocation(coords);

          if (activeRideId) {
            // 1. Send to REST API (Persistence)
            updateDriverLocation(activeRideId, pos.coords.latitude, pos.coords.longitude);

            // 2. Send to WebSocket (Real-time)
            socketService.send(`/app/ride/${activeRideId}/location`, {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
          }
        },
        () => { },
        { enableHighAccuracy: true }
      );
    }, 3000); // Increased freq for smoother updates (3s)

    return () => clearInterval(interval);
  }, [activeRideId]);

  /* ================= VIEW STATES ================= */
  const [activeTab, setActiveTab] = useState("REQUESTS"); // REQUESTS | MY_RIDES

  const todayEarnings = 450;

  // Decide Map Height: Full screen if active ride, else 60%
  const mapHeight = activeRide ? "100%" : "60%";

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-slate-50 font-sans">
      <DriverTopBar />

      {/* 🗺 MAP LAYER */}
      <div
        className="absolute top-0 left-0 w-full z-0 transition-all duration-500 ease-in-out"
        style={{ height: mapHeight }}
      >
        <MapContainer
          center={[13.0827, 80.2707]} // Chennai
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {activeRide && (
            <DriverMap
              driverLocation={driverLocation}
              pickup={activeRide.pickupLat ? { lat: parseFloat(activeRide.pickupLat), lng: parseFloat(activeRide.pickupLng) } : null}
              drop={activeRide.dropLat ? { lat: parseFloat(activeRide.dropLat), lng: parseFloat(activeRide.dropLng) } : null}
              followDriver={true}
            />
          )}

          {/* Show just driver location marker if no active ride */}
          {!activeRide && driverLocation && (
            <DriverMap driverLocation={driverLocation} followDriver={true} />
          )}

        </MapContainer>
      </div>

      {/* ⬆ ACTIVE RIDE SHEET (replaces bottom panel when active) */}
      {activeRide ? (
        <DriverRideBottomSheet
          activeRide={activeRide}
          onStartRide={handleStartRide}
          onCompleteRide={handleCompleteRide}
          onClose={() => setActiveRideId(null)} // Minimize/Close logic
        />
      ) : (
        /* STANDARD BOTTOM PANEL (Requests / My Rides) */
        <div className="absolute bottom-0 left-0 w-full h-[45%] bg-white dark:bg-slate-900 rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.12)] z-10 flex flex-col overflow-hidden animate-slide-up transition-colors duration-300">

          {/* HEADER */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full font-semibold text-sm flex items-center gap-1.5 border border-green-100 dark:border-green-800">
              <span>₹ {todayEarnings}</span>
              <small>Today</small>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-green-500 font-semibold">
              <span className="w-2 h-2 bg-green-500 rounded-full" /> Online
            </div>
          </div>

          {/* TABS */}
          <div className="flex px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-300">
            <button
              className={`flex-1 py-3 bg-transparent font-semibold cursor-pointer relative transition-all ${activeTab === "REQUESTS"
                ? "text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white"
                : "text-slate-500 dark:text-slate-400 border-b-2 border-transparent hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              onClick={() => setActiveTab("REQUESTS")}
            >
              Requests ({availableRides.length})
            </button>
            <button
              className={`flex-1 py-3 bg-transparent font-semibold cursor-pointer relative transition-all ${activeTab === "MY_RIDES"
                ? "text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white"
                : "text-slate-500 dark:text-slate-400 border-b-2 border-transparent hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              onClick={() => setActiveTab("MY_RIDES")}
            >
              My Rides ({myRides.length})
            </button>
          </div>

          {/* CONTENT */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

            {/* REQUESTS TAB */}
            {activeTab === "REQUESTS" && (
              <>
                {availableLoading && <p className="text-center py-8 text-slate-400">Searching for requests...</p>}
                {!availableLoading && availableRides.length === 0 && (
                  <div className="text-center py-8 text-slate-400">
                    <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300 mb-1">No new requests</h3>
                    <p>Stay online to receive ride requests nearby.</p>
                  </div>
                )}

                {availableRides.map((ride) => (
                  <div
                    className="bg-white dark:bg-slate-900 rounded-2xl p-4 mb-4 shadow-sm border border-slate-200 dark:border-slate-800 transition-transform active:scale-[0.99]"
                    key={ride.id}
                  >
                    <div className="flex justify-between items-center mb-3 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
                      <span className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-lg text-xs font-semibold">
                        {ride.vehicleType === 'BIKE' && '🛵 Bike'}
                        {ride.vehicleType === 'AUTO' && '🛺 Auto'}
                        {(!ride.vehicleType || ride.vehicleType === 'CAR') && '🚗 Car'}
                      </span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">₹{ride.fare}</span>
                    </div>

                    <div className="flex flex-col gap-3 mb-4">
                      <div className="flex gap-3 items-start">
                        <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-blue-500" />
                        <div className="flex flex-col">
                          <strong className="block text-sm text-slate-800 dark:text-slate-200 leading-tight">Pickup</strong>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block truncate max-w-[250px]">{ride.pickupAddress || ride.pickupLocation}</span>
                        </div>
                      </div>
                      <div className="flex gap-3 items-start">
                        <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-red-500" />
                        <div className="flex flex-col">
                          <strong className="block text-sm text-slate-800 dark:text-slate-200 leading-tight">Drop</strong>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block truncate max-w-[250px]">{ride.dropAddress || ride.dropLocation}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        className="flex-1 bg-slate-900 dark:bg-slate-800 text-white border-none p-3 rounded-xl font-semibold cursor-pointer hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                        onClick={() => handleAccept(ride.id)}
                      >
                        Accept Ride
                      </button>
                      <button
                        className="w-12 bg-red-50 dark:bg-red-900/20 text-red-500 border-none rounded-xl text-xl cursor-pointer flex items-center justify-center hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        onClick={() => handleDecline(ride.id)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* MY RIDES TAB */}
            {activeTab === "MY_RIDES" && (
              <>
                {myRidesLoading && <p className="text-center py-8 text-slate-400">Loading your rides...</p>}
                {!myRidesLoading && myRides.length === 0 && (
                  <div className="text-center py-8 text-slate-400">
                    <p>You have no active rides.</p>
                  </div>
                )}

                {myRides.map((ride) => (
                  <div
                    className="bg-white dark:bg-slate-900 rounded-2xl p-4 mb-4 shadow-sm border border-slate-200 dark:border-slate-800 border-l-4 border-l-slate-400 dark:border-l-slate-600"
                    key={ride.id}
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{ride.status}</span>
                      <button
                        className="text-blue-600 dark:text-blue-400 text-sm font-semibold"
                        onClick={() => setActiveRideId(ride.id)}
                      >
                        Open Map
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{ride.pickupLocation}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{ride.dropLocation}</span>
                    </div>
                  </div>
                ))}
              </>
            )}

          </div>
        </div>
      )}

      {/* RATING MODAL */}
      <RatingModal
        isOpen={!!ratingRide}
        onClose={() => setRatingRide(null)}
        ride={ratingRide}
        userType="DRIVER"
        onSuccess={() => {
          setRatingRide(null);
          refreshMyRides();
        }}
      />
    </div>
  );
}