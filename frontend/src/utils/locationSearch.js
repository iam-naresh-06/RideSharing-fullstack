
const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";

export const searchLocation = async (query) => {
    if (!query || query.length < 3) return [];

    try {
        const params = new URLSearchParams({
            q: query,
            format: "json",
            addressdetails: 1,
            limit: 5,
            countrycodes: "in" // Limit to India for this specific project context, or remove for global
        });

        const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`, {
            headers: {
                "User-Agent": "RideSharingApp/1.0"
            }
        });
        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();

        return data.map(item => ({
            display_name: item.display_name,
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            type: item.type,
            importance: item.importance
        }));
    } catch (error) {
        console.error("Location search error:", error);
        return [];
    }
};

export const reverseGeocode = async (lat, lng) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
            headers: {
                "User-Agent": "RideSharingApp/1.0"
            }
        });
        if (!response.ok) throw new Error("Reverse geocode failed");

        const data = await response.json();
        return {
            display_name: data.display_name,
            lat: parseFloat(data.lat),
            lng: parseFloat(data.lon),
            address: data.address
        };
    } catch (error) {
        console.error("Reverse geocode error:", error);
        return null;
    }
};
