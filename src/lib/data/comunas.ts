import comunasSnapshot from "./snapshots/comunas.json";
import type { ComunaItem } from "./types";
import { haversineKm } from "../utils/geo";
import { slugify } from "../utils/slug";

interface RawComuna {
  codigo_region: string;
  nombre_region: string;
  abreviatura: string;
  codigo_provincia: string;
  nombre_provincia: string;
  codigo_comuna: string;
  nombre_comuna: string;
  nombre_comuna_clean?: string;
  latitud_cabecera: number;
  longitud_cabecera: number;
  poblacion_estimada?: number;
}

const REGION_CLEAN_NAMES: Record<string, string> = {
  "01": "Región de Tarapacá",
  "02": "Región de Antofagasta",
  "03": "Región de Atacama",
  "04": "Región de Coquimbo",
  "05": "Región de Valparaíso",
  "06": "Región del Libertador General Bernardo O'Higgins",
  "07": "Región del Maule",
  "08": "Región del Biobío",
  "09": "Región de La Araucanía",
  "10": "Región de Los Lagos",
  "11": "Región de Aysén del General Carlos Ibáñez del Campo",
  "12": "Región de Magallanes y de la Antártica Chilena",
  "13": "Región Metropolitana de Santiago",
  "14": "Región de Los Ríos",
  "15": "Región de Arica y Parinacota",
  "16": "Región de Ñuble",
};

const normalizedComunas: ComunaItem[] = (() => {
  const seen = new Map<string, number>();
  const rawList = (comunasSnapshot.data as RawComuna[]) ?? [];

  return rawList
    .map((c) => {
      const baseSlug = slugify(c.nombre_comuna);
      const count = seen.get(baseSlug) ?? 0;
      seen.set(baseSlug, count + 1);
      const slug = count === 0 ? baseSlug : `${baseSlug}-${slugify(c.abreviatura)}`;
      const cleanRegion = REGION_CLEAN_NAMES[c.codigo_region] ?? c.nombre_region;

      return {
        codigoRegion: c.codigo_region,
        nombreRegion: cleanRegion,
        regionSlug: slugify(cleanRegion),
        abreviatura: c.abreviatura,
        codigoProvincia: c.codigo_provincia,
        nombreProvincia: c.nombre_provincia,
        codigoComuna: c.codigo_comuna,
        nombreComuna: c.nombre_comuna,
        slug,
        lat: Number(c.latitud_cabecera),
        lon: Number(c.longitud_cabecera),
        poblacionEstimada: Number(c.poblacion_estimada ?? 0),
        isRM: c.codigo_region === "13",
      };
    })
    .sort((a, b) => a.nombreComuna.localeCompare(b.nombreComuna, "es-CL"));
})();

const comunaBySlug = new Map<string, ComunaItem>(
  normalizedComunas.map((c) => [c.slug, c])
);

export function getAllComunas(): ComunaItem[] {
  return normalizedComunas;
}

export function getComunaBySlug(slug: string): ComunaItem | undefined {
  return comunaBySlug.get(slug);
}

export function getTopComunasByPopulation(limit = 60): ComunaItem[] {
  return [...normalizedComunas]
    .sort((a, b) => b.poblacionEstimada - a.poblacionEstimada)
    .slice(0, limit);
}

export function getComunasByRegion(codigoRegion: string): ComunaItem[] {
  return normalizedComunas.filter((c) => c.codigoRegion === codigoRegion);
}

export function getNearestComunas(
  lat: number,
  lon: number,
  limit = 6,
  excludeSlug?: string
): Array<{ comuna: ComunaItem; distanceKm: number }> {
  return normalizedComunas
    .filter((c) => c.slug !== excludeSlug)
    .map((comuna) => ({
      comuna,
      distanceKm: haversineKm(lat, lon, comuna.lat, comuna.lon),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function getAllRegions(): Array<{
  codigoRegion: string;
  nombreRegion: string;
  regionSlug: string;
  comunaCount: number;
  poblacionTotal: number;
}> {
  const grouped = new Map<
    string,
    { codigoRegion: string; nombreRegion: string; regionSlug: string; comunaCount: number; poblacionTotal: number }
  >();

  for (const c of normalizedComunas) {
    const existing = grouped.get(c.codigoRegion);
    if (existing) {
      existing.comunaCount += 1;
      existing.poblacionTotal += c.poblacionEstimada;
    } else {
      grouped.set(c.codigoRegion, {
        codigoRegion: c.codigoRegion,
        nombreRegion: c.nombreRegion,
        regionSlug: c.regionSlug,
        comunaCount: 1,
        poblacionTotal: c.poblacionEstimada,
      });
    }
  }

  // North to south geographic order of Chile regions
  const northToSouthOrder = [
    "15", "01", "02", "03", "04", "05", "13", "06", "07", "16", "08", "09", "14", "10", "11", "12",
  ];

  return Array.from(grouped.values()).sort(
    (a, b) => northToSouthOrder.indexOf(a.codigoRegion) - northToSouthOrder.indexOf(b.codigoRegion)
  );
}

export const COMUNAS_SNAPSHOT_META = {
  fetchedAt: comunasSnapshot.fetchedAt,
  sourceName: comunasSnapshot.sourceName,
  sourceUrl: comunasSnapshot.sourceUrl,
};
