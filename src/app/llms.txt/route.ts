import { SITE_CONFIG } from "@/lib/config/site";

export const revalidate = 3600;

export function GET() {
  const base = SITE_CONFIG.siteUrl;
  const body = `# AlertaChile — Monitor Ciudadano de Chile en Vivo

> Portal ciudadano independiente de datos abiertos para Chile: sismos recientes (CSN + USGS), feriados legales 2026 y 2027 (Ley 19.973) con calculadora de días hábiles, calidad del aire escala ICAP en las 346 comunas, clima oficial DMC (34 estaciones) y restricción vehicular RM.

## Secciones Principales
- [Boletín Principal](${base}/): Resumen en vivo de último sismo, próximo feriado, clima capitales y calidad del aire.
- [Sismos Hoy en Chile](${base}/sismos): Feed en vivo CSN + USGS con filtros, profundidad y páginas individuales \`/sismo/[id]\`.
- [Feriados Chile 2027](${base}/feriados-2027): 17 feriados legales, 5 irrenunciables, fines de semana largos y calculadora de días hábiles.
- [Feriados Chile 2026](${base}/feriados-2026): Archivo oficial de 16 feriados legales 2026.
- [Calidad del Aire Chile](${base}/calidad-del-aire): Escala ICAP (MP2.5, MP10, Ozono) y directorio de las 346 comunas \`/comuna/[slug]\`.
- [Clima Oficial DMC](${base}/clima): 34 estaciones meteorológicas oficiales de la Dirección Meteorológica de Chile \`/clima/[ciudad]\`.
- [Restricción Vehicular RM](${base}/restriccion-vehicular): Calendario mayo–agosto, verificador por dígito y exenciones Ley de Tránsito.

## APIs Públicas JSON y Contexto Completo
- [Resumen Completo Estructurado](${base}/llms-full.txt): Snapshot actualizado con valores exactos, fuentes y timestamps ISO.
- [API Sismos JSON](${base}/api/v1/sismos): Sismos recientes CSN + USGS en formato JSON con CORS abierto.
- [API Feriados JSON](${base}/api/v1/feriados): Feriados 2026 y 2027 + fines de semana largos (\`?anio=2027\`).
- [API Clima DMC JSON](${base}/api/v1/clima): 34 estaciones meteorológicas oficiales DMC.

## Transparencia y Aviso Legal
- [Fuentes Oficiales](${base}/fuentes)
- [Acerca de AlertaChile](${base}/acerca)
- [Términos y Aviso de Emergencias](${base}/terminos): Portal independiente; SENAPRED y SHOA son las fuentes oficiales de emergencia en Chile.
- [Hub Maestro OpenDataChile](${SITE_CONFIG.hubUrl})
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
