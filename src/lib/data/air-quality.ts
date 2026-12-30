import airQualitySnapshot from "./snapshots/air-quality.json";
import { fetchWithFallback } from "./fetcher";
import type { AirQualityReading, DataEnvelope, IcapClassification } from "./types";
import { haversineKm } from "../utils/geo";

interface RawSnapshotAirCity {
  slug: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  time: string;
  pm25: number;
  pm10: number;
  ozone: number;
  usAqi: number;
  europeanAqi: number;
}

interface OpenMeteoCurrentResponse {
  current?: {
    time?: string;
    pm10?: number;
    pm2_5?: number;
    ozone?: number;
    us_aqi?: number;
    european_aqi?: number;
  };
}

/**
 * Clasificación oficial de calidad del aire Chile (ICAP — Ministerio del Medio Ambiente):
 * MP2.5 (µg/m³): Bueno <= 50, Regular 51–79, Alerta 80–109, Preemergencia 110–169, Emergencia >= 170
 * MP10  (µg/m³): Bueno <= 150, Regular 151–194, Alerta 195–239, Preemergencia 240–329, Emergencia >= 330
 */
export function classifyChileIcap(pm25: number, pm10: number, ozone = 0): IcapClassification {
  let pm25Level = 1;
  if (pm25 >= 170) pm25Level = 5;
  else if (pm25 >= 110) pm25Level = 4;
  else if (pm25 >= 80) pm25Level = 3;
  else if (pm25 >= 50) pm25Level = 2;

  let pm10Level = 1;
  if (pm10 >= 330) pm10Level = 5;
  else if (pm10 >= 240) pm10Level = 4;
  else if (pm10 >= 195) pm10Level = 3;
  else if (pm10 >= 150) pm10Level = 2;

  let o3Level = 1;
  if (ozone >= 240) o3Level = 3;
  else if (ozone >= 160) o3Level = 2;

  const level = Math.max(pm25Level, pm10Level, o3Level);
  const limitingPollutant: "MP2.5" | "MP10" | "O3" =
    pm25Level >= pm10Level && pm25Level >= o3Level
      ? "MP2.5"
      : pm10Level >= o3Level
      ? "MP10"
      : "O3";

  switch (level) {
    case 5:
      return {
        key: "emergencia",
        label: "Emergencia",
        level: 5,
        limitingPollutant,
        recommendation:
          "Condición crítica. Evite actividad física al aire libre, suspenda clases de educación física y siga medidas de la Delegación Presidencial / MMA.",
      };
    case 4:
      return {
        key: "preemergencia",
        label: "Preemergencia",
        level: 4,
        limitingPollutant,
        recommendation:
          "Alta concentración de material particulado. Restrinja actividad física intensa en exteriores y verifique restricción vehicular y uso de calefactores a leña.",
      };
    case 3:
      return {
        key: "alerta",
        label: "Alerta",
        level: 3,
        limitingPollutant,
        recommendation:
          "Calidad del aire en nivel de Alerta Ambiental. Grupos sensibles (niños, adultos mayores, personas con asma o EPOC) deben reducir exposición prolongada al exterior.",
      };
    case 2:
      return {
        key: "regular",
        label: "Regular",
        level: 2,
        limitingPollutant,
        recommendation:
          "Calidad del aire aceptable para la población general; personas con sensibilidad respiratoria deben moderar esfuerzos prolongados al aire libre.",
      };
    default:
      return {
        key: "bueno",
        label: "Bueno",
        level: 1,
        limitingPollutant,
        recommendation:
          "Calidad del aire favorable para actividades al aire libre y ventilación normal de viviendas.",
      };
  }
}

function hydrateReading(raw: RawSnapshotAirCity, stationNote?: string): AirQualityReading {
  const pm25 = Number(Number(raw.pm25 ?? 0).toFixed(1));
  const pm10 = Number(Number(raw.pm10 ?? 0).toFixed(1));
  const ozone = Number(Number(raw.ozone ?? 0).toFixed(1));
  return {
    locationName: raw.name,
    slug: raw.slug,
    region: raw.region,
    lat: raw.lat,
    lon: raw.lon,
    time: raw.time,
    pm25,
    pm10,
    ozone,
    usAqi: Math.round(Number(raw.usAqi ?? 0)),
    europeanAqi: Math.round(Number(raw.europeanAqi ?? 0)),
    icap: classifyChileIcap(pm25, pm10, ozone),
    stationNote,
  };
}

const snapshotCities: AirQualityReading[] = (
  airQualitySnapshot.data as RawSnapshotAirCity[]
).map((c) => hydrateReading(c));

export function getSnapshotAirQualityCities(): AirQualityReading[] {
  return snapshotCities;
}

