const OSRM_SERVERS = [
  "https://router.project-osrm.org/route/v1/driving",
  "https://routing.openstreetmap.de/routed-car/route/v1/driving"
];

export const getRoute = async (pickup, drop) => {
  for (const server of OSRM_SERVERS) {
    try {
      const url = `${server}/${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}?overview=full&geometries=geojson`;

      // 10s timeout per server to be snappier
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) continue; // Try next server

      const data = await response.json();
      if (!data.routes?.length) continue;

      const route = data.routes[0];
      return {
        coordinates: route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
        distanceKm: (route.distance / 1000).toFixed(2),
        durationMin: Math.ceil(route.duration / 60).toFixed(0),
      };
    } catch (error) {
      console.warn(`Routing failed on ${server}`, error);
      // Continue to next server
    }
  }

  // If all servers fail
  return getFallbackRoute(pickup, drop);
};

/**
 * Fallback: Calculate straight line distance
 */
function getFallbackRoute(pickup, drop) {
  const dist = getDistanceFromLatLonInKm(pickup.lat, pickup.lng, drop.lat, drop.lng);

  return {
    coordinates: [pickup, drop], // Straight line
    distanceKm: dist.toFixed(2),
    durationMin: (dist * 3).toFixed(0) // Est: 3 mins per km
  };
}

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}