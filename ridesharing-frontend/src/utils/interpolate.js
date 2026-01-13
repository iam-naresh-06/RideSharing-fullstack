export const interpolatePosition = (from, to, steps = 20) => {
  const latStep = (to[0] - from[0]) / steps;
  const lngStep = (to[1] - from[1]) / steps;

  return Array.from({ length: steps }, (_, i) => [
    from[0] + latStep * (i + 1),
    from[1] + lngStep * (i + 1),
  ]);
};