import earthquakesSnapshot from "./snapshots/earthquakes.json";
import { fetchWithFallback } from "./fetcher";
import type { DataEnvelope, EarthquakeItem } from "./types";
import { haversineKm } from "../utils/geo";
import { slugify } from "../utils/slug";

interface RawBoostrQuake {
  date: string;
  hour: string;
  place: string;
  magnitude: string | number;
  depth: string | number;
  latitude?: string | number;
  longitude?: string | number;
  image?: string;
  info?: string;
}

interface RawGaelQuake {
  Fecha: string;
  Profundidad: string;
  Magnitud: string;
  RefGeografica: string;
}

interface RawUsgsFeature {
  id: string;
  properties: {
    mag?: number;
    place?: string;
    time?: number;
    url?: string;
    tsunami?: number;
    magType?: string;
  };
  geometry: {
    coordinates: [number, number, number];
  };
}

interface SnapshotUsgsItem {
  id: string;
  mag: number;
  place: string;
  time: number;
  url: string;
  tsunami: number;
  magType: string;
  lon: number;
  lat: number;
  depth: number;
}

const BOOSTR_CSN_URL = "https://api.boostr.cl/earthquakes/recent.json";
const GAEL_CSN_URL = "https://api.gael.cloud/general/public/sismos";
const USGS_CHILE_URL =
  "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=-56&maxlatitude=-17&minlongitude=-76&maxlongitude=-66&limit=60&minmagnitude=2.5";

export function classifyMacroRegion(lat: number | null, place: string): string {
  if (lat !== null && Number.isFinite(lat)) {
    if (lat >= -26.0) return "Norte Grande";
    if (lat >= -32.2) return "Norte Chico";
    if (lat >= -36.2) return "Zona Central";
    if (lat >= -43.5) return "Zona Sur";
    return "Zona Austral";
  }
  const lower = place.toLowerCase();
  if (/arica|iquique|antofagasta|calama|atacama|tocopilla|ollagüe|camina|putre|pisagua/.test(lower)) {
    return "Norte Grande";
  }
  if (/copiapo|copiapó|serena|coquimbo|ovalle|vallenar|illapel|los vilos|punitaqui|pichidangui/.test(lower)) {
    return "Norte Chico";
  }
  if (/santiago|valparaiso|valparaíso|rancagua|talca|curico|curicó|san antonio|pichilemu|constitucion|melipilla|los andes/.test(lower)) {
    return "Zona Central";
  }
  if (/concepcion|concepción|temuco|valdivia|osorno|puerto montt|chillan|chillán|lebu|cobquecura|angol|castro/.test(lower)) {
    return "Zona Sur";
  }
  return "Chile";
}

function parseDepthKm(raw: string | number): number {
  const num = Number.parseFloat(String(raw).replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(num) ? Math.round(num) : 0;
}

function parseNumberOrNull(raw: string | number | undefined): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const num = Number.parseFloat(String(raw).replace(",", "."));
  return Number.isFinite(num) ? num : null;
}

function normalizeBoostrQuake(item: RawBoostrQuake): EarthquakeItem {
  const dateStr = String(item.date || "").trim();
  const timeStr = String(item.hour || "00:00:00").trim();
  const mag = Number.parseFloat(String(item.magnitude).replace(",", ".")) || 0;
  const depthKm = parseDepthKm(item.depth);
  const lat = parseNumberOrNull(item.latitude);
  const lon = parseNumberOrNull(item.longitude);
  const place = String(item.place || "Chile").trim();

  // Extract numeric CSN report id from info URL if present for deterministic stable URLs
  const match = String(item.info ?? "").match(/(\d{5,8})\.html/);
  const id = match
    ? `csn-${match[1]}`
    : `csn-${dateStr.replace(/-/g, "")}-${timeStr.replace(/:/g, "")}-${slugify(place).slice(0, 18)}`;

  // CSN Boostr timestamps are Chile local time (-03:00 in summer, -04:00 in winter)
  const occurredAt = dateStr ? `${dateStr}T${timeStr}-03:00` : new Date().toISOString();

  return {
    id,
    source: "CSN",
    occurredAt,
    dateChile: dateStr,
    timeChile: timeStr,
    place,
    magnitude: Number(mag.toFixed(1)),
    magType: "ML",
    depthKm,
    latitude: lat,
    longitude: lon,
    infoUrl: item.info && item.info.startsWith("http") ? item.info : "https://www.sismologia.cl",
    imageUrl: item.image && item.image.startsWith("http") ? item.image : undefined,
    macroRegion: classifyMacroRegion(lat, place),
  };
}

