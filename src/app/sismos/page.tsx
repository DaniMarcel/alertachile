import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { QuakeExplorer } from "@/components/QuakeExplorer";
import { SourceBadge } from "@/components/SourceBadge";
import { getEarthquakes } from "@/lib/data/earthquakes";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Sismos Hoy en Chile en Vivo — CSN Sismología y USGS",
  description:
    "Últimos temblores y sismos registrados hoy en Chile con magnitud, profundidad en km, epicentro y coordenadas oficiales del Centro Sismológico Nacional (CSN) y USGS.",
  path: "/sismos",
  keywords: [
    "sismos hoy chile",
    "temblor hoy chile",
    "ultimo temblor chile",
    "sismologia chile csn",
    "terremotos chile usgs",
  ],
});

const MERCALLI_SCALE = [
  { grade: "I – II", name: "Muy débil", effect: "Detectado por sismógrafos y personas en reposo en pisos altos." },
  { grade: "III – IV", name: "Débil a Moderado", effect: "Percibido en interiores; vibran ventanas, puertas y objetos colgantes." },
  { grade: "V – VI", name: "Fuerte", effect: "Percibido por toda la población; pueden caer objetos inestables y desprendimientos menores." },
  { grade: "VII – VIII", name: "Muy fuerte a Severo", effect: "Dificultad para mantenerse en pie; posibles daños en estructuras vulnerables." },
  { grade: "IX – XII", name: "Extremo", effect: "Daños severos generalizados; en zonas costeras evacuar preventivamente hacia zona segura de tsunami." },
];

export default async function SismosPage() {
  const { data: quakes, meta } = await getEarthquakes();
  const latest = quakes[0];
  const strongest = [...quakes].sort((a, b) => b.magnitude - a.magnitude)[0];
  const m4Count = quakes.filter((q) => q.magnitude >= 4.0).length;
  const csnCount = quakes.filter((q) => q.source === "CSN").length;

  const faqs = [
    {
      question: "¿Cuál fue el último temblor registrado en Chile?",
      answer: latest
        ? `El sismo más reciente fue magnitud ${latest.magnitude.toFixed(1)} ${latest.magType} en ${
            latest.place
          } (${latest.depthKm} km de profundidad), registrado el ${latest.dateChile} a las ${
            latest.timeChile
          } hora de Chile.`
        : "Consulte la tabla superior actualizada cada 5 minutos con CSN y USGS.",
    },
    {
      question: "¿Cuál es la diferencia entre los reportes del CSN y del USGS?",
      answer:
        "El Centro Sismológico Nacional (CSN) de la Universidad de Chile opera la red local más densa del país y detecta sismos desde magnitudes bajas (M 2.5+). El USGS (Servicio Geológico de EE. UU.) complementa con cobertura global e histórica para sismos moderados y fuertes.",
    },
    {
      question: "¿Cuándo se debe evacuar la costa por riesgo de tsunami en Chile?",
      answer:
        "Según el protocolo oficial de SENAPRED y SHOA, si un sismo en zona costera le impide mantenerse en pie, debe evacuar inmediatamente a pie hacia una zona segura sobre la cota 30 metros sin esperar sirenas ni alertas celulares SAE.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Registro de Sismos Recientes en Chile (CSN + USGS)",
          description:
            "Listado actualizado de sismos ocurridos en territorio chileno con magnitud, profundidad, fecha/hora local y coordenadas geográficas.",
          path: "/sismos",
          dateModified: meta.fetchedAt,
          creatorName: "Centro Sismológico Nacional (U. de Chile) y USGS",
          creatorUrl: "https://www.sismologia.cl",
          keywords: ["sismos", "Chile", "CSN", "USGS", "magnitud", "epicentro"],
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Sismos Hoy en Chile", href: "/sismos" },
            ]}
          />
          <span className="eyebrow">Monitor Sísmico · Actualización ISR cada 5 min</span>
          <h1>Sismos Hoy en Chile: Últimos Temblores (CSN y USGS)</h1>

          <div className="answer-capsule">
            <p>
              <strong>Último reporte sísmico en Chile:</strong>{" "}
              {latest ? (
                <>
                  Magnitud <strong className="mono">M {latest.magnitude.toFixed(1)}</strong> a{" "}
                  <strong className="mono">{latest.depthKm} km</strong> de profundidad, con
                  epicentro en <strong>{latest.place}</strong> el {latest.dateChile} a las{" "}
                  {latest.timeChile} (hora Chile). En el monitoreo actual se contabilizan{" "}
                  <strong className="mono">{quakes.length}</strong> eventos recientes ({m4Count} de
                  magnitud ≥ 4.0).
                </>
              ) : (
                "Consulte la tabla de registros sísmicos recientes de CSN y USGS."
              )}
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Último sismo</span>
              <span className="kpi-value kpi-value--crimson">
                M {latest ? latest.magnitude.toFixed(1) : "—"}
              </span>
              <span className="kpi-sub">{latest ? latest.place : "Sin datos"}</span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Mayor magnitud reciente</span>
              <span className="kpi-value">
                M {strongest ? strongest.magnitude.toFixed(1) : "—"}
              </span>
              <span className="kpi-sub">{strongest ? strongest.place : "—"}</span>
            </div>
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Eventos ≥ M 4.0</span>
              <span className="kpi-value">{m4Count}</span>
              <span className="kpi-sub">De {quakes.length} registros totales</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Reportes CSN / USGS</span>
              <span className="kpi-value">
                {csnCount} / {quakes.length - csnCount}
              </span>
              <span className="kpi-sub">Deduplicados automáticamente</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <section aria-labelledby="tabla-sismos">
          <h2 id="tabla-sismos">Tabla Interactiva de Sismos Recientes en Chile</h2>
          <QuakeExplorer earthquakes={quakes} />
        </section>

        <AdSlot variant="in-content" />

        <section className="panel" aria-labelledby="escala-mercalli">
          <h2 id="escala-mercalli">Guía Rápida: Escala de Intensidad de Mercalli y Protocolo SENAPRED</h2>
          <p>
            Mientras la magnitud (Richter / Momento Mw) mide la energía liberada en el hipocentro,
            la intensidad Mercalli (I a XII) describe cómo se percibe el movimiento en la superficie
            de cada comuna.
          </p>
          <div className="table-wrap" style={{ marginBottom: "1rem" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Grado Mercalli</th>
                  <th>Clasificación</th>
                  <th>Percepción y efectos referenciales</th>
                </tr>
              </thead>
              <tbody>
                {MERCALLI_SCALE.map((row) => (
                  <tr key={row.grade}>
                    <td className="num-cell">
                      <strong>{row.grade}</strong>
                    </td>
                    <td>{row.name}</td>
                    <td>{row.effect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="notice-box notice-box--warning">
            <strong>Fuentes oficiales de emergencia:</strong> Para alertas de tsunami y órdenes de
            evacuación oficial consulte{" "}
            <a href="https://www.senapred.cl" target="_blank" rel="noopener noreferrer">
              SENAPRED
            </a>
            ,{" "}
            <a href="https://www.shoa.cl" target="_blank" rel="noopener noreferrer">
              SHOA (SNAM)
            </a>{" "}
            y{" "}
            <a href="https://www.sismologia.cl" target="_blank" rel="noopener noreferrer">
              Centro Sismológico Nacional
            </a>
            . También puede revisar el monitor por comuna en{" "}
            <Link href="/calidad-del-aire">346 comunas de Chile</Link>.
          </div>
        </section>

        <section aria-labelledby="faq-sismos">
          <h2 id="faq-sismos">Preguntas Frecuentes sobre Sismos en Chile</h2>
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
