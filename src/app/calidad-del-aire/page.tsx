import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ComunaSearch } from "@/components/ComunaSearch";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  getTopCitiesAirQuality,
  ICAP_REFERENCE_SCALE,
} from "@/lib/data/air-quality";
import { getAllComunas, getAllRegions } from "@/lib/data/comunas";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 1800;

export const metadata = buildPageMetadata({
  title: "Calidad del Aire Hoy en Chile — Escala ICAP (MP2.5 / MP10) para las 346 Comunas",
  description:
    "Monitoreo de calidad del aire hoy en Chile (MP2.5, MP10, Ozono y escala ICAP: Bueno, Regular, Alerta, Preemergencia, Emergencia) con búsqueda instantánea en las 346 comunas.",
  path: "/calidad-del-aire",
  keywords: [
    "calidad del aire hoy chile",
    "calidad del aire santiago hoy",
    "preemergencia santiago hoy",
    "mp2.5 temuco coyhaique osorno",
    "escala icap calidad del aire",
  ],
});

export default async function CalidadDelAirePage() {
  const { data: cities, meta } = await getTopCitiesAirQuality();
  const comunas = getAllComunas();
  const regions = getAllRegions();

  const sortedByPm25 = [...cities].sort((a, b) => b.pm25 - a.pm25);
  const highest = sortedByPm25[0];
  const cleanest = sortedByPm25[sortedByPm25.length - 1];
  const alertOrWorse = cities.filter((c) => c.icap.level >= 3).length;

  const searchEntries = comunas.map((c) => ({
    slug: c.slug,
    nombreComuna: c.nombreComuna,
    nombreRegion: c.nombreRegion,
    codigoRegion: c.codigoRegion,
    poblacionEstimada: c.poblacionEstimada,
  }));

  const faqs = [
    {
      question: "¿Cómo se clasifica la calidad del aire en Chile (escala ICAP)?",
      answer:
        "En Chile se emplean cinco categorías oficiales basadas en la concentración de material particulado fino (MP2.5) y grueso (MP10): Bueno (MP2.5 0–49 µg/m³), Regular (50–79), Alerta Ambiental (80–109), Preemergencia Ambiental (110–169) y Emergencia Ambiental (170+ µg/m³).",
    },
    {
      question: "¿Puedo revisar la calidad del aire de mi comuna específica?",
      answer: `Sí. AlertaChile cubre las ${comunas.length} comunas oficiales de las 16 regiones de Chile mediante coordenadas geográficas (Open-Meteo Air Quality) integradas con la estación meteorológica DMC y sismos cercanos de cada comuna.`,
    },
    {
      question: "¿Qué medidas se activan en Preemergencia o Emergencia Ambiental en Santiago?",
      answer:
        "Durante episodios críticos en la Región Metropolitana (1 de mayo al 31 de agosto), la Delegación Presidencial y el Ministerio del Medio Ambiente prohíben calefactores a leña, paralizan fuentes industriales seleccionadas y pueden aplicar dígitos adicionales de restricción vehicular.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Monitor de Calidad del Aire en Chile — Escala ICAP (346 Comunas)",
          description:
            "Lecturas actualizadas de MP2.5, MP10, Ozono y clasificación ICAP para las principales ciudades y las 346 comunas de Chile.",
          path: "/calidad-del-aire",
          dateModified: meta.fetchedAt,
          creatorName: "Open-Meteo Air Quality / Escala ICAP MMA Chile",
          creatorUrl: "https://open-meteo.com/en/docs/air-quality-api",
          keywords: ["calidad del aire", "Chile", "MP2.5", "MP10", "ICAP", "346 comunas"],
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Calidad del Aire en Chile", href: "/calidad-del-aire" },
            ]}
          />
          <span className="eyebrow">Escala ICAP MMA Chile · 346 Comunas</span>
          <h1>Calidad del Aire Hoy en Chile: MP2.5, MP10 y Estado ICAP por Comuna</h1>

          <div className="answer-capsule">
            <p>
              <strong>Panorama nacional actual:</strong> De las 20 principales ciudades monitoreadas
              de Chile,{" "}
              <strong className="mono">{alertOrWorse}</strong> registran nivel de Alerta o superior.{" "}
              {highest ? (
                <>
                  El valor más alto de MP2.5 se observa en{" "}
                  <strong>{highest.locationName}</strong> (
                  <strong className="mono">{highest.pm25} µg/m³</strong> — {highest.icap.label})
                </>
              ) : null}
              {cleanest ? (
                <>
                  , mientras que el aire más limpio se registra en{" "}
                  <strong>{cleanest.locationName}</strong> (
                  <strong className="mono">{cleanest.pm25} µg/m³</strong>).
                </>
              ) : (
                "."
              )}
            </p>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <ComunaSearch
          comunas={searchEntries}
          regions={regions.map((r) => ({
            codigoRegion: r.codigoRegion,
            nombreRegion: r.nombreRegion,
          }))}
        />

        <section aria-labelledby="tabla-ciudades-aire" style={{ marginBottom: "2rem" }}>
          <h2 id="tabla-ciudades-aire">Monitoreo en Vivo: 20 Principales Ciudades de Chile</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ciudad / Comuna</th>
                  <th>Región</th>
                  <th>Estado ICAP</th>
                  <th>MP2.5 (µg/m³)</th>
                  <th>MP10 (µg/m³)</th>
                  <th>Ozono (µg/m³)</th>
                  <th>US AQI</th>
                </tr>
              </thead>
              <tbody>
                {sortedByPm25.map((city) => (
                  <tr key={city.slug}>
                    <td>
                      <Link href={`/comuna/${city.slug}`} style={{ fontWeight: 700 }}>
                        {city.locationName}
                      </Link>
                    </td>
                    <td>{city.region}</td>
                    <td>
                      <span className={`tag tag--icap-${city.icap.key}`}>
                        {city.icap.label}
                      </span>
                    </td>
                    <td className="num-cell">
                      <strong>{city.pm25}</strong>
                    </td>
                    <td className="num-cell">{city.pm10}</td>
                    <td className="num-cell">{city.ozone}</td>
                    <td className="num-cell">{city.usAqi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot variant="in-content" />

        <section className="panel" aria-labelledby="escala-icap-oficial">
          <h2 id="escala-icap-oficial">Escala Oficial ICAP Chile (Ministerio del Medio Ambiente)</h2>
          <p>
            Rangos de referencia para material particulado fino (MP2.5, D.S. N° 12/2011) y grueso
            (MP10, D.S. N° 59/1998) usados en gestión de episodios críticos en Chile:
          </p>
          <div className="table-wrap" style={{ marginBottom: "1rem" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Categoría ICAP</th>
                  <th>MP2.5 (µg/m³)</th>
                  <th>MP10 (µg/m³)</th>
                  <th>Recomendación Ciudadana</th>
                </tr>
              </thead>
              <tbody>
                {ICAP_REFERENCE_SCALE.map((row) => (
                  <tr key={row.key}>
                    <td>
                      <span className={`tag tag--icap-${row.key}`}>{row.label}</span>
                    </td>
                    <td className="num-cell">{row.pm25}</td>
                    <td className="num-cell">{row.pm10}</td>
                    <td>{row.guidance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginBottom: 0 }}>
            ¿Circula en Santiago entre mayo y agosto? Revise también el{" "}
            <Link href="/restriccion-vehicular">
              Calendario y Verificador de Restricción Vehicular RM →
            </Link>
          </p>
        </section>

        <section aria-labelledby="faq-aire">
          <h2 id="faq-aire">Preguntas Frecuentes sobre Calidad del Aire en Chile</h2>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details key={faq.question} className="faq-item" open>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <AdSlot variant="pre-footer" />
      </div>
    </>
  );
}
