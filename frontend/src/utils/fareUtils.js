// utils/fareUtils.js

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