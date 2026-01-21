import { FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";
import PropTypes from "prop-types";
import "./css/StarRating.css";

export default function StarRating({ value = 0, onChange, readonly = false, size = "medium" }) {
    const stars = [1, 2, 3, 4, 5];

    const handleClick = (rating) => {
        if (!readonly && onChange) {
            onChange(rating);
        }
    };

    const renderStar = (index) => {
        const filled = value >= index;
        const halfFilled = value >= index - 0.5 && value < index;

        if (readonly) {
            // Display mode - show half stars
            if (filled) {
                return <FaStar className="star filled" />;
            } else if (halfFilled) {
                return <FaStarHalfAlt className="star half-filled" />;
            } else {
                return <FaRegStar className="star empty" />;
            }
        } else {
            // Interactive mode - full stars only
            return filled ? (
                <FaStar className="star filled" />
            ) : (
                <FaRegStar className="star empty" />
            );
        }
    };

    return (
        <div className={`star-rating ${size} ${readonly ? "readonly" : "interactive"}`}>
            {stars.map((star) => (
                <span
                    key={star}
                    onClick={() => handleClick(star)}
                    className="star-wrapper"
                >
                    {renderStar(star)}
                </span>
            ))}
        </div>
    );
}

StarRating.propTypes = {
    value: PropTypes.number,
    onChange: PropTypes.func,
    readonly: PropTypes.bool,
    size: PropTypes.oneOf(["small", "medium", "large"])
};
