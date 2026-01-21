import { useState } from "react";
import { FiX } from "react-icons/fi";
import StarRating from "./StarRating";
import { submitUserRating, submitDriverRating } from "../api/ratingApi";
import { useToast } from "../context/ToastContext";
import PropTypes from "prop-types";
import "./css/RatingModal.css";

export default function RatingModal({ isOpen, onClose, ride, userType, onSuccess }) {
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    const handleSubmit = async () => {
        if (rating === 0) {
            toast.warning("Please select a rating");
            return;
        }

        if (review.length > 500) {
            toast.warning("Review must be 500 characters or less");
            return;
        }

        try {
            setSubmitting(true);

            const ratingData = {
                rideId: ride.id,
                rating,
                review: review.trim() || null
            };

            if (userType === "USER") {
                await submitUserRating(ride.id, ratingData);
                toast.success("Driver rated successfully!");
            } else {
                await submitDriverRating(ride.id, ratingData);
                toast.success("User rated successfully!");
            }

            // Reset form
            setRating(0);
            setReview("");

            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to submit rating:", error);
            toast.error(error.response?.data?.message || "Failed to submit rating");
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setRating(0);
        setReview("");
        onClose();
    };

    if (!isOpen || !ride) return null;

    const rateeType = userType === "USER" ? "driver" : "passenger";

    return (
        <div className="rating-modal-overlay" onClick={handleClose}>
            <div className="rating-modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={handleClose}>
                    <FiX />
                </button>

                <h3>Rate Your {rateeType === "driver" ? "Driver" : "Passenger"}</h3>
                <p className="modal-subtitle">
                    How was your ride experience?
                </p>

                <div className="rating-section">
                    <label>Rating *</label>
                    <StarRating
                        value={rating}
                        onChange={setRating}
                        readonly={false}
                        size="large"
                    />
                </div>

                <div className="review-section">
                    <label htmlFor="review">
                        Review (Optional)
                        <span className="char-count">{review.length}/500</span>
                    </label>
                    <textarea
                        id="review"
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        placeholder={`Share your experience with this ${rateeType}...`}
                        maxLength={500}
                        rows={4}
                    />
                </div>

                <div className="ride-info">
                    <div className="info-row">
                        <span className="label">From:</span>
                        <span className="value">{ride.pickupAddress || ride.pickupLocation}</span>
                    </div>
                    <div className="info-row">
                        <span className="label">To:</span>
                        <span className="value">{ride.dropAddress || ride.dropLocation}</span>
                    </div>
                </div>

                <div className="modal-actions">
                    <button
                        className="btn-cancel"
                        onClick={handleClose}
                        disabled={submitting}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn-submit"
                        onClick={handleSubmit}
                        disabled={submitting || rating === 0}
                    >
                        {submitting ? "Submitting..." : "Submit Rating"}
                    </button>
                </div>
            </div>
        </div>
    );
}

RatingModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    ride: PropTypes.object,
    userType: PropTypes.oneOf(["USER", "DRIVER"]).isRequired,
    onSuccess: PropTypes.func
};
