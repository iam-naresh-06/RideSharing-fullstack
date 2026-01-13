import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import L from "leaflet";
import { interpolatePosition } from "../utils/interpolate";
import { getDriverLocation } from "../api/userRideApi";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function UserRideTracker({ ride }) {
  const [driverPos, setDriverPos] = useState(null);
  const lastPosRef = useRef(null);

  const pickup = ride.pickupLocation.split(",").map(Number);
  const drop = ride.dropLocation.split(",").map(Number);

  useEffect(() => {
    if (!ride?.id) return;

    const interval = setInterval(async () => {
      const loc = await getDriverLocation(ride.id);
      if (!loc) return;

      const nextPos = [loc.latitude, loc.longitude];

      if (!lastPosRef.current) {
        lastPosRef.current = nextPos;
        setDriverPos(nextPos);
        return;
      }

      // 🔥 Animate movement
      const frames = interpolatePosition(
        lastPosRef.current,
        nextPos,
        20
      );

      frames.forEach((pos, i) => {
        setTimeout(() => setDriverPos(pos), i * 50);
      });

      lastPosRef.current = nextPos;
    }, 5000);

    return () => clearInterval(interval);
  }, [ride.id]);

  if (!pickup || !drop) return null;

  return (
    <MapContainer center={pickup} zoom={13} className="map-container">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <Marker position={pickup} icon={markerIcon} />
      <Marker position={drop} icon={markerIcon} />

      {driverPos && <Marker position={driverPos} icon={markerIcon} />}

      {driverPos && (
        <Polyline positions={[driverPos, pickup, drop]} />
      )}
    </MapContainer>
  );
}