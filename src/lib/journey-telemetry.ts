// Pure mathematical telemetry & corridor calculations (Isomorphic - Safe for browser and server)

export interface LatLng {
  lat: number;
  lng: number;
}

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

/**
 * Cross-track distance: Perpendicular distance from point (lat, lng) to great circle corridor (start -> dest)
 */
export function calculateCorridorDeviation(
  pointLat: number,
  pointLng: number,
  startLat: number,
  startLng: number,
  destLat: number,
  destLng: number,
): number {
  const R = 6371; // km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const d13 = calculateHaversineDistance(startLat, startLng, pointLat, pointLng) / R;
  if (d13 === 0) return 0;

  // Bearing from start to dest
  const y = Math.sin(toRad(destLng - startLng)) * Math.cos(toRad(destLat));
  const x =
    Math.cos(toRad(startLat)) * Math.sin(toRad(destLat)) -
    Math.sin(toRad(startLat)) * Math.cos(toRad(destLat)) * Math.cos(toRad(destLng - startLng));
  const θ12 = Math.atan2(y, x);

  // Bearing from start to current point
  const y3 = Math.sin(toRad(pointLng - startLng)) * Math.cos(toRad(pointLat));
  const x3 =
    Math.cos(toRad(startLat)) * Math.sin(toRad(pointLat)) -
    Math.sin(toRad(startLat)) * Math.cos(toRad(pointLat)) * Math.cos(toRad(pointLng - startLng));
  const θ13 = Math.atan2(y3, x3);

  const dxt = Math.asin(Math.sin(d13) * Math.sin(θ13 - θ12));
  return Number(Math.abs(dxt * R).toFixed(2));
}

export function detectProlongedStop(
  prevLat: number | null,
  prevLng: number | null,
  lastPingTime: Date | null,
  currLat: number,
  currLng: number,
  currTime: Date = new Date(),
  stopThresholdMinutes: number = 10,
): boolean {
  if (!prevLat || !prevLng || !lastPingTime) return false;
  const movedKm = calculateHaversineDistance(prevLat, prevLng, currLat, currLng);
  const diffMinutes = (currTime.getTime() - lastPingTime.getTime()) / (1000 * 60);

  // If user hasn't moved more than 50 meters (0.05 km) in more than threshold minutes
  return movedKm < 0.05 && diffMinutes >= stopThresholdMinutes;
}
