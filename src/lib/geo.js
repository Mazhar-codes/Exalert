/*
 * Distance/ETA estimator with zero external APIs — a small set of seeded
 * locations (real approximate coordinates) plus a haversine straight-line
 * distance and a fixed average-speed ETA. Swap for Google/Mapbox/OSRM
 * once the backend exists; the seam is this one file.
 */

export const LOCATIONS = [
  { id: "garden-city", label: "Garden City Cemetery, Karachi", lat: 24.9265, lng: 67.0822 },
  { id: "jinnah-hospital-khi", label: "Jinnah Postgraduate Medical Centre, Karachi", lat: 24.8663, lng: 67.0611 },
  { id: "eternal-rest", label: "Eternal Rest Memorial Park, Lahore", lat: 31.4504, lng: 74.3436 },
  { id: "services-hospital-lhr", label: "Services Hospital, Lahore", lat: 31.5546, lng: 74.3213 },
  { id: "hillside", label: "Hillside Graveyard, Islamabad", lat: 33.6739, lng: 73.0713 },
  { id: "pims-isb", label: "PIMS Hospital, Islamabad", lat: 33.7104, lng: 73.0551 },
  { id: "riverside", label: "Riverside Burial Grounds, Mirpur, AJK", lat: 33.1483, lng: 73.7517 },
];

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/*
 * Straight-line distance underestimates real road distance, so we apply a
 * fixed detour factor to approximate driving distance, then derive an ETA
 * at an assumed average city driving speed.
 */
const ROAD_DETOUR_FACTOR = 1.3;

export function estimateTrip(fromId, toId, avgSpeedKmh = 40) {
  const from = LOCATIONS.find((l) => l.id === fromId);
  const to = LOCATIONS.find((l) => l.id === toId);
  if (!from || !to) return null;
  const straightKm = haversineKm(from, to);
  const roadKm = straightKm * ROAD_DETOUR_FACTOR;
  const etaMin = Math.round((roadKm / avgSpeedKmh) * 60);
  return { km: Math.round(roadKm * 10) / 10, etaMin };
}
