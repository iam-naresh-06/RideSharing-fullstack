import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import { getRoute } from "../utils/osrm";
import "leaflet/dist/leaflet.css";
import "./css/driverMap.css";

const carIcon = new L.DivIcon({
  html: `<div class="driver-marker"></div>`,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const pickupIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function AutoCenter({ position, active }) {
  const map = useMap();

  useEffect(() => {
    if (active && position && position.length === 2 && !isNaN(position[0])) {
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
  pickup,
  drop,
  followDriver = true,
}) {
  const [routeLine, setRouteLine] = useState([]);

  useEffect(() => {
    if (pickup && drop) {
      // Fetch road route
      getRoute(pickup, drop).then(route => {
        setRouteLine(route.coordinates);
      }).catch(err => console.error("Driver map route error:", err));
    } else {
      setRouteLine([]);
    }
  }, [pickup, drop]);

  return (
    <MapContainer
      center={driverLocation || [13.0827, 80.2707]}
      zoom={15}
      className="driver-map"
      zoomControl={false}
    >
      <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />

      {/* ROUTE LINE (Road) */}
      {routeLine.length > 0 && (
        <Polyline positions={routeLine} color="#2563eb" weight={5} />
      )}

      {/* MARKERS */}
      {pickup && <Marker position={pickup} icon={pickupIcon} />}
      {drop && <Marker position={drop} icon={pickupIcon} />}

      {/* DRIVER POSITION */}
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