function normalizeUsgsItem(item: SnapshotUsgsItem): EarthquakeItem {
  const dt = new Date(item.time);
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(dt);
  const dateChile = `${dateParts.find((p) => p.type === "year")?.value ?? "2026"}-${
    dateParts.find((p) => p.type === "month")?.value ?? "12"
  }-${dateParts.find((p) => p.type === "day")?.value ?? "30"}`;

  const timeChile = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(dt);

  const place = item.place.replace(/, Chile$/i, " (Chile)");

  return {
    id: `usgs-${item.id}`,
    source: "USGS",
    occurredAt: dt.toISOString(),
    dateChile,
    timeChile,
    place,
    magnitude: Number(item.mag.toFixed(1)),
    magType: (item.magType || "mb").toUpperCase(),
    depthKm: Math.round(item.depth),
    latitude: Number(item.lat.toFixed(3)),
    longitude: Number(item.lon.toFixed(3)),
    infoUrl: item.url || "https://earthquake.usgs.gov",
    tsunamiFlag: item.tsunami,
    macroRegion: classifyMacroRegion(item.lat, place),
  };
}

function mergeAndDeduplicate(csn: EarthquakeItem[], usgs: EarthquakeItem[]): EarthquakeItem[] {
  const combined: EarthquakeItem[] = [...csn];

  for (const u of usgs) {
    const uTime = new Date(u.occurredAt).getTime();
    const isDuplicate = csn.some((c) => {
      const cTime = new Date(c.occurredAt).getTime();
      const closeInTime = Math.abs(uTime - cTime) < 120_000;
      const closeInMag = Math.abs(u.magnitude - c.magnitude) <= 0.7;
      if (closeInTime && closeInMag) return true;
      if (
        closeInTime &&
        u.latitude !== null &&
        u.longitude !== null &&
        c.latitude !== null &&
        c.longitude !== null
      ) {
        return haversineKm(u.latitude, u.longitude, c.latitude, c.longitude) < 120;
      }
      return false;
    });
    if (!isDuplicate) {
      combined.push(u);
    }
  }

  return combined.sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
}

const fallbackCsnList: EarthquakeItem[] = (earthquakesSnapshot.csn as RawBoostrQuake[]).map(
  normalizeBoostrQuake
);
const fallbackUsgsList: EarthquakeItem[] = (earthquakesSnapshot.usgs as SnapshotUsgsItem[]).map(
  normalizeUsgsItem
);

export function getSnapshotEarthquakes(): EarthquakeItem[] {
  return mergeAndDeduplicate(fallbackCsnList, fallbackUsgsList);
}

