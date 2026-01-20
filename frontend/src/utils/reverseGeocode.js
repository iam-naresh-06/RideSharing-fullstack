export async function reverseGeocode(lat, lon) {
  const res = await fetch(
    `http://localhost:8080/api/geocode/reverse?lat=${lat}&lon=${lon}`
  );

  if (!res.ok) {
    throw new Error("Reverse geocoding failed");
  }

  const data = await res.json();

  return data.display_name || "";
}