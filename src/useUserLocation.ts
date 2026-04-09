import { useEffect, useState } from "react";

const STORAGE_KEY = "user-location";
const CACHE_MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

interface UserLocation {
  lat: number;
  lng: number;
}

interface CachedLocation {
  lat: number;
  lng: number;
  timestamp: number;
}

function loadCached(): UserLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "lat" in parsed &&
      "lng" in parsed &&
      typeof (parsed as CachedLocation).lat === "number" &&
      typeof (parsed as CachedLocation).lng === "number"
    ) {
      const cached = parsed as CachedLocation;
      if (
        typeof cached.timestamp === "number" &&
        Date.now() - cached.timestamp < CACHE_MAX_AGE_MS
      ) {
        return { lat: cached.lat, lng: cached.lng };
      }
      // Cache expired — clear it
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore corrupt data
  }
  return null;
}

export function useUserLocation(): UserLocation | null {
  const [location, setLocation] = useState<UserLocation | null>(loadCached);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(loc);
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...loc, timestamp: Date.now() }),
          );
        } catch {
          // Storage full or unavailable — ignore
        }
      },
      () => {
        // Permission denied or error — continue without user marker
      },
    );
  }, []);

  return location;
}
