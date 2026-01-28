import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { getAllDrivers } from "../../api/adminApi";

// --- CUSTOM ICONS ---
const createIcon = (color) =>
    new L.DivIcon({
        html: `<div style="
      background-color: ${color};
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <span style="font-size: 14px;">🚗</span>
    </div>`,
        className: "",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
    });

const activeIcon = createIcon("#10b981"); // Green
const busyIcon = createIcon("#f59e0b");   // Orange
const offlineIcon = createIcon("#94a3b8"); // Grey

export default function AdminMap() {
    const [drivers, setDrivers] = useState([]);

    useEffect(() => {
        loadDrivers();
        const interval = setInterval(loadDrivers, 10000); // Refresh every 10s
        return () => clearInterval(interval);
    }, []);

    const loadDrivers = async () => {
        try {
            const data = await getAllDrivers();
            // Filter only drivers with valid location
            const validDrivers = data.filter(d => d.latitude && d.longitude && d.latitude !== 0 && d.longitude !== 0);
            setDrivers(validDrivers);
        } catch (err) {
            console.error("Failed to load map drivers", err);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-1 shadow-sm border border-slate-200 dark:border-slate-700 h-[400px] overflow-hidden relative z-0">
            <MapContainer
                center={[13.0827, 80.2707]} // Default Chennai
                zoom={12}
                className="h-full w-full rounded-lg"
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                />

                {drivers.map((driver) => (
                    <Marker
                        key={driver.id}
                        position={[driver.latitude, driver.longitude]}
                        icon={
                            driver.availability === "AVAILABLE" ? activeIcon :
                                driver.availability === "ON_TRIP" ? busyIcon : offlineIcon
                        }
                    >
                        <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                            <div className="text-xs font-bold text-slate-800">
                                {driver.name} ({driver.vehicleNumber})
                                <div className="font-normal text-slate-500">{driver.availability}</div>
                            </div>
                        </Tooltip>
                    </Marker>
                ))}
            </MapContainer>

            {/* LEGEND */}
            <div className="absolute bottom-4 right-4 z-[400] bg-white/90 dark:bg-slate-900/90 backdrop-blur p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs shadow-lg">
                <div className="font-bold mb-2 text-slate-700 dark:text-slate-300">Live Drivers</div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-slate-600 dark:text-slate-400">Available</span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span className="text-slate-600 dark:text-slate-400">On Trip</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                    <span className="text-slate-600 dark:text-slate-400">Offline</span>
                </div>
            </div>
        </div>
    );
}
