import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMapEvents,
} from "react-leaflet";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { getRoute } from "../utils/osrm";
import { reverseGeocode } from "../utils/reverseGeocode";
import "leaflet/dist/leaflet.css";
import { useTheme } from "../context/ThemeContext";

const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

/* =========================
   MAP CLICK HANDLER
========================= */
function ClickHandler({
  pickup,
  drop,
  setPickup,
  setDrop,
  setPickupAddress,
  setDropAddress,
}) {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;

      if (!pickup) {
        setPickup(e.latlng);
        const address = await reverseGeocode(lat, lng);
        setPickupAddress(address);
      } else if (!drop) {
        setDrop(e.latlng);
        const address = await reverseGeocode(lat, lng);
        setDropAddress(address);
      }
    },
  });

  return null;
}

/* =========================
   MAP PICKER
========================= */
const carIcon = new L.DivIcon({
  html: `<div style="background-color: #2563eb; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); display: flex; align-items: center; justify-content: center;"><span style="font-size: 14px;">🚗</span></div>`,
  className: "",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function MapPicker({
  pickup,
  drop,
  driverLocation, // <--- New Prop
  setPickup,
  setDrop,
  setPickupAddress,
  setDropAddress,
  setRouteInfo,
  mapLocked,
}) {
  const [routeLine, setRouteLine] = useState([]);
  const mapRef = useRef(null);
  const { theme } = useTheme();

  /* 🔒 Lock / unlock map interactions */
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;
    const method = mapLocked ? "disable" : "enable";

    map.dragging[method]();
    map.scrollWheelZoom[method]();
    map.doubleClickZoom[method]();
    map.touchZoom[method]();
  }, [mapLocked]);

  /* 🧭 Route calculation */
  useEffect(() => {
    let cancelled = false;

    if (pickup && drop) {
      getRoute(pickup, drop).then((route) => {
        if (!cancelled) {
          setRouteLine(route.coordinates);
          setRouteInfo(route);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [pickup, drop, setRouteInfo]);

  return (
    <MapContainer
      center={[13.0827, 80.2707]}
      zoom={13}
      className="map-container"
      whenCreated={(map) => (mapRef.current = map)}
    >
      <TileLayer
        url={
          theme === "dark"
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        }
        attribution={
          theme === "dark"
            ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
      />

      <ClickHandler
        pickup={pickup}
        drop={drop}
        setPickup={setPickup}
        setDrop={setDrop}
        setPickupAddress={setPickupAddress}
        setDropAddress={setDropAddress}
      />

      {pickup && (
        <Marker
          position={pickup}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: async (e) => {
              const pos = e.target.getLatLng();
              setPickup(pos);
              const address = await reverseGeocode(pos.lat, pos.lng);
              setPickupAddress(address);
            },
          }}
        />
      )}

      {drop && (
        <Marker
          position={drop}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: async (e) => {
              const pos = e.target.getLatLng();
              setDrop(pos);
              const address = await reverseGeocode(pos.lat, pos.lng);
              setDropAddress(address);
            },
          }}
        />
      )}

      {/* 🚗 LIVE DRIVER MARKER */}
      {driverLocation && (
        <Marker
          position={driverLocation}
          icon={carIcon}
          zIndexOffset={100} // Ensure on top
        />
      )}

      {routeLine.length > 0 && (
        <Polyline positions={routeLine} color="#2563eb" weight={5} />
      )}
    </MapContainer>
  );
}