export async function getEarthquakes(): Promise<DataEnvelope<EarthquakeItem[]>> {
  const [csnRes, usgsRes] = await Promise.all([
    fetchWithFallback<{ data: RawBoostrQuake[] }, EarthquakeItem[]>({
      url: BOOSTR_CSN_URL,
      secondaryUrl: GAEL_CSN_URL,
      revalidate: 300,
      sourceName: "Centro Sismológico Nacional (CSN U. de Chile vía Boostr)",
      sourceUrl: "https://www.sismologia.cl",
      validate: (raw): raw is { data: RawBoostrQuake[] } =>
        Boolean(raw && typeof raw === "object" && Array.isArray((raw as { data?: unknown }).data) && (raw as { data: unknown[] }).data.length > 0),
      transform: (raw) => raw.data.map(normalizeBoostrQuake),
      validateSecondary: (raw) => Array.isArray(raw) && raw.length > 0,
      transformSecondary: (raw) =>
        (raw as RawGaelQuake[]).map((g) => {
          const [date = "", hour = "00:00:00"] = String(g.Fecha || "").split(" ");
          return normalizeBoostrQuake({
            date,
            hour,
            place: g.RefGeografica,
            magnitude: g.Magnitud,
            depth: g.Profundidad,
          });
        }),
      fallbackData: fallbackCsnList,
      fallbackFetchedAt: earthquakesSnapshot.fetchedAt,
    }),
    fetchWithFallback<{ features: RawUsgsFeature[] }, EarthquakeItem[]>({
      url: USGS_CHILE_URL,
      revalidate: 300,
      sourceName: "USGS Earthquake Hazards Program (Chile)",
      sourceUrl: "https://earthquake.usgs.gov",
      validate: (raw): raw is { features: RawUsgsFeature[] } =>
        Boolean(raw && typeof raw === "object" && Array.isArray((raw as { features?: unknown }).features) && (raw as { features: unknown[] }).features.length > 0),
      transform: (raw) =>
        raw.features.map((f) =>
          normalizeUsgsItem({
            id: f.id,
            mag: Number(f.properties.mag ?? 0),
            place: String(f.properties.place ?? "Chile"),
            time: Number(f.properties.time ?? Date.now()),
            url: String(f.properties.url ?? "https://earthquake.usgs.gov"),
            tsunami: Number(f.properties.tsunami ?? 0),
            magType: String(f.properties.magType ?? "mb"),
            lon: Number(f.geometry.coordinates[0] ?? -70.66),
            lat: Number(f.geometry.coordinates[1] ?? -33.45),
            depth: Number(f.geometry.coordinates[2] ?? 10),
          })
        ),
      fallbackData: fallbackUsgsList,
      fallbackFetchedAt: earthquakesSnapshot.fetchedAt,
    }),
  ]);

  const merged = mergeAndDeduplicate(csnRes.data, usgsRes.data);
  const bothFallback = csnRes.meta.isFallback && usgsRes.meta.isFallback;

  return {
    data: merged,
    meta: {
      sourceName: "Centro Sismológico Nacional (CSN) + USGS Chile",
      sourceUrl: "https://www.sismologia.cl",
      fetchedAt: bothFallback ? earthquakesSnapshot.fetchedAt : new Date().toISOString(),
      isFallback: bothFallback,
      ttlSeconds: 300,
    },
  };
}

export async function getEarthquakeById(id: string): Promise<{
  quake: EarthquakeItem | null;
  all: EarthquakeItem[];
  meta: DataEnvelope<EarthquakeItem[]>["meta"];
}> {
  const { data, meta } = await getEarthquakes();
  const found =
    data.find((q) => q.id === id) ??
    getSnapshotEarthquakes().find((q) => q.id === id) ??
    null;
  return { quake: found, all: data, meta };
}

export function getNearestEarthquakes(
  quakes: EarthquakeItem[],
  lat: number,
  lon: number,
  limit = 5
): Array<{ quake: EarthquakeItem; distanceKm: number }> {
  return quakes
    .filter((q) => q.latitude !== null && q.longitude !== null)
    .map((quake) => ({
      quake,
      distanceKm: haversineKm(lat, lon, quake.latitude as number, quake.longitude as number),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function getMagnitudeLabel(mag: number): {
  severity: "low" | "moderate" | "strong";
  label: string;
  mercalliEstimate: string;
} {
  if (mag >= 6.0) {
    return {
      severity: "strong",
      label: "Fuerte / Mayor",
      mercalliEstimate: "VI–VIII (Fuerte a Severo cerca del epicentro)",
    };
  }
  if (mag >= 4.5) {
    return {
      severity: "moderate",
      label: "Moderado",
      mercalliEstimate: "IV–V (Moderado; ampliamente percibido en interiores)",
    };
  }
  if (mag >= 3.5) {
    return {
      severity: "low",
      label: "Menor",
      mercalliEstimate: "II–III (Débil; percibido por personas en reposo)",
    };
  }
  return {
    severity: "low",
    label: "Leve",
    mercalliEstimate: "I–II (Muy débil; registrado principalmente por instrumentos)",
  };
}
