import weatherSnapshot from "./snapshots/weather.json";
import { fetchWithFallback } from "./fetcher";
import type { DataEnvelope, WeatherStation } from "./types";
import { DMC_STATION_GEO, haversineKm } from "../utils/geo";
import { slugify } from "../utils/slug";

interface RawBoostrWeather {
  code: string;
  city: string;
  updated_at: string;
  temperature: number | string;
  condition: string;
  humidity: number | string;
}

const BOOSTR_WEATHER_URL = "https://api.boostr.cl/weather.json";

function normalizeStation(raw: RawBoostrWeather): WeatherStation {
  const code = String(raw.code || "").trim().toUpperCase();
  const geo = DMC_STATION_GEO[code] ?? {
    lat: -33.445,
    lon: -70.6828,
    region: "Chile",
    macroZone: "Zona Central" as const,
  };

  const city = geo.normalizedCity ?? String(raw.city || code).trim();
  const slug = slugify(city);

  return {
    code,
    city,
    slug,
    updatedAt: String(raw.updated_at || "00:00:00"),
    temperature: Number(raw.temperature ?? 0),
    condition: String(raw.condition || "Sin reporte").trim(),
    humidity: Number(raw.humidity ?? 0),
    lat: geo.lat,
    lon: geo.lon,
    region: geo.region,
    macroZone: geo.macroZone,
  };
}

const fallbackStations: WeatherStation[] = (weatherSnapshot.data as RawBoostrWeather[])
  .map(normalizeStation)
  .sort((a, b) => b.lat - a.lat); // North to South

export function getSnapshotWeatherStations(): WeatherStation[] {
  return fallbackStations;
}

export async function getWeatherStations(): Promise<DataEnvelope<WeatherStation[]>> {
  return fetchWithFallback<{ data: RawBoostrWeather[] }, WeatherStation[]>({
    url: BOOSTR_WEATHER_URL,
    revalidate: 1800,
    sourceName: "Dirección Meteorológica de Chile (DMC vía Boostr)",
    sourceUrl: "https://www.meteochile.gob.cl",
    validate: (raw): raw is { data: RawBoostrWeather[] } =>
      Boolean(
        raw &&
          typeof raw === "object" &&
          Array.isArray((raw as { data?: unknown }).data) &&
          (raw as { data: unknown[] }).data.length >= 20
      ),
    transform: (raw) => raw.data.map(normalizeStation).sort((a, b) => b.lat - a.lat),
    fallbackData: fallbackStations,
    fallbackFetchedAt: weatherSnapshot.fetchedAt,
  });
}

export function findNearestWeatherStation(
  stations: WeatherStation[],
  lat: number,
  lon: number
): { station: WeatherStation; distanceKm: number } {
  let best = stations[0];
  let bestDist = Number.POSITIVE_INFINITY;

  for (const s of stations) {
    const dist = haversineKm(lat, lon, s.lat, s.lon);
    if (dist < bestDist) {
      bestDist = dist;
      best = s;
    }
  }

  return { station: best, distanceKm: bestDist };
}
