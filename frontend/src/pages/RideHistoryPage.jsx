import React, { useEffect, useState } from "react";
import { FiCalendar, FiArrowLeft, FiStar } from "react-icons/fi";
import { getUserRides } from "../api/userRideApi";
import { getDriverRides } from "../api/driverApi";
import { checkRideRatingStatus } from "../api/ratingApi";
import Skeleton from "../components/Skeleton";
import RatingModal from "../components/RatingModal";
import { useNavigate } from "react-router-dom";
import "../components/css/rideHistoryModal.css"; // We can reuse the CSS for now

export default function RideHistoryPage({ role = "USER" }) {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [ratingModalOpen, setRatingModalOpen] = useState(false);
    const [selectedRide, setSelectedRide] = useState(null);
    const [ratedRides, setRatedRides] = useState(new Set());
    const navigate = useNavigate();

    const fetchHistory = React.useCallback(async () => {
        try {
            setLoading(true);
            let data = [];
            if (role === 'DRIVER') {
                data = await getDriverRides();
            } else {
                data = await getUserRides();
            }

            // Sort by latest
            const sorted = data.sort((a, b) => new Date(b.createdTime || 0) - new Date(a.createdTime || 0));
            setRides(sorted);

            // Check rating status for completed rides (User only)
            if (role === 'USER') {
                const completedRides = sorted.filter(r => r.status === "COMPLETED");
                const rated = new Set();

                for (const ride of completedRides) {
                    try {
                        const status = await checkRideRatingStatus(ride.id);
                        if (status.userRated) {
                            rated.add(ride.id);
                        }
                    } catch (err) {
                        console.error("Failed to check rating status:", err);
                    }
                }
                setRatedRides(rated);
            }
        } catch (error) {
            console.error("Failed to load history", error);
        } finally {
            setLoading(false);
        }
    }, [role]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const handleRateRide = (ride) => {
        setSelectedRide(ride);
        setRatingModalOpen(true);
    };

    const handleRatingSuccess = () => {
        setRatedRides(prev => new Set([...prev, selectedRide.id]));
        fetchHistory();
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button
                    className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-600"
                    onClick={() => navigate(-1)}
                >
                    <FiArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white m-0">Ride History</h2>
            </div>

            <div className="flex flex-col gap-4">
                {loading && (
                    <>
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="history-card opacity-70">
                                <div className="card-header">
                                    <Skeleton width="80px" height="16px" borderRadius="4px" />
                                    <Skeleton width="60px" height="20px" borderRadius="12px" />
                                </div>
                                <div className="route-info gap-2">
                                    <Skeleton width="90%" height="16px" borderRadius="4px" />
                                    <Skeleton width="70%" height="16px" borderRadius="4px" />
                                </div>
                            </div>
                        ))}
                    </>
                )}

                {!loading && rides.length === 0 && (
                    <div className="text-center py-10 text-slate-500">No rides found.</div>
                )}

                {!loading && rides.map((ride) => (
                    <div key={ride.id} className="history-card">
                        <div className="card-header">
                            <span className="ride-date">
                                <FiCalendar className="inline mr-1" />
                                {new Date(ride.createdTime).toLocaleDateString()}
                            </span>
                            <span className={`status-badge ${ride.status.toLowerCase()}`}>
                                {ride.status}
                            </span>
                        </div>

                        <div className="route-info">
                            <div className="point">
                                <div className="dot green" />
                                <span>{ride.pickupLocation?.substring(0, 50) || "Pickup"}...</span>
                            </div>
                            <div className="line" />
                            <div className="point">
                                <div className="dot red" />
                                <span>{ride.dropLocation?.substring(0, 50) || "Drop"}...</span>
                            </div>
                        </div>

                        <div className="card-footer">
                            <span className="fare">₹{ride.fare}</span>
                            <span className="vehicle">{ride.vehicleType}</span>
                            {ride.status === "COMPLETED" && role === 'USER' && (
                                ratedRides.has(ride.id) ? (
                                    <span className="rated-badge">
                                        <FiStar className="inline" /> Rated
                                    </span>
                                ) : (
                                    <button
                                        className="rate-btn"
                                        onClick={() => handleRateRide(ride)}
                                    >
                                        <FiStar className="inline" /> Rate Driver
                                    </button>
                                )
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <RatingModal
                isOpen={ratingModalOpen}
                onClose={() => setRatingModalOpen(false)}
                ride={selectedRide}
                userType="USER"
                onSuccess={handleRatingSuccess}
            />
        </div>
    );
}
