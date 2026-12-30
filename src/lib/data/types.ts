export interface DataMeta {
  sourceName: string;
  sourceUrl: string;
  fetchedAt: string;
  isFallback: boolean;
  ttlSeconds: number;
}

export interface DataEnvelope<T> {
  data: T;
  meta: DataMeta;
}

export interface EarthquakeItem {
  id: string;
  source: "CSN" | "USGS";
  occurredAt: string; // ISO-8601 UTC or Chile offset
  dateChile: string; // YYYY-MM-DD
  timeChile: string; // HH:mm:ss
  place: string;
  magnitude: number;
  magType: string;
  depthKm: number;
  latitude: number | null;
  longitude: number | null;
  infoUrl: string;
  imageUrl?: string;
  tsunamiFlag?: number;
  macroRegion: string;
}

export interface HolidayItem {
  date: string; // YYYY-MM-DD
  year: number;
  slug: string;
  title: string;
  type: string;
  inalienable: boolean;
  extra: string;
  weekday: string;
  weekdayIndex: number; // 0=Sun..6=Sat
}

export interface LongWeekendItem {
  title: string;
  startDate: string;
  endDate: string;
  days: number;
  kind: "Fin de semana largo" | "Posible día sándwich";
  holidaySlugs: string[];
  note: string;
}

export interface WeatherStation {
  code: string;
  city: string;
  slug: string;
  updatedAt: string;
  temperature: number;
  condition: string;
  humidity: number;
  lat: number;
  lon: number;
  region: string;
  macroZone: "Norte Grande y Chico" | "Zona Central" | "Zona Sur" | "Zona Austral e Insular";
}

export interface ComunaItem {
  codigoRegion: string;
  nombreRegion: string;
  regionSlug: string;
  abreviatura: string;
  codigoProvincia: string;
  nombreProvincia: string;
  codigoComuna: string;
  nombreComuna: string;
  slug: string;
  lat: number;
  lon: number;
  poblacionEstimada: number;
  isRM: boolean;
}

export type IcapCategoryKey =
  | "bueno"
  | "regular"
  | "alerta"
  | "preemergencia"
  | "emergencia";

export interface IcapClassification {
  key: IcapCategoryKey;
  label: "Bueno" | "Regular" | "Alerta" | "Preemergencia" | "Emergencia";
  level: number; // 1..5
  recommendation: string;
  limitingPollutant: "MP2.5" | "MP10" | "O3";
}

export interface AirQualityReading {
  locationName: string;
  slug: string;
  region: string;
  lat: number;
  lon: number;
  time: string;
  pm25: number;
  pm10: number;
  ozone: number;
  usAqi: number;
  europeanAqi: number;
  icap: IcapClassification;
  stationNote?: string;
}
