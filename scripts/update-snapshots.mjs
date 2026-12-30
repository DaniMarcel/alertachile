#!/usr/bin/env node
/**
 * Actualiza los respaldos JSON verificados en src/lib/data/snapshots/
 * usando las APIs públicas oficiales/verificadas de Chile.
 * Escritura atómica solo si la validación de esquema es exitosa.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOTS_DIR = path.resolve(__dirname, "../src/lib/data/snapshots");

const TOP_AIR_CITIES = [
  { slug: "santiago", name: "Santiago", region: "Región Metropolitana de Santiago", lat: -33.4489, lon: -70.6693 },
  { slug: "puente-alto", name: "Puente Alto", region: "Región Metropolitana de Santiago", lat: -33.6117, lon: -70.5758 },
  { slug: "maipu", name: "Maipú", region: "Región Metropolitana de Santiago", lat: -33.5111, lon: -70.7525 },
  { slug: "antofagasta", name: "Antofagasta", region: "Región de Antofagasta", lat: -23.6509, lon: -70.3975 },
  { slug: "vina-del-mar", name: "Viña del Mar", region: "Región de Valparaíso", lat: -33.0245, lon: -71.5518 },
  { slug: "valparaiso", name: "Valparaíso", region: "Región de Valparaíso", lat: -33.0472, lon: -71.6127 },
  { slug: "concepcion", name: "Concepción", region: "Región del Biobío", lat: -36.8201, lon: -73.0444 },
  { slug: "temuco", name: "Temuco", region: "Región de La Araucanía", lat: -38.7359, lon: -72.5904 },
  { slug: "la-serena", name: "La Serena", region: "Región de Coquimbo", lat: -29.9027, lon: -71.2519 },
  { slug: "iquique", name: "Iquique", region: "Región de Tarapacá", lat: -20.2307, lon: -70.1357 },
  { slug: "arica", name: "Arica", region: "Región de Arica y Parinacota", lat: -18.4783, lon: -70.3126 },
  { slug: "rancagua", name: "Rancagua", region: "Región de O'Higgins", lat: -34.1708, lon: -70.7444 },
  { slug: "talca", name: "Talca", region: "Región del Maule", lat: -35.4264, lon: -71.6554 },
  { slug: "chillan", name: "Chillán", region: "Región de Ñuble", lat: -36.6063, lon: -72.1034 },
  { slug: "puerto-montt", name: "Puerto Montt", region: "Región de Los Lagos", lat: -41.4689, lon: -72.9411 },
  { slug: "osorno", name: "Osorno", region: "Región de Los Lagos", lat: -40.5739, lon: -73.1335 },
  { slug: "valdivia", name: "Valdivia", region: "Región de Los Ríos", lat: -39.8142, lon: -73.2459 },
  { slug: "coyhaique", name: "Coyhaique", region: "Región de Aysén", lat: -45.5752, lon: -72.0662 },
  { slug: "punta-arenas", name: "Punta Arenas", region: "Región de Magallanes", lat: -53.1638, lon: -70.9171 },
  { slug: "copiapo", name: "Copiapó", region: "Región de Atacama", lat: -27.3668, lon: -70.3323 },
];

async function fetchJson(url, timeoutMs = 10000) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "AlertaChile-SnapshotBot/1.0 (+https://github.com/DaniMarcel/alertachile)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }
  throw lastError;
}

async function writeAtomic(filename, payload) {
  await fs.mkdir(SNAPSHOTS_DIR, { recursive: true });
  const target = path.join(SNAPSHOTS_DIR, filename);
  const tmp = `${target}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  await fs.rename(tmp, target);
}

async function updateHolidays(year) {
  const url = `https://api.boostr.cl/holidays/${year}.json`;
  const raw = await fetchJson(url);
  if (!raw || !Array.isArray(raw.data) || raw.data.length < 10) {
    throw new Error(`Invalid holidays payload for ${year}`);
  }
  const snapshot = {
    fetchedAt: new Date().toISOString(),
    sourceName: "Feriados Legales Chile (Boostr / Ley 19.973)",
    sourceUrl: url,
    year,
    data: raw.data,
  };
  await writeAtomic(`holidays-${year}.json`, snapshot);
  console.log(`✓ holidays-${year}.json (${raw.data.length} feriados)`);
}

async function updateEarthquakes() {
  const csnUrl = "https://api.boostr.cl/earthquakes/recent.json";
  const gaelUrl = "https://api.gael.cloud/general/public/sismos";
  const usgsUrl =
    "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=-56&maxlatitude=-17&minlongitude=-76&maxlongitude=-66&limit=60&minmagnitude=2.5";

  let csn = [];
  let csnSource = csnUrl;
  try {
    const boostr = await fetchJson(csnUrl);
    if (boostr && Array.isArray(boostr.data) && boostr.data.length > 0) {
      csn = boostr.data;
    }
  } catch (err) {
    console.warn("Boostr CSN fallback -> Gael:", err.message);
    const gael = await fetchJson(gaelUrl);
    if (Array.isArray(gael) && gael.length > 0) {
      csnSource = gaelUrl;
      csn = gael.map((g) => {
        const [date = "", hour = "00:00:00"] = String(g.Fecha || "").split(" ");
        return {
          date,
          hour,
          place: String(g.RefGeografica || "Chile"),
          magnitude: String(g.Magnitud || "0"),
          depth: `${g.Profundidad || "0"} km`,
          latitude: "",
          longitude: "",
          image: "",
          info: "https://www.sismologia.cl",
        };
      });
    }
  }

  let usgs = [];
  try {
    const usgsRaw = await fetchJson(usgsUrl, 12000);
    if (usgsRaw && Array.isArray(usgsRaw.features)) {
      usgs = usgsRaw.features.map((f) => ({
        id: String(f.id),
        mag: Number(f.properties?.mag ?? 0),
        place: String(f.properties?.place ?? "Chile"),
        time: Number(f.properties?.time ?? Date.now()),
        url: String(f.properties?.url ?? "https://earthquake.usgs.gov"),
        tsunami: Number(f.properties?.tsunami ?? 0),
        magType: String(f.properties?.magType ?? "ml"),
        lon: Number(f.geometry?.coordinates?.[0] ?? -70.66),
        lat: Number(f.geometry?.coordinates?.[1] ?? -33.45),
        depth: Number(f.geometry?.coordinates?.[2] ?? 10),
      }));
    }
  } catch (err) {
    console.warn("USGS fetch failed:", err.message);
  }

  if (csn.length === 0 && usgs.length === 0) {
    throw new Error("Both CSN and USGS earthquake feeds failed");
  }

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    csnSourceUrl: csnSource,
    usgsSourceUrl: usgsUrl,
    csn,
    usgs,
  };
  await writeAtomic("earthquakes.json", snapshot);
  console.log(`✓ earthquakes.json (${csn.length} CSN + ${usgs.length} USGS)`);
}

async function updateWeather() {
  const url = "https://api.boostr.cl/weather.json";
  const raw = await fetchJson(url);
  if (!raw || !Array.isArray(raw.data) || raw.data.length < 20) {
    throw new Error("Invalid DMC weather payload");
  }
  const snapshot = {
    fetchedAt: new Date().toISOString(),
    sourceName: "Dirección Meteorológica de Chile (vía Boostr)",
    sourceUrl: url,
    data: raw.data,
  };
  await writeAtomic("weather.json", snapshot);
  console.log(`✓ weather.json (${raw.data.length} estaciones DMC)`);
}

async function updateComunas() {
  const url = "https://tooltician.com/chile-hub/data/normalized/comunas.json";
  const raw = await fetchJson(url, 12000);
  if (!Array.isArray(raw) || raw.length < 340) {
    throw new Error(`Invalid comunas payload (got ${Array.isArray(raw) ? raw.length : "non-array"})`);
  }
  const snapshot = {
    fetchedAt: new Date().toISOString(),
    sourceName: "División Político Administrativa de Chile (SUBDERE / BCN / Chile-Hub)",
    sourceUrl: url,
    data: raw,
  };
  await writeAtomic("comunas.json", snapshot);
  console.log(`✓ comunas.json (${raw.length} comunas)`);
}

async function updateAirQuality() {
  const lats = TOP_AIR_CITIES.map((c) => c.lat).join(",");
  const lons = TOP_AIR_CITIES.map((c) => c.lon).join(",");
  const batchUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=pm10,pm2_5,ozone,us_aqi,european_aqi`;
  const raw = await fetchJson(batchUrl, 12000);
  const list = Array.isArray(raw) ? raw : [raw];
  if (list.length !== TOP_AIR_CITIES.length) {
    throw new Error(`Unexpected Open-Meteo AQ batch length: ${list.length}`);
  }

  const cities = TOP_AIR_CITIES.map((city, idx) => {
    const item = list[idx];
    const current = item?.current ?? {};
    return {
      slug: city.slug,
      name: city.name,
      region: city.region,
      lat: city.lat,
      lon: city.lon,
      time: String(current.time ?? new Date().toISOString()),
      pm25: Number(current.pm2_5 ?? 0),
      pm10: Number(current.pm10 ?? 0),
      ozone: Number(current.ozone ?? 0),
      usAqi: Number(current.us_aqi ?? 0),
      europeanAqi: Number(current.european_aqi ?? 0),
    };
  });

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    sourceName: "Open-Meteo Air Quality (CAMS / Modelo Global) — Escala ICAP MMA Chile",
    sourceUrl: "https://open-meteo.com/en/docs/air-quality-api",
    data: cities,
  };
  await writeAtomic("air-quality.json", snapshot);
  console.log(`✓ air-quality.json (${cities.length} ciudades principales)`);
}

async function main() {
  console.log("Actualizando snapshots verificados de AlertaChile...");
  await Promise.all([
    updateHolidays(2026),
    updateHolidays(2027),
    updateEarthquakes(),
    updateWeather(),
    updateComunas(),
    updateAirQuality(),
  ]);
  console.log("Todos los snapshots se actualizaron correctamente.");
}

main().catch((err) => {
  console.error("Error actualizando snapshots:", err);
  process.exit(1);
});
