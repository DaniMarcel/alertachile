import { SITE_CONFIG } from "@/lib/config/site";
import { getTopCitiesAirQuality } from "@/lib/data/air-quality";
import { getAllComunas } from "@/lib/data/comunas";
import { getEarthquakes } from "@/lib/data/earthquakes";
import { computeLongWeekends, getAllHolidays2026And2027, getNextHoliday } from "@/lib/data/holidays";
import { getWeatherStations } from "@/lib/data/weather";
import { getChileTodayIso } from "@/lib/utils/slug";

export const revalidate = 1800;

export async function GET() {
  const [quakesEnv, holidaysData, weatherEnv, airEnv] = await Promise.all([
    getEarthquakes(),
    getAllHolidays2026And2027(),
    getWeatherStations(),
    getTopCitiesAirQuality(),
  ]);

  const todayIso = getChileTodayIso();
  const nextHoliday = getNextHoliday(holidaysData.all, todayIso);
  const longWeekends2027 = computeLongWeekends(holidaysData.holidays2027);
  const comunasCount = getAllComunas().length;

  const quakesLines = quakesEnv.data
    .slice(0, 12)
    .map(
      (q) =>
        `- ${q.dateChile} ${q.timeChile} (CL) | M ${q.magnitude.toFixed(1)} ${q.magType} | Prof: ${q.depthKm} km | ${q.place} | Fuente: ${q.source} | ${SITE_CONFIG.siteUrl}/sismo/${q.id}`
    )
    .join("\n");

  const holidays2027Lines = holidaysData.holidays2027
    .map(
      (h) =>
        `- ${h.date} (${h.weekday}): ${h.title} — ${h.inalienable ? "IRRENUNCIABLE (Ley 19.973)" : h.extra}`
    )
    .join("\n");

  const airLines = airEnv.data
    .slice(0, 12)
    .map(
      (c) =>
        `- ${c.locationName} (${c.region}): ICAP ${c.icap.label} | MP2.5 ${c.pm25} µg/m³ | MP10 ${c.pm10} µg/m³ | Ozono ${c.ozone} µg/m³`
    )
    .join("\n");

  const weatherLines = weatherEnv.data
    .slice(0, 15)
    .map(
      (w) =>
        `- ${w.city} (${w.code}): ${w.temperature}°C, ${w.condition}, Humedad ${w.humidity}% (${w.updatedAt})`
    )
    .join("\n");

  const body = `# AlertaChile — Resumen Estructurado Completo (llms-full.txt)

- URL Canónica: ${SITE_CONFIG.siteUrl}
- Fecha Chile: ${todayIso}
- Generado: ${new Date().toISOString()}
- Cobertura Territorial: ${comunasCount} comunas de Chile (16 regiones)
- Aviso Oficial: Portal independiente de datos abiertos. Ante emergencias reales siga exclusivamente a SENAPRED (senapred.cl) y SHOA (shoa.cl).

## 1. Últimos Sismos en Chile (CSN + USGS)
- Fuente: ${quakesEnv.meta.sourceName} (${quakesEnv.meta.sourceUrl})
- Timestamp: ${quakesEnv.meta.fetchedAt} (${quakesEnv.meta.isFallback ? "Respaldo verificado" : "En vivo"})
${quakesLines}

## 2. Feriados Oficiales Chile 2027 (Ley 19.973)
- Próximo feriado: ${
    nextHoliday
      ? `${nextHoliday.holiday.title} (${nextHoliday.holiday.date}, en ${nextHoliday.daysUntil} días, ${
          nextHoliday.holiday.inalienable ? "Irrenunciable" : "No irrenunciable"
        })`
      : "Ver calendario completo"
  }
- Total feriados 2027: ${holidaysData.holidays2027.length} (5 irrenunciables, ${
    longWeekends2027.filter((lw) => lw.kind === "Fin de semana largo").length
  } fines de semana largos)
${holidays2027Lines}

## 3. Calidad del Aire Hoy en Principales Ciudades (Escala ICAP Chile)
- Fuente: ${airEnv.meta.sourceName} (${airEnv.meta.fetchedAt})
${airLines}

## 4. Clima Oficial Dirección Meteorológica de Chile (DMC)
- Fuente: ${weatherEnv.meta.sourceName} (${weatherEnv.meta.fetchedAt})
${weatherLines}

## 5. Endpoints Públicos JSON
- ${SITE_CONFIG.siteUrl}/api/v1/sismos
- ${SITE_CONFIG.siteUrl}/api/v1/feriados
- ${SITE_CONFIG.siteUrl}/api/v1/clima
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
