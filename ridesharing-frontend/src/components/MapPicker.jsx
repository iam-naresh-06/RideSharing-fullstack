import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from "react-leaflet";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { getRoute } from "../utils/osrm";
import "leaflet/dist/leaflet.css";

const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({ pickup, drop, setPickup, setDrop }) {
  useMapEvents({
    click(e) {
      if (!pickup) setPickup(e.latlng);
      else if (!drop) setDrop(e.latlng);
    },
  });
  return null;
}

export default function MapPicker({
  pickup,
  drop,
  setPickup,
  setDrop,
  setRouteInfo,
  mapLocked,
}) {
  const [routeLine, setRouteLine] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;
    const method = mapLocked ? "disable" : "enable";

    map.dragging[method]();
    map.scrollWheelZoom[method]();
    map.doubleClickZoom[method]();
    map.touchZoom[method]();
  }, [mapLocked]);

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
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <ClickHandler
        pickup={pickup}
        drop={drop}
        setPickup={setPickup}
        setDrop={setDrop}
      />

      {pickup && (
        <Marker
          position={pickup}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (e) => setPickup(e.target.getLatLng()),
          }}
        />
      )}

      {drop && (
        <Marker
          position={drop}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (e) => setDrop(e.target.getLatLng()),
          }}
        />
      )}

      {routeLine.length > 0 && (
        <Polyline positions={routeLine} color="#2563eb" weight={5} />
      )}
    </MapContainer>
  );
}