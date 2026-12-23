import { API_BASE_URL } from "../config";

export async function reverseGeocode(lat, lon) {
  const res = await fetch(
    `${API_BASE_URL}/api/geocode/reverse?lat=${lat}&lon=${lon}`
  );

  if (!res.ok) {
    throw new Error("Reverse geocoding failed");
  }

  const data = await res.json();

  return data.display_name || "";
}