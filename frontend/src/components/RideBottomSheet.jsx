import { useRef, useState, useEffect } from "react";
import { calculateFare } from "../utils/fareUtils";
import { FiCreditCard } from "react-icons/fi";
import "./css/rideBottomSheet.css";

export default function RideBottomSheet({
  pickupAddress,
  dropAddress,
  routeInfo,
  fare,
  submitting,
  onRequestRide,
  vehicleType,
  setVehicleType,
  onOpen,
  onClose,
  onDragStart,
  onDragEnd
}) {
  const [sheetY, setSheetY] = useState(0); // Y translation
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);
  const sheetRef = useRef(null);
  const [sheetHeight, setSheetHeight] = useState(window.innerHeight * 0.5); // Default estimate

  // Measure sheet height on mount/update
  useEffect(() => {
    if (sheetRef.current) {
      setSheetHeight(sheetRef.current.offsetHeight);
    }
  }, [routeInfo, vehicleType]); // Re-measure when content changes

  const [priority, setPriority] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("WALLET");
  const [currentState, setCurrentState] = useState("expanded"); // collapsed, expanded

  // Drag Logic
  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    currentY.current = sheetY; // Start from current transform
    setIsDragging(true);
    if (onDragStart) onDragStart();
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const delta = e.touches[0].clientY - startY.current;

    // Calculate potential new Y
    // 0 is fully expanded (top)
    // Positive value moves down
    const newY = Math.max(0, currentY.current + delta);
    setSheetY(newY);
  };

  const onTouchEnd = (e) => {
    setIsDragging(false);
    if (onDragEnd) onDragEnd(); // Notify parent

    const delta = e.changedTouches[0].clientY - startY.current;
    const threshold = 50;

    // Defined Snap Points
    const EXPANDED_Y = 0;
    const COLLAPSED_Y = sheetHeight - 120; // Keep ~120px visible (Header + Route Preview)

    if (Math.abs(delta) < 5) return; // Ignore taps

    // Helper to set state and notify parent
    const expand = () => {
      setSheetY(EXPANDED_Y);
      setCurrentState("expanded");
      if (onOpen) onOpen();
    };

    const collapse = () => {
      setSheetY(COLLAPSED_Y);
      setCurrentState("collapsed");
      if (onClose) onClose();
    };

    if (delta < -threshold) {
      expand();
    } else if (delta > threshold) {
      collapse();
    } else {
      // Snap to nearest
      const distToExpanded = Math.abs(sheetY - EXPANDED_Y);
      const distToCollapsed = Math.abs(sheetY - COLLAPSED_Y);

      if (distToExpanded < distToCollapsed) {
        expand();
      } else {
        collapse();
      }
    }
  };

  // Reset on route load to "expanded"
  useEffect(() => {
    if (routeInfo) {
      setSheetY(0); // Show full
      setCurrentState("expanded");
      if (onOpen) onOpen();
    } else {
      // Initial state without route (e.g. just waiting)
      // Maybe collapsed?
      setSheetY(0);
    }
  }, [routeInfo]);

  const getFinalFare = () => {
    if (!routeInfo) return 0;
    let base = calculateFare(routeInfo.distanceKm, vehicleType);
    if (priority) base *= 1.2; // 20% extra
    return Math.round(base);
  };

  return (
    <div
      ref={sheetRef}
      className="ride-bottom-sheet"
      style={{
        transform: window.innerWidth < 640 ? `translateY(${sheetY}px)` : 'none',
        transition: isDragging ? 'none' : undefined
      }}
    >
      {/* HANDLE BAR */}
      <div
        className="sheet-handle-bar"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="sheet-handle" />
      </div>

      <div className="sheet-content">
        <h3 className="sheet-title">Ride Details</h3>

        {/* ROUTE VISUALIZATION */}
        <div className="route-card">
          {/* Dashed line connecting dots */}
          <div className="route-line" />

          {/* PICKUP */}
          <div className="route-point">
            <div className="dot-pickup" />
            <div className="address-info">
              <span className="label-xs">Pickup</span>
              <span className="address-text">{pickupAddress || "Select Pickup..."}</span>
            </div>
          </div>

          {/* DROP */}
          <div className="route-point">
            <div className="dot-drop" />
            <div className="address-info">
              <span className="label-xs">Drop-off</span>
              <span className="address-text">{dropAddress || "Select Destination..."}</span>
            </div>
          </div>
        </div>

        {routeInfo && (
          <>
            {/* VEHICLE SELECTION */}
            <div>
              <span className="section-label">Choose Vehicle</span>
              <div className="vehicle-list">
                {["BIKE", "AUTO", "CAR"].map((type) => (
                  <div
                    key={type}
                    className={`vehicle-card ${vehicleType === type ? 'selected' : ''}`}
                    onClick={() => setVehicleType(type)}
                  >
                    <div className="vehicle-icon">
                      {type === "BIKE" && "🛵"}
                      {type === "AUTO" && "🛺"}
                      {type === "CAR" && "🚗"}
                    </div>
                    <span className="vehicle-name">{type}</span>
                    <span className="vehicle-price">
                      ₹{calculateFare(routeInfo.distanceKm, type)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIDE OPTIONS */}
            <div>
              <span className="section-label">Ride Options</span>
              <div className="options-row">
                <button
                  className={`option-btn ${!priority ? 'active' : ''}`}
                  onClick={() => setPriority(false)}
                >
                  Standard
                </button>
                <button
                  className={`option-btn ${priority ? 'active' : ''}`}
                  onClick={() => setPriority(true)}
                >
                  ⚡ Priority (+20%)
                </button>
              </div>
            </div>

            {/* PROMO CODE */}
            <div className="input-row">
              <input
                type="text"
                className="sheet-input"
                placeholder="Promo Code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button className="apply-btn">
                Apply
              </button>
            </div>

            {/* PAYMENT METHOD */}
            <div
              className="payment-toggle"
              onClick={() => setPaymentMethod(p => p === 'WALLET' ? 'CASH' : 'WALLET')}
            >
              <div className="payment-info">
                <FiCreditCard size={20} style={{ color: "var(--text-secondary)" }} />
                <span>{paymentMethod === 'WALLET' ? 'Wallet' : 'Cash Payment'}</span>
              </div>
              <span className="change-link">Change</span>
            </div>

            {/* CONFIRM BUTTON */}
            <button
              className="confirm-btn"
              disabled={submitting}
              onClick={() => onRequestRide({ ...routeInfo, fare: getFinalFare(), vehicleType })}
            >
              {submitting ? "Requesting..." : `Confirm Ride • ₹${getFinalFare()}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}