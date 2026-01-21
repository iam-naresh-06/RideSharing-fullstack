import StarRating from "./StarRating";
import PropTypes from "prop-types";
import "./css/RatingDisplay.css";

export default function RatingDisplay({ rating = 0, totalRatings = 0, size = "medium", showCount = true }) {
    const displayRating = rating || 0;
    const count = totalRatings || 0;

    return (
        <div className={`rating-display ${size}`}>
            <StarRating value={displayRating} readonly={true} size={size} />
            {showCount && (
                <span className="rating-text">
                    {displayRating > 0 ? (
                        <>
                            <span className="rating-value">{displayRating.toFixed(1)}</span>
                            <span className="rating-count">({count})</span>
                        </>
                    ) : (
                        <span className="no-rating">No ratings yet</span>
                    )}
                </span>
            )}
        </div>
    );
}

RatingDisplay.propTypes = {
    rating: PropTypes.number,
    totalRatings: PropTypes.number,
    size: PropTypes.oneOf(["small", "medium", "large"]),
    showCount: PropTypes.bool
};
