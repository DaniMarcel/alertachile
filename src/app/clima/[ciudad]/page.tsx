import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getNearestComunas } from "@/lib/data/comunas";
import { getSnapshotWeatherStations, getWeatherStations } from "@/lib/data/weather";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 1800;
export const dynamicParams = true;

export function generateStaticParams() {
  return getSnapshotWeatherStations().map((s) => ({ ciudad: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}): Promise<Metadata> {
  const { ciudad } = await params;
  const { data: stations } = await getWeatherStations();
  const station = stations.find((s) => s.slug === ciudad);
  if (!station) {
    return buildPageMetadata({
      title: "Estación meteorológica no encontrada",
      description: "La estación DMC solicitada no fue encontrada.",
      path: `/clima/${ciudad}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `Clima Hoy en ${station.city} (${station.code}) — Reporte Oficial DMC`,
    description: `Temperatura actual en ${station.city}: ${station.temperature}°C, ${station.condition}, humedad relativa ${station.humidity}%. Estación oficial ${station.code} de la Dirección Meteorológica de Chile (${station.region}).`,
    path: `/clima/${station.slug}`,
    keywords: [
      `clima hoy ${station.city.toLowerCase()}`,
      `temperatura ${station.city.toLowerCase()}`,
      `tiempo ${station.city.toLowerCase()} dmc`,
    ],
  });
}

export default async function ClimaCiudadPage({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}) {
  const { ciudad } = await params;
  const { data: stations, meta } = await getWeatherStations();
  const station = stations.find((s) => s.slug === ciudad);
  if (!station) {
    notFound();
  }

  const sameZoneStations = stations.filter(
    (s) => s.macroZone === station.macroZone && s.code !== station.code
  );
  const nearbyComunas = getNearestComunas(station.lat, station.lon, 10);

  const faqs = [
    {
      question: `¿Cuál es la temperatura actual en ${station.city}?`,
      answer: `La estación oficial DMC ${station.city} (${station.code}) reporta ${station.temperature}°C con cielo "${station.condition}" y una humedad relativa del ${station.humidity}% (reporte de las ${station.updatedAt} hora local).`,
    },
    {
      question: `¿Dónde puedo ver la calidad del aire cerca de ${station.city}?`,
      answer: `Puede acceder directamente al monitor de calidad del aire ICAP y sismos recientes en cualquiera de las comunas cercanas listadas abajo, como ${
        nearbyComunas[0]?.comuna.nombreComuna ?? station.city
      }.`,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: `Estación Meteorológica DMC ${station.city} (${station.code})`,
          description: `Temperatura actual (${station.temperature}°C), humedad (${station.humidity}%) y condición meteorológica en ${station.city}, ${station.region}.`,
          path: `/clima/${station.slug}`,
          dateModified: meta.fetchedAt,
          creatorName: "Dirección Meteorológica de Chile (DMC)",
          creatorUrl: "https://www.meteochile.gob.cl",
          spatialCoverage: `${station.city}, ${station.region}, Chile`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Clima DMC", href: "/clima" },
              { name: station.city, href: `/clima/${station.slug}` },
            ]}
          />
          <span className="eyebrow">
            Estación Oficial DMC {station.code} · {station.region}
          </span>
          <h1>Clima Hoy en {station.city}: Temperatura y Humedad Oficial DMC</h1>

          <div className="answer-capsule">
            <p>
              <strong>Reporte meteorológico en {station.city} ({station.code}):</strong> Temperatura
              actual de <strong className="mono">{station.temperature}°C</strong>, condición de
              cielo <strong>{station.condition}</strong> y humedad relativa de{" "}
              <strong className="mono">{station.humidity}%</strong> (medición oficial de las{" "}
              <span className="mono">{station.updatedAt}</span> h).
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Temperatura actual</span>
              <span className="kpi-value">{station.temperature}°C</span>
              <span className="kpi-sub">{station.condition}</span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Humedad relativa</span>
              <span className="kpi-value">{station.humidity}%</span>
              <span className="kpi-sub">Medición estación {station.code}</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Hora reporte DMC</span>
              <span className="kpi-value" style={{ fontSize: "1.35rem" }}>
                {station.updatedAt}
              </span>
              <span className="kpi-sub">{station.macroZone}</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Coordenadas</span>
              <span className="kpi-value" style={{ fontSize: "1.15rem" }}>
                {station.lat.toFixed(2)}, {station.lon.toFixed(2)}
              </span>
              <span className="kpi-sub">{station.region}</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <div className="editorial-layout editorial-layout--sidebar">
          <div>
            <section className="panel" aria-labelledby="comparativa-macrozona">
              <div className="panel-header">
                <h2 id="comparativa-macrozona">
                  Comparativa Regional: Otras Estaciones en {station.macroZone}
                </h2>
                <Link href="/clima">Ver todas las 34 estaciones →</Link>
              </div>
              <div className="table-wrap" style={{ marginBottom: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Estación</th>
                      <th>Código</th>
                      <th>Temp. (°C)</th>
                      <th>Humedad (%)</th>
                      <th>Condición</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sameZoneStations.map((st) => (
                      <tr key={st.code}>
                        <td>
                          <Link href={`/clima/${st.slug}`} style={{ fontWeight: 600 }}>
                            {st.city}
                          </Link>
                        </td>
                        <td className="num-cell">{st.code}</td>
                        <td className="num-cell">
                          <strong>{st.temperature}°C</strong>
                        </td>
                        <td className="num-cell">{st.humidity}%</td>
                        <td>{st.condition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="faq-estacion">
              <h2 id="faq-estacion">Preguntas Frecuentes sobre {station.city}</h2>
              <div className="faq-list">
                {faqs.map((f) => (
                  <details key={f.question} className="faq-item" open>
                    <summary>{f.question}</summary>
                    <p>{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="sidebar-sticky">
            <div className="panel">
              <h3>Comunas Cercanas (Calidad del Aire + Sismos)</h3>
              <p className="kpi-sub" style={{ marginBottom: "0.75rem" }}>
                Revise el nivel ICAP de MP2.5/MP10 y sismos próximos en comunas cercanas a{" "}
                {station.city}:
              </p>
              <div className="link-mesh">
                {nearbyComunas.map(({ comuna }) => (
                  <Link key={comuna.slug} href={`/comuna/${comuna.slug}`} className="mesh-link">
                    {comuna.nombreComuna}
                  </Link>
                ))}
              </div>
            </div>

            <AdSlot variant="sidebar" />
          </aside>
        </div>
      </div>
    </>
  );
}