export function findNearestAirSnapshot(
  lat: number,
  lon: number
): { reading: AirQualityReading; distanceKm: number } {
  let best = snapshotCities[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const c of snapshotCities) {
    const dist = haversineKm(lat, lon, c.lat, c.lon);
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return { reading: best, distanceKm: bestDist };
}

export async function getTopCitiesAirQuality(): Promise<DataEnvelope<AirQualityReading[]>> {
  const lats = snapshotCities.map((c) => c.lat).join(",");
  const lons = snapshotCities.map((c) => c.lon).join(",");
  const batchUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=pm10,pm2_5,ozone,us_aqi,european_aqi`;

  return fetchWithFallback<OpenMeteoCurrentResponse[], AirQualityReading[]>({
    url: batchUrl,
    revalidate: 1800,
    sourceName: "Open-Meteo Air Quality (escala ICAP Ministerio del Medio Ambiente)",
    sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
    validate: (raw): raw is OpenMeteoCurrentResponse[] =>
      Array.isArray(raw) && raw.length === snapshotCities.length && Boolean(raw[0]?.current),
    transform: (raw) =>
      snapshotCities.map((city, idx) => {
        const cur = raw[idx]?.current;
        return hydrateReading({
          slug: city.slug,
          name: city.locationName,
          region: city.region,
          lat: city.lat,
          lon: city.lon,
          time: String(cur?.time ?? city.time),
          pm25: Number(cur?.pm2_5 ?? city.pm25),
          pm10: Number(cur?.pm10 ?? city.pm10),
          ozone: Number(cur?.ozone ?? city.ozone),
          usAqi: Number(cur?.us_aqi ?? city.usAqi),
          europeanAqi: Number(cur?.european_aqi ?? city.europeanAqi),
        });
      }),
    fallbackData: snapshotCities,
    fallbackFetchedAt: airQualitySnapshot.fetchedAt,
  });
}

export async function getComunaAirQuality(params: {
  name: string;
  slug: string;
  region: string;
  lat: number;
  lon: number;
}): Promise<DataEnvelope<AirQualityReading>> {
  const nearest = findNearestAirSnapshot(params.lat, params.lon);
  const fallbackReading: AirQualityReading = {
    ...nearest.reading,
    locationName: params.name,
    slug: params.slug,
    region: params.region,
    lat: params.lat,
    lon: params.lon,
    stationNote:
      nearest.distanceKm < 12
        ? `Referencia metropolitana directa (${nearest.reading.locationName})`
        : `Respaldo regional más cercano: ${nearest.reading.locationName} (${Math.round(
            nearest.distanceKm
          )} km)`,
  };

  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${params.lat.toFixed(
    4
  )}&longitude=${params.lon.toFixed(4)}&current=pm10,pm2_5,ozone,us_aqi,european_aqi`;

  return fetchWithFallback<OpenMeteoCurrentResponse, AirQualityReading>({
    url,
    revalidate: 1800,
    timeoutMs: 4000,
    sourceName: "Open-Meteo Air Quality (escala ICAP Chile)",
    sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
    validate: (raw): raw is OpenMeteoCurrentResponse =>
      Boolean(
        raw &&
          typeof raw === "object" &&
          (raw as OpenMeteoCurrentResponse).current &&
          typeof (raw as OpenMeteoCurrentResponse).current?.pm2_5 === "number"
      ),
    transform: (raw) => {
      const cur = raw.current!;
      return hydrateReading(
        {
          slug: params.slug,
          name: params.name,
          region: params.region,
          lat: params.lat,
          lon: params.lon,
          time: String(cur.time ?? new Date().toISOString()),
          pm25: Number(cur.pm2_5 ?? 0),
          pm10: Number(cur.pm10 ?? 0),
          ozone: Number(cur.ozone ?? 0),
          usAqi: Number(cur.us_aqi ?? 0),
          europeanAqi: Number(cur.european_aqi ?? 0),
        },
        `Lectura satelital/modelo puntual para coordenadas de ${params.name}`
      );
    },
    fallbackData: fallbackReading,
    fallbackFetchedAt: airQualitySnapshot.fetchedAt,
  });
}

export const ICAP_REFERENCE_SCALE = [
  {
    key: "bueno" as const,
    label: "Bueno",
    pm25: "0 – 49 µg/m³",
    pm10: "0 – 149 µg/m³",
    guidance: "Sin restricciones. Apto para toda actividad física al aire libre.",
  },
  {
    key: "regular" as const,
    label: "Regular",
    pm25: "50 – 79 µg/m³",
    pm10: "150 – 194 µg/m³",
    guidance: "Apto para población general; grupos sensibles moderar esfuerzo intenso.",
  },
  {
    key: "alerta" as const,
    label: "Alerta Ambiental",
    pm25: "80 – 109 µg/m³",
    pm10: "195 – 239 µg/m³",
    guidance: "Posible prohibición de calefactores a leña y recomendación de reducir deporte escolar.",
  },
  {
    key: "preemergencia" as const,
    label: "Preemergencia",
    pm25: "110 – 169 µg/m³",
    pm10: "240 – 329 µg/m³",
    guidance: "Dígitos adicionales de restricción vehicular en RM y prohibición total de leña.",
  },
  {
    key: "emergencia" as const,
    label: "Emergencia Ambiental",
    pm25: "170+ µg/m³",
    pm10: "330+ µg/m³",
    guidance: "Restricción reforzada de transporte y fuentes fijas; suspender actividad física exterior.",
  },
];
