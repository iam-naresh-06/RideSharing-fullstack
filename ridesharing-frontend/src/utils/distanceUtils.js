
export const calculateDistanceKm = (pickup, drop) => {
    const R = 6371;
    const toRad = (value) => (value * Math.PI) / 180;

    const dLat = toRad(drop.lat - pickup.lat);
    const dLng = toRad(drop.lng - pickup.lng);

    const a =
        Math.sin(dLat / 2) * 2 +
        Math.cos(toRad(pickup.lat)) *
            Math.cos(toRad(drop.lat)) *
            Math.sin(dLng / 2) ** 2;

    return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2);
}