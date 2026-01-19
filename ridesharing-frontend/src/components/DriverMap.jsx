import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./css/driverMap.css";
const carIcon = new L.DivIcon({
  html: `<div class="driver-marker"></div>`,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function AutoCenter({ position, active }) {
  const map = useMap();

  useEffect(() => {
    if (active && position && position.length === 2 && !isNaN(position[0])) {
      // Small timeout to ensure map is ready/rendered
      const timer = setTimeout(() => {
        map.flyTo(position, map.getZoom(), {
          duration: 0.6,
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [position, active, map]);

  return null;
}

export default function DriverMap({
  driverLocation,
  route,
  followDriver = true,
}) {
  const lastPos = useRef(null);

  return (
    <MapContainer
      center={driverLocation}
      zoom={15}
      className="driver-map"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {route?.length > 0 && (
        <Polyline positions={route} color="#2563eb" weight={5} />
      )}

      {driverLocation && (
        <Marker
          position={driverLocation}
          icon={carIcon}
        />
      )}

      <AutoCenter position={driverLocation} active={followDriver} />
    </MapContainer>
  );
}