// utils/fareUtils.js

export const calculateDistanceKm = (pickup, drop) => {
  const R = 6371;
  const dLat = ((drop.lat - pickup.lat) * Math.PI) / 180;
  const dLng = ((drop.lng - pickup.lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((pickup.lat * Math.PI) / 180) *
    Math.cos((drop.lat * Math.PI) / 180) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return +(R * c).toFixed(2);
};

export const calculateFare = (km, vehicleType = "CAR") => {
  let baseFare = 50;
  let perKmRate = 12;

  switch (vehicleType) {
    case "BIKE":
      baseFare = 20;
      perKmRate = 8;
      break;
    case "AUTO":
      baseFare = 30;
      perKmRate = 10;
      break;
    case "CAR":
    default:
      baseFare = 50;
      perKmRate = 15;
      break;
  }

  return Math.ceil(baseFare + km * perKmRate);
};