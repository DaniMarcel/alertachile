import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { COMUNAS_SNAPSHOT_META } from "@/lib/data/comunas";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Fuentes Oficiales, APIs Abiertas y Frecuencia de Actualización — AlertaChile",
  description:
    "Registro transparente de las fuentes de datos de AlertaChile: CSN Sismología, USGS, Feriados Chile Ley 19.973, Dirección Meteorológica de Chile (DMC), SUBDERE/BCN y Open-Meteo Air Quality.",
  path: "/fuentes",
});

const SOURCES_LIST = [
  {
    domain: "Sismos Chile (Red Local)",
    institution: "Centro Sismológico Nacional (U. de Chile) vía Boostr / Gael",
    endpoint: "https://api.boostr.cl/earthquakes/recent.json",
    officialUrl: "https://www.sismologia.cl",
    cadence: "Cada 5 min (ISR 300s)",
    fallback: "Respaldo Gael + snapshot verificado",
  },
  {
    domain: "Sismos Chile (Cobertura Histórica/Global)",
    institution: "U.S. Geological Survey (USGS Earthquake Hazards)",
    endpoint: "https://earthquake.usgs.gov/fdsnws/event/1/query",
    officialUrl: "https://earthquake.usgs.gov",
    cadence: "Cada 5 min (ISR 300s)",
    fallback: "Snapshot verificado deduplicado",
  },
  {
    domain: "Feriados Legales 2026 y 2027",
    institution: "Legislación Chilena (Ley 19.973) vía Boostr Holidays API",
    endpoint: "https://api.boostr.cl/holidays/2027.json",
    officialUrl: "https://www.bcn.cl/leychile",
    cadence: "Diaria (ISR 86.400s)",
    fallback: "Snapshot anual verificado",
  },
  {
    domain: "Clima Oficial (34 Estaciones OACI)",
    institution: "Dirección Meteorológica de Chile (DMC) vía Boostr",
    endpoint: "https://api.boostr.cl/weather.json",
    officialUrl: "https://www.meteochile.gob.cl",
    cadence: "Cada 30 min (ISR 1.800s)",
    fallback: "Snapshot verificado 34 estaciones",
  },
  {
    domain: "Calidad del Aire (MP2.5, MP10, Ozono)",
    institution: "Open-Meteo Air Quality (CAMS) mapeado a escala ICAP MMA Chile",
    endpoint: "https://air-quality-api.open-meteo.com/v1/air-quality",
    officialUrl: "https://sinca.mma.gob.cl",
    cadence: "Cada 30 min (ISR 1.800s)",
    fallback: "Snapshot 20 ciudades principales",
  },
  {
    domain: "División Territorial (346 Comunas CUT)",
    institution: "SUBDERE / BCN / Chile-Hub Normalizado",
    endpoint: COMUNAS_SNAPSHOT_META.sourceUrl,
    officialUrl: "https://www.bcn.cl/siit/mapoteca",
    cadence: "Estático versionado",
    fallback: "Snapshot verificado 346 comunas",
  },
];

export default function FuentesPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Fuentes Oficiales", href: "/fuentes" },
            ]}
          />
          <span className="eyebrow">Trazabilidad y Datos Abiertos</span>
          <h1>Fuentes Oficiales, Cadencia y APIs Públicas</h1>
          <div className="answer-capsule">
            <p>
              <strong>Política de proveniencia:</strong> Todos los indicadores de AlertaChile se
              alimentan exclusivamente de APIs públicas verificadas sin autenticación y respaldos
              fechados. Nunca inventamos mediciones cuando una fuente estatal no responde.
            </p>
          </div>
        </div>
      </section>

      <div className="container page-section">
        <section className="panel" aria-labelledby="tabla-fuentes">
          <h2 id="tabla-fuentes">Catálogo de Fuentes de Datos</h2>
          <div className="table-wrap" style={{ marginBottom: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vertical</th>
                  <th>Institución / Proveedor</th>
                  <th>Portal Oficial</th>
                  <th>Revalidación</th>
                  <th>Estrategia de Respaldo</th>
                </tr>
              </thead>
              <tbody>
                {SOURCES_LIST.map((src) => (
                  <tr key={src.domain}>
                    <td>
                      <strong>{src.domain}</strong>
                    </td>
                    <td>{src.institution}</td>
                    <td>
                      <a href={src.officialUrl} target="_blank" rel="noopener noreferrer">
                        {src.officialUrl.replace(/^https?:\/\//, "")} ↗
                      </a>
                    </td>
                    <td className="num-cell">{src.cadence}</td>
                    <td>{src.fallback}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel" aria-labelledby="apis-propias">
          <h2 id="apis-propias">Endpoints Abiertos JSON y Archivos para IA (GEO)</h2>
          <p>
            Ofrecemos endpoints JSON públicos con encabezados CORS abiertos y archivos de
            descubrimiento para investigadores, desarrolladores y motores generativos:
          </p>
          <div className="table-wrap" style={{ marginBottom: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ruta</th>
                  <th>Formato</th>
                  <th>Contenido</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="num-cell">
                    <a href="/api/v1/sismos">/api/v1/sismos</a>
                  </td>
                  <td>JSON</td>
                  <td>Sismos recientes unificados de CSN y USGS con metadatos de proveniencia.</td>
                </tr>
                <tr>
                  <td className="num-cell">
                    <a href="/api/v1/feriados">/api/v1/feriados</a>
                  </td>
                  <td>JSON</td>
                  <td>
                    Feriados oficiales Chile 2026 y 2027 (soporta <code>?anio=2027</code> y{" "}
                    <code>?anio=2026</code>) + fines de semana largos.
                  </td>
                </tr>
                <tr>
                  <td className="num-cell">
                    <a href="/api/v1/clima">/api/v1/clima</a>
                  </td>
                  <td>JSON</td>
                  <td>34 estaciones oficiales DMC con temperatura, humedad y coordenadas.</td>
                </tr>
                <tr>
                  <td className="num-cell">
                    <a href="/llms.txt">/llms.txt</a> y <a href="/llms-full.txt">/llms-full.txt</a>
                  </td>
                  <td>Markdown / Texto</td>
                  <td>Índice conciso y resumen vivo completo para agentes y buscadores de IA.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <p>
          Ver también: <Link href="/acerca">Acerca de AlertaChile</Link> ·{" "}
          <Link href="/terminos">Términos y Aviso de Emergencias</Link> ·{" "}
          <Link href="/privacidad">Política de Privacidad</Link>
        </p>
      </div>
    </>
  );
}
