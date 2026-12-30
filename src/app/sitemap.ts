import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/config/site";
import { getAllComunas } from "@/lib/data/comunas";
import { getSnapshotEarthquakes } from "@/lib/data/earthquakes";
import { getSnapshotHolidays } from "@/lib/data/holidays";
import { getSnapshotWeatherStations } from "@/lib/data/weather";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.siteUrl;
  const now = new Date();

  const coreRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${base}/sismos`, lastModified: now, changeFrequency: "always", priority: 0.95 },
    { url: `${base}/feriados-2027`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/feriados-2026`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/calidad-del-aire`, lastModified: now, changeFrequency: "hourly", priority: 0.92 },
    { url: `${base}/clima`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/restriccion-vehicular`, lastModified: now, changeFrequency: "weekly", priority: 0.88 },
    { url: `${base}/fuentes`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/acerca`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacidad`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/terminos`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  const holidayRoutes: MetadataRoute.Sitemap = [
    ...getSnapshotHolidays(2027).map((h) => ({
      url: `${base}/feriados/2027/${h.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.82,
    })),
    ...getSnapshotHolidays(2026).map((h) => ({
      url: `${base}/feriados/2026/${h.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.65,
    })),
  ];

  const comunaRoutes: MetadataRoute.Sitemap = getAllComunas().map((c) => ({
    url: `${base}/comuna/${c.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: c.poblacionEstimada >= 80_000 ? 0.85 : 0.72,
  }));

  const weatherRoutes: MetadataRoute.Sitemap = getSnapshotWeatherStations().map((st) => ({
    url: `${base}/clima/${st.slug}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const quakeRoutes: MetadataRoute.Sitemap = getSnapshotEarthquakes()
    .slice(0, 60)
    .map((q) => ({
      url: `${base}/sismo/${q.id}`,
      lastModified: new Date(q.occurredAt),
      changeFrequency: "daily",
      priority: q.magnitude >= 4.5 ? 0.8 : 0.65,
    }));

  return [
    ...coreRoutes,
    ...holidayRoutes,
    ...weatherRoutes,
    ...comunaRoutes,
    ...quakeRoutes,
  ];
}
