
export const estimateETA = (distanceKm) => {
    const avgSpeed = 30;
    const minutes = Math.ceil((distanceKm / avgSpeed) * 60);
    return Math.max(minutes, 1);
};