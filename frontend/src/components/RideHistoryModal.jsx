import React, { useEffect, useState } from "react";
import { FiX, FiCalendar, FiStar } from "react-icons/fi";
import { getUserRides } from "../api/userRideApi";
import { checkRideRatingStatus } from "../api/ratingApi";
import Skeleton from "./Skeleton";
import RatingModal from "./RatingModal";
import "./css/rideHistoryModal.css";

import { getDriverRides } from "../api/driverApi";

export default function RideHistoryModal({ isOpen, onClose, role = "USER" }) {
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [ratingModalOpen, setRatingModalOpen] = useState(false);
    const [selectedRide, setSelectedRide] = useState(null);
    const [ratedRides, setRatedRides] = useState(new Set());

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

            // Check rating status for completed rides (User only feature typically, but we can keep logic safe)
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
        if (isOpen) {
            fetchHistory();
        }
    }, [isOpen, fetchHistory]);

    const handleRateRide = (ride) => {
        setSelectedRide(ride);
        setRatingModalOpen(true);
    };

    const handleRatingSuccess = () => {
        setRatedRides(prev => new Set([...prev, selectedRide.id]));
        fetchHistory(); // Refresh to get updated data
    };

    if (!isOpen) return null;

    return (
        <div className="history-modal-overlay" onClick={onClose}>
            <div className="history-modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>
                    <FiX />
                </button>

                <h3>My Rides</h3>

                <div className="rides-list">
                    {loading && (
                        <>
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="history-card" style={{ opacity: 0.7 }}>
                                    <div className="card-header">
                                        <Skeleton width="80px" height="16px" borderRadius="4px" />
                                        <Skeleton width="60px" height="20px" borderRadius="12px" />
                                    </div>
                                    <div className="route-info" style={{ gap: '8px' }}>
                                        <Skeleton width="90%" height="16px" borderRadius="4px" />
                                        <Skeleton width="70%" height="16px" borderRadius="4px" />
                                    </div>
                                    <div className="card-footer" style={{ border: 'none', paddingTop: '4px' }}>
                                        <Skeleton width="50px" height="20px" borderRadius="4px" />
                                        <Skeleton width="80px" height="16px" borderRadius="4px" />
                                    </div>
                                </div>
                            ))}
                        </>
                    )}

                    {!loading && rides.length === 0 && (
                        <div className="empty-state">No rides found.</div>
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
                                    <span>{ride.pickupLocation?.substring(0, 30) || "Pickup"}...</span>
                                </div>
                                <div className="line" />
                                <div className="point">
                                    <div className="dot red" />
                                    <span>{ride.dropLocation?.substring(0, 30) || "Drop"}...</span>
                                </div>
                            </div>

                            <div className="card-footer">
                                <span className="fare">₹{ride.fare}</span>
                                <span className="vehicle">{ride.vehicleType}</span>
                                {ride.status === "COMPLETED" && (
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
        </div>
    );
}
