export interface DmcStationGeo {
  lat: number;
  lon: number;
  region: string;
  macroZone: "Norte Grande y Chico" | "Zona Central" | "Zona Sur" | "Zona Austral e Insular";
  normalizedCity?: string;
}

export const DMC_STATION_GEO: Record<string, DmcStationGeo> = {
  SCAR: { lat: -18.3485, lon: -70.3387, region: "Región de Arica y Parinacota", macroZone: "Norte Grande y Chico" },
  SCDA: { lat: -20.5352, lon: -70.1813, region: "Región de Tarapacá", macroZone: "Norte Grande y Chico" },
  SCCF: { lat: -22.4982, lon: -68.9036, region: "Región de Antofagasta", macroZone: "Norte Grande y Chico" },
  SCFA: { lat: -23.4445, lon: -70.4451, region: "Región de Antofagasta", macroZone: "Norte Grande y Chico" },
  SCAT: { lat: -27.2612, lon: -70.7792, region: "Región de Atacama", macroZone: "Norte Grande y Chico" },
  SCSE: { lat: -29.9162, lon: -71.1995, region: "Región de Coquimbo", macroZone: "Norte Grande y Chico" },
  SCVM: { lat: -32.9496, lon: -71.4786, region: "Región de Valparaíso", macroZone: "Zona Central" },
  SCSN: { lat: -33.6552, lon: -71.6143, region: "Región de Valparaíso", macroZone: "Zona Central" },
  SCEL: { lat: -33.393, lon: -70.7858, region: "Región Metropolitana de Santiago", macroZone: "Zona Central" },
  SCQN: { lat: -33.445, lon: -70.6828, region: "Región Metropolitana de Santiago", macroZone: "Zona Central" },
  SCRG: { lat: -34.1736, lon: -70.7755, region: "Región de O'Higgins", macroZone: "Zona Central" },
  SCIC: { lat: -34.9667, lon: -71.2167, region: "Región del Maule", macroZone: "Zona Central" },
  SCCH: { lat: -36.5825, lon: -72.0314, region: "Región de Ñuble", macroZone: "Zona Sur" },
  SCIE: { lat: -36.7726, lon: -73.0631, region: "Región del Biobío", macroZone: "Zona Sur" },
  SCGE: {
    lat: -37.4017,
    lon: -72.4254,
    region: "Región del Biobío",
    macroZone: "Zona Sur",
    normalizedCity: "Los Ángeles",
  },
  SCQP: { lat: -38.9259, lon: -72.6515, region: "Región de La Araucanía", macroZone: "Zona Sur" },
  SCVD: { lat: -39.65, lon: -73.0861, region: "Región de Los Ríos", macroZone: "Zona Sur" },
  SCJO: { lat: -40.6112, lon: -73.0605, region: "Región de Los Lagos", macroZone: "Zona Sur" },
  SCTE: { lat: -41.4389, lon: -73.094, region: "Región de Los Lagos", macroZone: "Zona Sur" },
  SCON: { lat: -43.1306, lon: -73.6317, region: "Región de Los Lagos", macroZone: "Zona Sur" },
  SCTN: { lat: -42.7856, lon: -72.8364, region: "Región de Los Lagos", macroZone: "Zona Sur" },
  SCFT: { lat: -43.1889, lon: -71.8525, region: "Región de Los Lagos", macroZone: "Zona Sur" },
  SCMK: { lat: -43.8969, lon: -73.7433, region: "Región de Aysén", macroZone: "Zona Austral e Insular" },
  SCCY: { lat: -45.5942, lon: -72.1061, region: "Región de Aysén", macroZone: "Zona Austral e Insular" },
  SCBA: { lat: -45.9161, lon: -71.6895, region: "Región de Aysén", macroZone: "Zona Austral e Insular" },
  SCCC: { lat: -46.5833, lon: -71.6939, region: "Región de Aysén", macroZone: "Zona Austral e Insular" },
  SCHR: { lat: -47.2439, lon: -72.5867, region: "Región de Aysén", macroZone: "Zona Austral e Insular" },
  SCNT: { lat: -51.6706, lon: -72.5286, region: "Región de Magallanes", macroZone: "Zona Austral e Insular" },
  SCCI: { lat: -53.0026, lon: -70.8546, region: "Región de Magallanes", macroZone: "Zona Austral e Insular" },
  SCFM: { lat: -53.2537, lon: -70.3192, region: "Región de Magallanes", macroZone: "Zona Austral e Insular" },
  SCGZ: { lat: -54.9311, lon: -67.6263, region: "Región de Magallanes", macroZone: "Zona Austral e Insular" },
  SCRM: { lat: -62.1908, lon: -58.9867, region: "Territorio Chileno Antártico", macroZone: "Zona Austral e Insular" },
  SCIP: { lat: -27.1648, lon: -109.4218, region: "Región de Valparaíso (Insular)", macroZone: "Zona Austral e Insular" },
  SCIR: { lat: -33.6656, lon: -78.9286, region: "Región de Valparaíso (Insular)", macroZone: "Zona Austral e Insular" },
};

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
