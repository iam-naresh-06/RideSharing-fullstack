import { useEffect, useMemo, useState, useRef } from "react";
import { FiPower } from "react-icons/fi"; // Import Power Icon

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
import DriverHome from "../../components/DriverHome"; // Import DriverHome
import socketService from "../../utils/socketService";
import "../../components/css/driverRideBottomSheet.css"; // Reuse styling logic

export default function DriverDashboard() {
  const [activeRideId, setActiveRideId] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);

  // ONLINE STATUS
  const [isOnline, setIsOnline] = useState(false);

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

  // Poll for available rides every 5 seconds ONLY IF ONLINE
  useEffect(() => {
    if (!isOnline) return;

    const interval = setInterval(() => {
      refreshAvailable();
    }, 5000);
    return () => clearInterval(interval);
  }, [refreshAvailable, isOnline]);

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
      if (active) {
        setActiveRideId(active.id);
        setIsOnline(true); // Force Online
      }
    }
  }, [myRides, activeRideId]);

  const activeRide = useMemo(
    () => myRides.find((r) => r.id === activeRideId),
    [myRides, activeRideId]
  );

  // Force online if active ride exists (double check)
  useEffect(() => {
    if (activeRide) setIsOnline(true);
  }, [activeRide]);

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
    // Only track location if online
    if (!isOnline) return;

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
  }, [activeRideId, isOnline]);


  /* ================= VIEW STATES ================= */
  const [activeTab, setActiveTab] = useState("REQUESTS"); // REQUESTS | MY_RIDES

  const todayEarnings = useMemo(() => {
    const today = new Date().toDateString();
    return myRides
      .filter(r => r.status === "COMPLETED" && new Date(r.createdTime).toDateString() === today)
      .reduce((sum, r) => sum + (parseFloat(r.fare) || 0), 0);
  }, [myRides]);

  // Decide Map Height: Full screen if active ride, else 60%
  // Actually, if we stretch the bottom sheet, map is always behind.
  const mapHeight = "100%";

  // --- BOTTOM PANEL DRAG LOGIC ---
  // --- BOTTOM PANEL DRAG LOGIC ---
  const SCREEN_HEIGHT = window.innerHeight;
  const PANEL_MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

  const PANEL_HALF_VISIBLE = SCREEN_HEIGHT * 0.45;
  const PANEL_COLLAPSED_VISIBLE = SCREEN_HEIGHT * 0.2;

  const PANEL_EXPANDED_Y = 0;
  const PANEL_HALF_Y = PANEL_MAX_HEIGHT - PANEL_HALF_VISIBLE;
  const PANEL_COLLAPSED_Y = PANEL_MAX_HEIGHT - PANEL_COLLAPSED_VISIBLE;

  const [panelY, setPanelY] = useState(PANEL_COLLAPSED_Y);
  const [isPanelDragging, setIsPanelDragging] = useState(false);
  const panelStartY = useRef(0);
  const panelCurrentY = useRef(0);

  // Generic Drag Handlers
  const handlePanelDragStart = (clientY) => {
    panelStartY.current = clientY;
    panelCurrentY.current = panelY;
    setIsPanelDragging(true);
  };

  const handlePanelDragMove = (clientY) => {
    if (!isPanelDragging) return;
    const delta = clientY - panelStartY.current;

    // Allow dragging up to expanded
    const newY = panelCurrentY.current + delta;
    const clampedY = Math.max(PANEL_EXPANDED_Y, Math.min(newY, PANEL_COLLAPSED_Y));

    setPanelY(clampedY);
  };

  const handlePanelDragEnd = (clientY) => {
    setIsPanelDragging(false);
    const delta = clientY - panelStartY.current;
    const velocityThreshold = 50;

    const distToFull = Math.abs(panelY - PANEL_EXPANDED_Y);
    const distToHalf = Math.abs(panelY - PANEL_HALF_Y);
    const distToCollapsed = Math.abs(panelY - PANEL_COLLAPSED_Y);

    if (Math.abs(delta) < 5) {
      // Toggle behavior for tap
      if (distToCollapsed < 50) setPanelY(PANEL_HALF_Y);
      else if (distToHalf < 50) setPanelY(PANEL_EXPANDED_Y);
      else setPanelY(PANEL_HALF_Y);
      return;
    }

    if (delta < -velocityThreshold) {
      // Swipe Up
      if (Math.abs(panelY - PANEL_COLLAPSED_Y) < 100) setPanelY(PANEL_HALF_Y);
      else setPanelY(PANEL_EXPANDED_Y);
    } else if (delta > velocityThreshold) {
      // Swipe Down
      if (Math.abs(panelY - PANEL_EXPANDED_Y) < 100) setPanelY(PANEL_HALF_Y);
      else setPanelY(PANEL_COLLAPSED_Y);
    } else {
      // Snap to nearest
      if (distToFull < distToHalf && distToFull < distToCollapsed) setPanelY(PANEL_EXPANDED_Y);
      else if (distToHalf < distToFull && distToHalf < distToCollapsed) setPanelY(PANEL_HALF_Y);
      else setPanelY(PANEL_COLLAPSED_Y);
    }
  };

  // Touch Adapters
  const onPanelTouchStart = (e) => handlePanelDragStart(e.touches[0].clientY);
  const onPanelTouchMove = (e) => handlePanelDragMove(e.touches[0].clientY);
  const onPanelTouchEnd = (e) => handlePanelDragEnd(e.changedTouches[0].clientY);

  // Mouse Adapters
  const onPanelMouseDown = (e) => handlePanelDragStart(e.clientY);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (isPanelDragging) handlePanelDragMove(e.clientY);
    };
    const onMouseUp = (e) => {
      if (isPanelDragging) handlePanelDragEnd(e.clientY);
    };

    if (isPanelDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPanelDragging, panelY]);


  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-50 font-sans">

      {/* --- OFFLINE HOME VIEW --- */}
      {!isOnline && !activeRide && (
        <DriverHome
          onGoOnline={() => setIsOnline(true)}
          earnings={todayEarnings}
        />
      )}

      {/* --- ONLINE MAP VIEW --- */}
      {(isOnline || activeRide) && (
        <>
          {/* GO OFFLINE BUTTON (Only if available) */}
          {!activeRide && (
            <button
              onClick={() => setIsOnline(false)}
              className="absolute top-4 left-4 z-50 bg-white/90 dark:bg-slate-800/90 py-2 px-4 rounded-full shadow-md backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-transform active:scale-95 flex items-center gap-2 font-bold text-red-600 border-red-100"
            >
              <FiPower size={18} /> <span className="text-xs">GO OFFLINE</span>
            </button>
          )}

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
            <div
              className="absolute bottom-0 left-0 w-full bg-white dark:bg-slate-900 rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.12)] z-10 flex flex-col overflow-hidden transition-transform duration-200"
              style={{
                height: '70vh',
                transform: `translateY(${panelY}px)`,
                transition: isPanelDragging ? 'none' : undefined
              }}
            >
              {/* DRAG HANDLE */}
              <div
                className="w-full flex justify-center py-3 cursor-grab bg-white dark:bg-slate-900 border-b border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                onTouchStart={onPanelTouchStart}
                onTouchMove={onPanelTouchMove}
                onTouchEnd={onPanelTouchEnd}
                onMouseDown={onPanelMouseDown}
              >
                <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full" />
              </div>

              {/* HEADER */}
              <div className="px-6 pb-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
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
              <div className="sheet-content py-6 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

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
                          <div className="flex items-center gap-2">
                            {ride.userProfilePicture ? (
                              <img src={ride.userProfilePicture} alt="User" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                <span className="text-xs font-bold">U</span>
                              </div>
                            )}
                            <span className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-lg text-xs font-semibold">
                              {ride.vehicleType === 'BIKE' && '🛵 Bike'}
                              {ride.vehicleType === 'AUTO' && '🛺 Auto'}
                              {(!ride.vehicleType || ride.vehicleType === 'CAR') && '🚗 Car'}
                            </span>
                          </div>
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
        </>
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