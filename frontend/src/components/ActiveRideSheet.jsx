import React, { useState, useRef, useEffect } from "react";
import { FiPhone, FiMessageSquare, FiX, FiUser, FiShare2, FiAlertTriangle } from "react-icons/fi";
import "./css/rideBottomSheet.css";
import SosModal from "./SosModal";
import ChatComponent from "./ChatComponent";
import { triggerSos } from "../api/userRideApi";
import { useToast } from "../context/ToastContext";

export default function ActiveRideSheet({ ride, onCancel }) {
    const [sosOpen, setSosOpen] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);
    const toast = useToast();

    // --- DRAG LOGIC ---
    // 70% of screen height is the max expansion
    const SCREEN_HEIGHT = window.innerHeight;
    const MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

    // Snap Points
    const HALF_VISIBLE = SCREEN_HEIGHT * 0.45;  // ~45%
    const COLLAPSED_VISIBLE = SCREEN_HEIGHT * 0.2; // ~20%

    const EXPANDED_Y = 0;
    const HALF_Y = MAX_HEIGHT - HALF_VISIBLE;
    const COLLAPSED_Y = MAX_HEIGHT - COLLAPSED_VISIBLE;

    const [sheetY, setSheetY] = useState(COLLAPSED_Y);
    const [isDragging, setIsDragging] = useState(false);
    const startY = useRef(0);
    const currentY = useRef(0);

    // Auto-expand when status changes to something important like ARRIVING or STARTED
    useEffect(() => {
        if (["ARRIVING", "STARTED", "ONGOING"].includes(ride.status)) {
            setSheetY(HALF_Y);
        }
    }, [ride.status, HALF_Y]);

    // Drag Logic (Touch & Mouse)
    const handleDragStart = (clientY) => {
        startY.current = clientY;
        currentY.current = sheetY;
        setIsDragging(true);
    };

    const handleDragMove = (clientY) => {
        if (!isDragging) return;
        const delta = clientY - startY.current;
        const newY = currentY.current + delta;
        const clampedY = Math.max(EXPANDED_Y, Math.min(newY, COLLAPSED_Y));
        setSheetY(clampedY);
    };

    const handleDragEnd = (clientY) => {
        setIsDragging(false);
        const delta = clientY - startY.current;
        const velocityThreshold = 50;

        const distToFull = Math.abs(sheetY - EXPANDED_Y);
        const distToHalf = Math.abs(sheetY - HALF_Y);
        const distToCollapsed = Math.abs(sheetY - COLLAPSED_Y);

        if (delta < -velocityThreshold) {
            // Swipe Up
            if (Math.abs(sheetY - COLLAPSED_Y) < 100) setSheetY(HALF_Y);
            else setSheetY(EXPANDED_Y);
        } else if (delta > velocityThreshold) {
            // Swipe Down
            if (Math.abs(sheetY - EXPANDED_Y) < 100) setSheetY(HALF_Y);
            else setSheetY(COLLAPSED_Y);
        } else {
            // Snap to nearest
            if (distToFull < distToHalf && distToFull < distToCollapsed) setSheetY(EXPANDED_Y);
            else if (distToHalf < distToFull && distToHalf < distToCollapsed) setSheetY(HALF_Y);
            else setSheetY(COLLAPSED_Y);
        }
    };

    // Touch Handlers
    const onTouchStart = (e) => handleDragStart(e.touches[0].clientY);
    const onTouchMove = (e) => handleDragMove(e.touches[0].clientY);
    const onTouchEnd = (e) => handleDragEnd(e.changedTouches[0].clientY);

    // Mouse Handlers
    const onMouseDown = (e) => handleDragStart(e.clientY);



    useEffect(() => {
        const onMouseMove = (e) => {
            if (isDragging) handleDragMove(e.clientY);
        };
        const onMouseUp = (e) => {
            if (isDragging) handleDragEnd(e.clientY);
        };

        if (isDragging) {
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isDragging, sheetY]);




    // Status mapping to user-friendly text
    const getStatusText = (status) => {
        switch (status) {
            case "ACCEPTED": return "Driver is on the way";
            case "ASSIGNED": return "Driver assigned";
            case "STARTED": return "Trip in progress";
            case "ONGOING": return "Trip in progress";
            case "ARRIVING": return "Driver is arriving";
            default: return "Processing ride...";
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "ACCEPTED":
            case "ASSIGNED": return "text-blue-600";
            case "STARTED":
            case "ONGOING": return "text-green-600";
            default: return "text-slate-600";
        }
    };

    const handleSosConfirm = async () => {
        try {
            await triggerSos(ride.id);
            setSosOpen(false);
            toast.error("SOS Alert Triggered! Emergency contacts notified.");
        } catch (error) {
            console.error(error);
            toast.error("Failed to trigger SOS");
        }
    };

    const handleShareRide = () => {
        const text = `Tracking my ride: http://ride-sharing-app.com/track/${ride.id} \nDriver: ${ride.driverName || "Unknown"} \nVehicle: ${ride.vehicleNumber || "Unknown"}`;

        if (navigator.share) {
            navigator.share({
                title: 'Ride Sharing Live Trip',
                text: text,
                url: `http://ride-sharing-app.com/track/${ride.id}`
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(text);
            toast.success("Ride details copied to clipboard!");
        }
    };

    return (
        <>
            <div
                className="ride-bottom-sheet slide-up-animation"
                style={{
                    transform: `translateY(${sheetY}px)`,
                    transition: isDragging ? 'none' : undefined
                }}
            >
                {/* DRAG HANDLE */}
                <div
                    className="sheet-handle-bar"
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                    onMouseDown={onMouseDown}
                    style={{ cursor: 'grab' }}
                >
                    <div className="sheet-handle" />
                </div>

                <div className="sheet-content">
                    {/* HEADER: STATUS */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex flex-col">
                            <h3 className={`text-lg font-bold m-0 ${getStatusColor(ride.status)}`}>
                                {getStatusText(ride.status)}
                            </h3>
                            <span className="text-sm text-slate-500 font-medium">Arriving in 5 mins</span>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 flex flex-col items-end">
                            <span>OTP: <span className="text-black dark:text-white text-sm">{ride.otp}</span></span>
                            <span className="text-[10px] text-slate-400 font-normal uppercase mt-0.5">{ride.paymentMethod || "CASH"}</span>
                        </div>
                    </div>

                    {/* DRIVER CARD - Only show if accepted/assigned */
                        ["ACCEPTED", "ASSIGNED", "ARRIVING", "STARTED", "ONGOING"].includes(ride.status) && ride.driverName ? (
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl flex items-center justify-between shadow-sm border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-3">
                                    {/* Avatar */}
                                    <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-300 overflow-hidden">
                                        {ride.driverProfilePicture ? (
                                            <img src={ride.driverProfilePicture} alt="Driver" className="w-full h-full object-cover" />
                                        ) : (
                                            <FiUser size={24} />
                                        )}
                                    </div>

                                    <div className="flex flex-col">
                                        <h4 className="m-0 text-base font-bold text-slate-900 dark:text-white">
                                            {ride.driverName || "Unknown Driver"}
                                        </h4>
                                        <div className="flex items-center gap-2 text-xs text-slate-500">
                                            <span className="flex items-center gap-1">★ 4.8</span>
                                            <span>•</span>
                                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                {ride.vehicleNumber || "TN-XX-XXXX"}
                                            </span>
                                            <span>•</span>
                                            <span>{ride.vehicleType || "Vehicle"}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors">
                                        <FiPhone size={18} />
                                    </button>
                                    <button
                                        className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200 transition-colors"
                                        onClick={() => setChatOpen(true)}
                                    >
                                        <FiMessageSquare size={18} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* SCANNING ANIMATION FOR REQUESTED STATE (No default driver details here) */
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-4 border border-blue-100 dark:border-slate-700 overflow-hidden relative">
                                {/* Decorative background glow */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-blue-400/10 dark:bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

                                <div className="relative w-20 h-20 flex items-center justify-center">
                                    {/* Radar Rings */}
                                    <div className="absolute inset-0 bg-blue-500/20 dark:bg-blue-400/20 rounded-full animate-radar" />
                                    <div className="absolute inset-0 bg-blue-500/20 dark:bg-blue-400/20 rounded-full animate-radar" style={{ animationDelay: '0.6s' }} />

                                    <div className="relative z-10 w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                                        <FiUser size={28} className="animate-pulse" />
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Finding Captain</h4>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 m-0">Connecting with nearby drivers...</p>
                                </div>
                            </div>
                        )}

                    {/* RIDE INFO */}
                    <div className="route-card">
                        <div className="route-line" />
                        <div className="route-point">
                            <div className="dot-pickup" />
                            <div className="address-info">
                                <span className="label-xs">Pickup</span>
                                <span className="address-text line-clamp-1">{ride.pickupAddress}</span>
                            </div>
                        </div>
                        <div className="route-point">
                            <div className="dot-drop" />
                            <div className="address-info">
                                <span className="label-xs">Drop-off</span>
                                <span className="address-text line-clamp-1">{ride.dropAddress}</span>
                            </div>
                        </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex gap-3 mt-auto">
                        <div className="grid grid-cols-4 gap-2 w-full">
                            <button
                                onClick={onCancel}
                                className="col-span-1 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors flex flex-col items-center justify-center text-xs gap-1"
                            >
                                <FiX size={18} /> Cancel
                            </button>

                            <button
                                onClick={handleShareRide}
                                className="col-span-1 py-3 bg-blue-50 text-blue-600 font-semibold rounded-xl hover:bg-blue-100 transition-colors flex flex-col items-center justify-center text-xs gap-1"
                            >
                                <FiShare2 size={18} /> Share
                            </button>

                            <button
                                onClick={() => setSosOpen(true)}
                                className="col-span-2 py-3 bg-red-100 text-red-600 font-bold rounded-xl hover:bg-red-200 transition-colors flex items-center justify-center gap-2 animate-pulse"
                            >
                                <FiAlertTriangle size={20} /> SOS EMERGENCY
                            </button>
                        </div>
                    </div>

                </div>
            </div>

            {/* SOS MODAL */}
            <SosModal
                isOpen={sosOpen}
                onClose={() => setSosOpen(false)}
                onConfirm={handleSosConfirm}
            />

            {/* CHAT OVERLAY */}
            <ChatComponent
                rideId={ride.id}
                isOpen={chatOpen}
                onClose={() => setChatOpen(false)}
            />
        </>
    );
}
