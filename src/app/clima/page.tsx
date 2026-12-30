import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getWeatherStations } from "@/lib/data/weather";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 1800;

export const metadata = buildPageMetadata({
  title: "Clima en Chile Hoy — 34 Estaciones Oficiales DMC en Vivo",
  description:
    "Temperatura actual, humedad relativa y estado del cielo reportados por las 34 estaciones oficiales de la Dirección Meteorológica de Chile (DMC) desde Arica hasta la Antártica.",
  path: "/clima",
  keywords: [
    "clima chile hoy",
    "tiempo santiago dmc",
    "direccion meteorologica de chile",
    "temperatura hoy chile",
  ],
});

const MACRO_ZONES = [
  "Norte Grande y Chico",
  "Zona Central",
  "Zona Sur",
  "Zona Austral e Insular",
] as const;

export default async function ClimaPage() {
  const { data: stations, meta } = await getWeatherStations();
  const warmest = [...stations].sort((a, b) => b.temperature - a.temperature)[0];
  const coldest = [...stations].sort((a, b) => a.temperature - b.temperature)[0];
  const avgTemp =
    stations.length > 0
      ? (stations.reduce((acc, s) => acc + s.temperature, 0) / stations.length).toFixed(1)
      : "—";

  const faqs = [
    {
      question: "¿De dónde provienen los datos de temperatura y clima de AlertaChile?",
      answer:
        "Las mediciones provienen de las 34 estaciones meteorológicas oficiales de la Dirección Meteorológica de Chile (DMC — meteochile.gob.cl), identificadas por su código OACI (como SCQN para Santiago Centro o SCIE para Concepción).",
    },
    {
      question: "¿Cada cuánto se actualiza el clima oficial en este monitor?",
      answer:
        "Las estaciones DMC actualizan sus reportes horarios habitualmente cada 60 minutos y AlertaChile revalida automáticamente la información cada 30 minutos mediante caché ISR con respaldo verificado.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Red Meteorológica Oficial de Chile (34 Estaciones DMC)",
          description:
            "Temperatura actual (°C), humedad relativa (%) y condición de cielo en las 34 estaciones de la Dirección Meteorológica de Chile.",
          path: "/clima",
          dateModified: meta.fetchedAt,
          creatorName: "Dirección Meteorológica de Chile (DMC)",
          creatorUrl: "https://www.meteochile.gob.cl",
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Clima Oficial DMC", href: "/clima" },
            ]}
          />
          <span className="eyebrow">Dirección Meteorológica de Chile · 34 Estaciones OACI</span>
          <h1>Clima Hoy en Chile: Reporte Oficial de las 34 Estaciones DMC</h1>

          <div className="answer-capsule">
            <p>
              <strong>Balance meteorológico nacional:</strong> Entre las{" "}
              <strong className="mono">{stations.length} estaciones oficiales DMC</strong>, la
              temperatura más alta actual se registra en <strong>{warmest?.city}</strong> (
              <strong className="mono">{warmest?.temperature}°C</strong>, {warmest?.condition}) y la
              más baja en <strong>{coldest?.city}</strong> (
              <strong className="mono">{coldest?.temperature}°C</strong>, {coldest?.condition}). El
              promedio de red es <strong className="mono">{avgTemp}°C</strong>.
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Estación más cálida</span>
              <span className="kpi-value">{warmest ? `${warmest.temperature}°C` : "—"}</span>
              <span className="kpi-sub">
                {warmest ? `${warmest.city} (${warmest.code})` : "—"}
              </span>
            </div>
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Estación más fría</span>
              <span className="kpi-value">{coldest ? `${coldest.temperature}°C` : "—"}</span>
              <span className="kpi-sub">
                {coldest ? `${coldest.city} (${coldest.code})` : "—"}
              </span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Promedio red DMC</span>
              <span className="kpi-value">{avgTemp}°C</span>
              <span className="kpi-sub">De Arica a la Antártica</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Estaciones activas</span>
              <span className="kpi-value">{stations.length}</span>
              <span className="kpi-sub">Cobertura continental e insular</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        {MACRO_ZONES.map((zone) => {
          const list = stations.filter((s) => s.macroZone === zone);
          if (list.length === 0) return null;
          return (
            <section key={zone} style={{ marginBottom: "2rem" }}>
              <h2>{zone}</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ciudad / Estación</th>
                      <th>Código OACI</th>
                      <th>Región</th>
                      <th>Temp. (°C)</th>
                      <th>Humedad (%)</th>
                      <th>Condición</th>
                      <th>Hora Reporte</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((st) => (
                      <tr key={st.code}>
                        <td>
                          <Link href={`/clima/${st.slug}`} style={{ fontWeight: 700 }}>
                            {st.city}
                          </Link>
                        </td>
                        <td className="num-cell">{st.code}</td>
                        <td>{st.region}</td>
                        <td className="num-cell">
                          <strong>{st.temperature}°C</strong>
                        </td>
                        <td className="num-cell">{st.humidity}%</td>
                        <td>{st.condition}</td>
                        <td className="num-cell">{st.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <AdSlot variant="in-content" />

        <section aria-labelledby="faq-clima">
          <h2 id="faq-clima">Preguntas Frecuentes sobre el Clima DMC</h2>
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
