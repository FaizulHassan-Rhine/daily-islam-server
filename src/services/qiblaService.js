import { KAABA } from "../constants/islam.js";

function toRad(d) {
  return (d * Math.PI) / 180;
}

function toDeg(r) {
  return (r * 180) / Math.PI;
}

export function qiblaFrom(latitude, longitude) {
  const lat1 = toRad(Number(latitude));
  const lat2 = toRad(KAABA.latitude);
  const dLon = toRad(KAABA.longitude - Number(longitude));
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const distanceKm = haversineKm(latitude, longitude, KAABA.latitude, KAABA.longitude);
  return {
    bearing,
    distanceKm,
    kaaba: KAABA,
    compassNote:
      "Compass heading requires device orientation permission. If unavailable, face the bearing shown here.",
  };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
