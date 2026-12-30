import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getNearestComunas } from "@/lib/data/comunas";
import {
  getEarthquakeById,
  getMagnitudeLabel,
  getSnapshotEarthquakes,
} from "@/lib/data/earthquakes";
import { buildDatasetJsonLd, buildEventJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return getSnapshotEarthquakes()
    .slice(0, 40)
    .map((q) => ({ id: q.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { quake } = await getEarthquakeById(id);

  if (!quake) {
    return buildPageMetadata({
      title: "Sismo no encontrado",
      description: "El registro sísmico solicitado no se encuentra disponible.",
      path: `/sismo/${id}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `Sismo M ${quake.magnitude.toFixed(1)} en ${quake.place} (${quake.dateChile})`,
    description: `Detalle técnico del sismo magnitud ${quake.magnitude.toFixed(1)} ${quake.magType} registrado en ${quake.place} el ${quake.dateChile} a las ${quake.timeChile} (CL). Profundidad: ${quake.depthKm} km. Fuente: ${quake.source}.`,
    path: `/sismo/${quake.id}`,
    keywords: [
      `sismo ${quake.place}`,
      `temblor ${quake.place}`,
      `sismo ${quake.dateChile}`,
      "csn sismologia chile",
    ],
  });
}

export default async function SismoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { quake, all, meta } = await getEarthquakeById(id);

  if (!quake) {
    notFound();
  }

  const magInfo = getMagnitudeLabel(quake.magnitude);
  const nearestComunas =
    quake.latitude !== null && quake.longitude !== null
      ? getNearestComunas(quake.latitude, quake.longitude, 8)
      : [];

  const otherQuakes = all.filter((q) => q.id !== quake.id).slice(0, 8);

  const faqs = [
    {
      question: `¿De qué magnitud fue el sismo en ${quake.place}?`,
      answer: `El evento registró una magnitud de ${quake.magnitude.toFixed(1)} ${
        quake.magType
      } (${magInfo.label}) a una profundidad hipocentral de ${quake.depthKm} kilómetros, el ${
        quake.dateChile
      } a las ${quake.timeChile} hora de Chile.`,
    },
    {
      question: "¿Cuál es la intensidad Mercalli estimada para este sismo?",
      answer: `Según su magnitud (${quake.magnitude.toFixed(
        1
      )}) y profundidad (${quake.depthKm} km), la percepción referencial cerca del epicentro se sitúa en el rango ${
        magInfo.mercalliEstimate
      }. La evaluación oficial de intensidades en Chile corresponde a SENAPRED.`,
    },
    {
      question: "¿Este sismo genera alerta de tsunami en Chile?",
      answer:
        "AlertaChile no emite alertas de tsunami. La evaluación oficial de riesgo de tsunami para las costas de Chile corresponde exclusivamente al Servicio Hidrográfico y Oceanográfico de la Armada (SHOA) y a SENAPRED.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildEventJsonLd({
          name: `Sismo M ${quake.magnitude.toFixed(1)} — ${quake.place}`,
          description: `Sismo magnitud ${quake.magnitude.toFixed(1)} ${quake.magType}, profundidad ${quake.depthKm} km, epicentro en ${quake.place} (${quake.macroRegion}).`,
          startDate: quake.occurredAt,
          locationName: quake.place,
          path: `/sismo/${quake.id}`,
          lat: quake.latitude,
          lon: quake.longitude,
        })}
      />
      <JsonLd
        data={buildDatasetJsonLd({
          name: `Parámetros hipocentrales sismo ${quake.id}`,
          description: `Registro técnico del sismo ${quake.place} (${quake.dateChile} ${quake.timeChile} CL).`,
          path: `/sismo/${quake.id}`,
          dateModified: meta.fetchedAt,
          creatorName:
            quake.source === "CSN"
              ? "Centro Sismológico Nacional (Universidad de Chile)"
              : "U.S. Geological Survey (USGS)",
          creatorUrl: quake.infoUrl,
          spatialCoverage: `${quake.place}, Chile`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Sismos", href: "/sismos" },
              { name: `M ${quake.magnitude.toFixed(1)} — ${quake.place}`, href: `/sismo/${quake.id}` },
            ]}
          />
          <span className="eyebrow">
            Boletín Sísmico Individual · Fuente {quake.source} · {quake.macroRegion}
          </span>
          <h1>
            Sismo Magnitud {quake.magnitude.toFixed(1)} en {quake.place}
          </h1>

          <div
            className={`answer-capsule ${
              quake.magnitude >= 5.0 ? "answer-capsule--alert" : ""
            }`}
          >
            <p>
              <strong>Resumen del evento:</strong> El {quake.dateChile} a las{" "}
              <strong className="mono">{quake.timeChile}</strong> (hora Chile) se registró un sismo
              de magnitud <strong className="mono">M {quake.magnitude.toFixed(1)} {quake.magType}</strong>{" "}
              ({magInfo.label}) a <strong className="mono">{quake.depthKm} km</strong> de
              profundidad, localizado en <strong>{quake.place}</strong> ({quake.macroRegion}).
              {quake.latitude !== null && quake.longitude !== null
                ? ` Coordenadas del epicentro: ${quake.latitude.toFixed(3)}, ${quake.longitude.toFixed(3)}.`
                : ""}
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Magnitud</span>
              <span className="kpi-value kpi-value--crimson">
                {quake.magnitude.toFixed(1)} {quake.magType}
              </span>
              <span className="kpi-sub">{magInfo.label}</span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Profundidad</span>
              <span className="kpi-value">{quake.depthKm} km</span>
              <span className="kpi-sub">
                {quake.depthKm < 70 ? "Sismo superficial" : quake.depthKm < 300 ? "Profundidad intermedia" : "Sismo profundo"}
              </span>
            </div>
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Fecha y Hora Chile</span>
              <span className="kpi-value" style={{ fontSize: "1.25rem" }}>
                {quake.dateChile}
              </span>
              <span className="kpi-sub mono">{quake.timeChile} (America/Santiago)</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Coordenadas</span>
              <span className="kpi-value" style={{ fontSize: "1.2rem" }}>
                {quake.latitude !== null && quake.longitude !== null
                  ? `${quake.latitude.toFixed(2)}, ${quake.longitude.toFixed(2)}`
                  : "No informadas"}
              </span>
              <span className="kpi-sub">{quake.macroRegion}</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <div className="editorial-layout editorial-layout--sidebar">
          <div>
            <section className="panel" aria-labelledby="ficha-tecnica">
              <h2 id="ficha-tecnica">Ficha Técnica del Evento Sísmico</h2>
              <div className="table-wrap" style={{ marginBottom: "1rem" }}>
                <table className="data-table">
                  <tbody>
                    <tr>
                      <th>Identificador</th>
                      <td className="num-cell">{quake.id}</td>
                    </tr>
                    <tr>
                      <th>Referencia geográfica</th>
                      <td>{quake.place}</td>
                    </tr>
                    <tr>
                      <th>Macrozona de Chile</th>
                      <td>{quake.macroRegion}</td>
                    </tr>
                    <tr>
                      <th>Magnitud y escala</th>
                      <td className="num-cell">
                        {quake.magnitude.toFixed(1)} {quake.magType} ({magInfo.label})
                      </td>
                    </tr>
                    <tr>
                      <th>Profundidad hipocentral</th>
                      <td className="num-cell">{quake.depthKm} km</td>
                    </tr>
                    <tr>
                      <th>Percepción Mercalli estimada</th>
                      <td>{magInfo.mercalliEstimate}</td>
                    </tr>
                    <tr>
                      <th>Fuente primaria</th>
                      <td>
                        <a href={quake.infoUrl} target="_blank" rel="noopener noreferrer">
                          {quake.source === "CSN"
                            ? "Informe oficial CSN (sismologia.cl)"
                            : "Ficha oficial USGS (earthquake.usgs.gov)"}{" "}
                          ↗
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="notice-box notice-box--warning">
                <strong>Recomendaciones SENAPRED ante sismos:</strong> Mantenga la calma,
                protéjase junto a un elemento firme alejado de ventanales, corte suministros de gas
                y electricidad si observa daños, y utilice mensajes de texto en lugar de llamadas
                para no congestionar la red. Si está en la costa y el sismo dificulta mantenerse en
                pie, evacue hacia una zona segura de inmediato.
              </div>
            </section>

            {nearestComunas.length > 0 && (
              <section className="panel" aria-labelledby="comunas-cercanas">
                <h2 id="comunas-cercanas">Comunas Chilenas Más Cercanas al Epicentro</h2>
                <p>
                  Distancia geodésica aproximada desde el epicentro hasta las cabeceras comunales
                  más próximas (con enlace al monitor de calidad del aire y clima de cada comuna):
                </p>
                <div className="table-wrap" style={{ marginBottom: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Comuna</th>
                        <th>Región</th>
                        <th>Distancia aprox.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nearestComunas.map(({ comuna, distanceKm }) => (
                        <tr key={comuna.slug}>
                          <td>
                            <Link href={`/comuna/${comuna.slug}`} style={{ fontWeight: 600 }}>
                              {comuna.nombreComuna}
                            </Link>
                          </td>
                          <td>{comuna.nombreRegion}</td>
                          <td className="num-cell">{Math.round(distanceKm)} km</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section aria-labelledby="faq-sismo">
              <h2 id="faq-sismo">Preguntas Frecuentes sobre este Sismo</h2>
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
              <h3>Otros Sismos Recientes en Chile</h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {otherQuakes.map((oq) => (
                  <li
                    key={oq.id}
                    style={{
                      paddingBottom: "0.65rem",
                      borderBottom: "1px solid var(--color-border)",
                      fontSize: "0.88rem",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                      <strong className="mono">M {oq.magnitude.toFixed(1)}</strong>
                      <span className="mono" style={{ fontSize: "0.76rem", color: "var(--color-ink-muted)" }}>
                        {oq.dateChile}
                      </span>
                    </div>
                    <Link href={`/sismo/${oq.id}`}>{oq.place}</Link>
                  </li>
                ))}
              </ul>
              <Link href="/sismos" className="btn btn--secondary" style={{ width: "100%", marginTop: "0.9rem" }}>
                Volver al monitor sísmico
              </Link>
            </div>

            <AdSlot variant="sidebar" />
          </aside>
        </div>
      </div>
    </>
  );
}
