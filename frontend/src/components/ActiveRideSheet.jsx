import React from "react";
import { FiPhone, FiMessageSquare, FiX, FiShield, FiUser } from "react-icons/fi";
import "./css/rideBottomSheet.css"; // We'll reuse the sheet styles for consistency

export default function ActiveRideSheet({ ride, onCancel }) {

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

    return (
        <div className="ride-bottom-sheet slide-up-animation">
            {/* DRAG HANDLE */}
            <div className="sheet-handle-bar">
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
                    <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300">
                        OTP: <span className="text-black dark:text-white text-sm">4567</span> {/* Mock OTP for now */}
                    </div>
                </div>

                {/* DRIVER CARD - Only show if accepted/assigned */
                    ["ACCEPTED", "ASSIGNED", "ARRIVING", "STARTED", "ONGOING"].includes(ride.status) && ride.driverName ? (
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl flex items-center justify-between shadow-sm border border-slate-100 dark:border-slate-700">
                            <div className="flex items-center gap-3">
                                {/* Avatar */}
                                <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-300">
                                    <FiUser size={24} />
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
                                <button className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200 transition-colors">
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
                    <button
                        onClick={onCancel}
                        className="flex-1 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                    >
                        <FiX /> Cancel Ride
                    </button>
                    <button className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                        <FiShield /> Safety
                    </button>
                </div>

            </div>
        </div>
    );
}
