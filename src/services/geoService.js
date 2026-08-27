import { env } from "../config/env.js";
import { cache, TTL } from "../config/cache.js";
import { createHttpClient } from "../utils/httpClient.js";
import { AppError } from "../utils/asyncHandler.js";

const nominatim = createHttpClient("https://nominatim.openstreetmap.org", {
  timeout: 8000,
  headers: { "User-Agent": env.geocoderUserAgent },
});

function mapPlace(item) {
  const address = item.address || {};
  return {
    latitude: Number(item.lat),
    longitude: Number(item.lon),
    city:
      address.city ||
      address.town ||
      address.village ||
      address.municipality ||
      address.county ||
      item.name ||
      "",
    country: address.country || "",
    countryCode: (address.country_code || "").toUpperCase(),
    displayName: item.display_name,
    timezone: null,
    source: "manual",
  };
}

export async function reverseGeocode(latitude, longitude) {
  const key = `geo:rev:${Number(latitude).toFixed(3)}:${Number(longitude).toFixed(3)}`;
  return cache.wrap(key, TTL.day, async () => {
    const { data } = await nominatim.get("/reverse", {
      params: { lat: latitude, lon: longitude, format: "jsonv2", zoom: 10, addressdetails: 1 },
    });
    if (!data) throw new AppError("Could not resolve that location.", 404, "GEO_NOT_FOUND");
    return { ...mapPlace(data), source: "geo" };
  });
}

export async function searchPlaces(query) {
  const q = String(query || "").trim();
  if (q.length < 2) return [];
  const key = `geo:search:${q.toLowerCase()}`;
  return cache.wrap(key, TTL.hour, async () => {
    const { data } = await nominatim.get("/search", {
      params: { q, format: "jsonv2", addressdetails: 1, limit: 8 },
    });
    return (data || []).map(mapPlace);
  });
}

export function guestDefaultLocation() {
  return {
    latitude: 23.8103,
    longitude: 90.4125,
    city: "Dhaka",
    country: "Bangladesh",
    countryCode: "BD",
    timezone: "Asia/Dhaka",
    source: "manual",
  };
}
