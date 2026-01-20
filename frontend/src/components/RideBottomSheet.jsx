import { useRef, useState, useEffect } from "react";
import { calculateFare } from "../utils/fareUtils";
import { FiCreditCard } from "react-icons/fi";

export default function RideBottomSheet({
  pickupAddress,
  dropAddress,
  routeInfo,
  fare,
  submitting,
  onRequestRide,
  vehicleType,
  setVehicleType
}) {
  const [sheetY, setSheetY] = useState(0); // Y translation
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);
  const sheetRef = useRef(null);
  const [priority, setPriority] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("WALLET");
  const [currentState, setCurrentState] = useState("collapsed"); // collapsed, expanded

  // Drag Logic
  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    currentY.current = sheetY; // Start from current transform
    setIsDragging(true);
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const delta = e.touches[0].clientY - startY.current;
    const newY = Math.max(0, currentY.current + delta); // Prevent dragging too far up
    setSheetY(newY);
  };

  const onTouchEnd = (e) => {
    setIsDragging(false);
    const delta = e.changedTouches[0].clientY - startY.current;

    if (delta < -50) {
      // Dragged Up -> Expand
      setSheetY(0);
      setCurrentState("expanded");
    } else if (delta > 50) {
      // Dragged Down -> Collapse
      setSheetY(400); // Collapse down
      setCurrentState("collapsed");
    } else {
      // Snap back to nearest
      if (currentState === "expanded") setSheetY(0);
      else setSheetY(400);
    }
  };

  // Reset on route load to "peeking"
  useEffect(() => {
    if (routeInfo) {
      setSheetY(0); // Show full
      setCurrentState("expanded");
    } else {
      setSheetY(400); // Hide/Peek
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
      className={`fixed bottom-0 left-0 w-full h-[90vh] bg-white rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.15)] z-[1001] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:bottom-6 sm:left-6 sm:w-[400px] sm:h-auto sm:max-h-[85vh] sm:rounded-3xl sm:transform-none sm:opacity-100`}
      style={{
        transform: window.innerWidth < 640 ? `translateY(${sheetY}px)` : 'none',
        transition: isDragging ? 'none' : undefined
      }}
    >
      <div
        className="w-full py-3 flex justify-center items-center cursor-grab shrink-0"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
      </div>

      <div className="px-6 pb-8 overflow-y-auto flex-1 flex flex-col gap-5">
        <h3 className="m-0 text-xl text-slate-800 font-bold">Ride Details</h3>

        <div className="bg-slate-50 p-4 rounded-2xl flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-blue-500" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-semibold uppercase">Pickup</span>
              <span className="text-[0.95rem] text-slate-800 font-medium">{pickupAddress || "Select Pickup..."}</span>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 bg-red-500" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-semibold uppercase">Drop-off</span>
              <span className="text-[0.95rem] text-slate-800 font-medium">{dropAddress || "Select Destination..."}</span>
            </div>
          </div>
        </div>

        {routeInfo && (
          <>
            <span className="text-sm font-semibold text-slate-600 mb-2 block">Choose Vehicle</span>
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
              {["BIKE", "AUTO", "CAR"].map((type) => (
                <div
                  key={type}
                  className={`flex-none w-[110px] min-w-[110px] border-2 rounded-2xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 bg-white text-slate-900 ${vehicleType === type
                      ? 'border-blue-500 bg-blue-50 shadow-[0_4px_12px_rgba(59,130,246,0.15)]'
                      : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  onClick={() => setVehicleType(type)}
                >
                  <div className="text-3xl mb-1 block leading-none">
                    {type === "BIKE" && "🛵"}
                    {type === "AUTO" && "🛺"}
                    {type === "CAR" && "🚗"}
                  </div>
                  <span className={`text-[0.85rem] font-semibold ${vehicleType === type ? 'text-blue-500' : 'text-slate-500'}`}>
                    {type}
                  </span>
                  <span className="text-[1.1rem] font-bold text-slate-900">
                    ₹{calculateFare(routeInfo.distanceKm, type)}
                  </span>
                </div>
              ))}
            </div>

            <span className="text-sm font-semibold text-slate-600 mb-2 block">Ride Options</span>
            <div className="flex gap-3">
              <button
                className={`flex-1 p-3 border rounded-xl font-medium cursor-pointer transition-all duration-200 text-sm ${!priority
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                onClick={() => setPriority(false)}
              >
                Standard
              </button>
              <button
                className={`flex-1 p-3 border rounded-xl font-medium cursor-pointer transition-all duration-200 text-sm ${priority
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                onClick={() => setPriority(true)}
              >
                ⚡ Priority (+20%)
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 p-3 border border-slate-200 rounded-xl text-[0.95rem] outline-none focus:border-blue-500 transition-colors"
                placeholder="Promo Code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button className="px-4 bg-slate-100 border-none rounded-xl font-semibold text-slate-600 cursor-pointer hover:bg-slate-200 transition-colors">
                Apply
              </button>
            </div>

            <div
              className="flex items-center justify-between p-3 px-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors"
              onClick={() => setPaymentMethod(p => p === 'WALLET' ? 'CASH' : 'WALLET')}
            >
              <div className="flex items-center gap-2.5 text-slate-800 font-semibold">
                <FiCreditCard size={20} className="text-slate-500" />
                <span>{paymentMethod === 'WALLET' ? 'Wallet' : 'Cash Payment'}</span>
              </div>
              <span className="text-xs font-bold text-blue-500 uppercase tracking-wide">Change</span>
            </div>

            <button
              className="w-full p-4 border-none bg-slate-900 text-white text-[1.1rem] font-semibold rounded-2xl cursor-pointer shadow-[0_4px_12px_rgba(15,23,42,0.2)] transition-transform active:scale-[0.98] disabled:bg-slate-300 disabled:cursor-not-allowed disabled:shadow-none"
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