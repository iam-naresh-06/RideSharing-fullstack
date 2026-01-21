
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

        const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`);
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
