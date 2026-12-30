import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getComunaAirQuality } from "@/lib/data/air-quality";
import {
  getComunaBySlug,
  getComunasByRegion,
  getNearestComunas,
  getTopComunasByPopulation,
} from "@/lib/data/comunas";
import { getEarthquakes, getNearestEarthquakes } from "@/lib/data/earthquakes";
import { RESTRICCION_RM_SCHEDULE } from "@/lib/data/restriccion";
import { findNearestWeatherStation, getWeatherStations } from "@/lib/data/weather";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatNumberCl } from "@/lib/utils/slug";

export const revalidate = 1800;
export const dynamicParams = true;

export function generateStaticParams() {
  return getTopComunasByPopulation(60).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) {
    return buildPageMetadata({
      title: "Comuna no encontrada",
      description: "La comuna solicitada no figura en el directorio oficial.",
      path: `/comuna/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `Calidad del Aire, Clima y Sismos Hoy en ${comuna.nombreComuna} (${comuna.abreviatura})`,
    description: `Monitor ciudadano de ${comuna.nombreComuna}, ${comuna.nombreRegion}: calidad del aire ICAP (MP2.5, MP10, Ozono), estación meteorológica DMC más cercana, sismos recientes${
      comuna.isRM ? " y restricción vehicular RM" : ""
    }.`,
    path: `/comuna/${comuna.slug}`,
    keywords: [
      `calidad del aire ${comuna.nombreComuna.toLowerCase()}`,
      `clima hoy ${comuna.nombreComuna.toLowerCase()}`,
      `sismo cerca de ${comuna.nombreComuna.toLowerCase()}`,
      `mp2.5 ${comuna.nombreComuna.toLowerCase()}`,
    ],
  });
}

export default async function ComunaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) {
    notFound();
  }

  const [airEnv, weatherEnv, quakesEnv] = await Promise.all([
    getComunaAirQuality({
      name: comuna.nombreComuna,
      slug: comuna.slug,
      region: comuna.nombreRegion,
      lat: comuna.lat,
      lon: comuna.lon,
    }),
    getWeatherStations(),
    getEarthquakes(),
  ]);

  const air = airEnv.data;
  const nearestWeather = findNearestWeatherStation(weatherEnv.data, comuna.lat, comuna.lon);
  const nearestQuakes = getNearestEarthquakes(quakesEnv.data, comuna.lat, comuna.lon, 5);
  const closestQuake = nearestQuakes[0];
  const neighborComunas = getNearestComunas(comuna.lat, comuna.lon, 8, comuna.slug);
  const regionComunas = getComunasByRegion(comuna.codigoRegion)
    .filter((c) => c.slug !== comuna.slug)
    .slice(0, 12);

  const faqs = [
    {
      question: `¿Cómo está la calidad del aire hoy en ${comuna.nombreComuna}?`,
      answer: `Actualmente ${comuna.nombreComuna} (${comuna.nombreRegion}) registra nivel ICAP ${air.icap.label}, con una concentración de MP2.5 de ${air.pm25} µg/m³, MP10 de ${air.pm10} µg/m³ y Ozono de ${air.ozone} µg/m³ (índice US AQI ${air.usAqi}). ${air.icap.recommendation}`,
    },
    {
      question: `¿Cuál es la estación meteorológica DMC más cercana a ${comuna.nombreComuna}?`,
      answer: `La estación oficial de la Dirección Meteorológica de Chile más próxima a ${
        comuna.nombreComuna
      } es ${nearestWeather.station.city} (${nearestWeather.station.code}), ubicada a aproximadamente ${Math.round(
        nearestWeather.distanceKm
      )} km, reportando ${nearestWeather.station.temperature}°C, ${
        nearestWeather.station.humidity
      }% de humedad relativa y condición "${nearestWeather.station.condition}".`,
    },
    {
      question: `¿Cuál fue el sismo reciente más cercano a ${comuna.nombreComuna}?`,
      answer: closestQuake
        ? `El sismo reciente más cercano registrado a ${comuna.nombreComuna} ocurrió a ~${Math.round(
            closestQuake.distanceKm
          )} km de distancia, en ${closestQuake.quake.place}, con magnitud M ${closestQuake.quake.magnitude.toFixed(
            1
          )} y ${closestQuake.quake.depthKm} km de profundidad (${closestQuake.quake.dateChile} ${
            closestQuake.quake.timeChile
          } CL).`
        : `Puede revisar todos los sismos recientes del país en la sección de Sismos de AlertaChile.`,
    },
    ...(comuna.isRM
      ? [
          {
            question: `¿Rige restricción vehicular en ${comuna.nombreComuna}?`,
            answer: `${comuna.nombreComuna} pertenece a la Región Metropolitana de Santiago. La restricción vehicular permanente rige entre el 1 de mayo y el 31 de agosto (lunes a viernes hábiles, 07:30 a 21:00 horas) en toda la provincia de Santiago más Puente Alto y San Bernardo. Verifique su patente en nuestra herramienta de Restricción RM.`,
          },
        ]
      : []),
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: `Monitor Ambiental y Sísmico de ${comuna.nombreComuna}, Chile`,
          description: `Datos actualizados de calidad del aire ICAP, clima DMC más cercano y sismos próximos para la comuna de ${comuna.nombreComuna} (${comuna.nombreRegion}).`,
          path: `/comuna/${comuna.slug}`,
          dateModified: airEnv.meta.fetchedAt,
          creatorName: "Open-Meteo Air Quality, DMC y CSN/USGS",
          creatorUrl: airEnv.meta.sourceUrl,
          spatialCoverage: `${comuna.nombreComuna}, ${comuna.nombreRegion}, Chile`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Calidad del Aire", href: "/calidad-del-aire" },
              { name: comuna.nombreComuna, href: `/comuna/${comuna.slug}` },
            ]}
          />
          <span className="eyebrow">
            CUT {comuna.codigoComuna} · {comuna.nombreProvincia} · {comuna.nombreRegion}
          </span>
          <h1>
            {comuna.nombreComuna}: Calidad del Aire Hoy, Clima DMC y Sismos Cercanos
          </h1>

          <div className="answer-capsule">
            <p>
              <strong>Boletín comunal de {comuna.nombreComuna}:</strong> Calidad del aire en nivel{" "}
              <strong className="mono">{air.icap.label}</strong> (MP2.5:{" "}
              <strong className="mono">{air.pm25} µg/m³</strong>, MP10:{" "}
              <strong className="mono">{air.pm10} µg/m³</strong>); estación DMC más cercana en{" "}
              <strong>{nearestWeather.station.city}</strong> (
              <strong className="mono">{nearestWeather.station.temperature}°C</strong>,{" "}
              {nearestWeather.station.condition}, a {Math.round(nearestWeather.distanceKm)} km)
              {closestQuake ? (
                <>
                  ; sismo reciente más próximo de magnitud{" "}
                  <strong className="mono">M {closestQuake.quake.magnitude.toFixed(1)}</strong> en{" "}
                  {closestQuake.quake.place} (~{Math.round(closestQuake.distanceKm)} km).
                </>
              ) : (
                "."
              )}
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Estado ICAP ({comuna.nombreComuna})</span>
              <span className="kpi-value">
                <span className={`tag tag--icap-${air.icap.key}`} style={{ fontSize: "1rem", padding: "0.45rem 0.7rem" }}>
                  {air.icap.label}
                </span>
              </span>
              <span className="kpi-sub">
                MP2.5: {air.pm25} µg/m³ · Cont. crítico: {air.icap.limitingPollutant}
              </span>
            </div>

            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Clima DMC ({nearestWeather.station.city})</span>
              <span className="kpi-value">{nearestWeather.station.temperature}°C</span>
              <span className="kpi-sub">
                {nearestWeather.station.condition} · {nearestWeather.station.humidity}% HR (a{" "}
                {Math.round(nearestWeather.distanceKm)} km)
              </span>
            </div>

            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Sismo reciente más cercano</span>
              <span className="kpi-value kpi-value--crimson">
                {closestQuake ? `M ${closestQuake.quake.magnitude.toFixed(1)}` : "—"}
              </span>
              <span className="kpi-sub">
                {closestQuake
                  ? `${closestQuake.quake.place} (~${Math.round(closestQuake.distanceKm)} km)`
                  : "Sin eventos cercanos"}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">Ficha Territorial</span>
              <span className="kpi-value" style={{ fontSize: "1.2rem" }}>
                {comuna.poblacionEstimada > 0
                  ? `${formatNumberCl(comuna.poblacionEstimada)} hab.`
                  : comuna.abreviatura}
              </span>
              <span className="kpi-sub mono">
                {comuna.lat.toFixed(3)}, {comuna.lon.toFixed(3)}
              </span>
            </div>
          </div>

          <SourceBadge meta={airEnv.meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <div className="editorial-layout editorial-layout--sidebar">
          <div>
            <section className="panel" aria-labelledby="detalle-aire-comuna">
              <div className="panel-header">
                <h2 id="detalle-aire-comuna">
                  Telemetría de Calidad del Aire en {comuna.nombreComuna}
                </h2>
                <span className={`tag tag--icap-${air.icap.key}`}>{air.icap.label}</span>
              </div>
              <p>{air.icap.recommendation}</p>
              {air.stationNote ? (
                <p className="kpi-sub" style={{ marginBottom: "0.75rem" }}>
                  <em>Nota técnica:</em> {air.stationNote}.
                </p>
              ) : null}

              <div className="table-wrap" style={{ marginBottom: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Indicador Atmosférico</th>
                      <th>Valor Actual</th>
                      <th>Unidad / Referencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Material Particulado Fino (MP2.5)</td>
                      <td className="num-cell">
                        <strong>{air.pm25}</strong>
                      </td>
                      <td>µg/m³ (Bueno ≤ 49 µg/m³ en escala Chile)</td>
                    </tr>
                    <tr>
                      <td>Material Particulado Grueso (MP10)</td>
                      <td className="num-cell">
                        <strong>{air.pm10}</strong>
                      </td>
                      <td>µg/m³ (Bueno ≤ 149 µg/m³ en escala Chile)</td>
                    </tr>
                    <tr>
                      <td>Ozono Troposférico (O₃)</td>
                      <td className="num-cell">
                        <strong>{air.ozone}</strong>
                      </td>
                      <td>µg/m³</td>
                    </tr>
                    <tr>
                      <td>Índice US AQI / European AQI</td>
                      <td className="num-cell">
                        <strong>
                          {air.usAqi} / {air.europeanAqi}
                        </strong>
                      </td>
                      <td>Índices internacionales comparativos</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {comuna.isRM && (
              <section className="panel" aria-labelledby="restriccion-comuna-rm">
                <div className="panel-header">
                  <h2 id="restriccion-comuna-rm">
                    Restricción Vehicular RM en {comuna.nombreComuna}
                  </h2>
                  <Link href="/restriccion-vehicular">Verificador interactivo →</Link>
                </div>
                <p>
                  Al estar ubicada en la <strong>Región Metropolitana de Santiago</strong>, durante
                  la temporada de gestión de episodios críticos (1 de mayo al 31 de agosto, lunes a
                  viernes hábiles de 07:30 a 21:00 h) rige el calendario referencial de restricción
                  para vehículos catalíticos anteriores a septiembre de 2011 y vehículos sin sello
                  verde:
                </p>
                <div className="table-wrap" style={{ marginBottom: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Día</th>
                        <th>Catalíticos pre-Sept 2011</th>
                        <th>Sin Sello Verde</th>
                      </tr>
                    </thead>
                    <tbody>
                      {RESTRICCION_RM_SCHEDULE.map((r) => (
                        <tr key={r.dayIndex}>
                          <td>
                            <strong>{r.dayName}</strong>
                          </td>
                          <td className="num-cell">{r.cataliticosPre2011.join(" - ")}</td>
                          <td className="num-cell">{r.sinSelloVerde.join(" - ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section className="panel" aria-labelledby="sismos-cercanos-comuna">
              <div className="panel-header">
                <h2 id="sismos-cercanos-comuna">
                  Sismos Recientes Más Cercanos a {comuna.nombreComuna}
                </h2>
                <Link href="/sismos">Monitor nacional CSN/USGS →</Link>
              </div>
              <div className="table-wrap" style={{ marginBottom: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fecha (CL)</th>
                      <th>Magnitud</th>
                      <th>Prof.</th>
                      <th>Epicentro</th>
                      <th>Distancia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nearestQuakes.map(({ quake, distanceKm }) => (
                      <tr key={quake.id}>
                        <td className="num-cell">{quake.dateChile}</td>
                        <td>
                          <span
                            className={`mag-badge ${
                              quake.magnitude >= 5
                                ? "mag-badge--strong"
                                : quake.magnitude >= 4
                                ? "mag-badge--moderate"
                                : "mag-badge--low"
                            }`}
                          >
                            {quake.magnitude.toFixed(1)}
                          </span>
                        </td>
                        <td className="num-cell">{quake.depthKm} km</td>
                        <td>
                          <Link href={`/sismo/${quake.id}`}>{quake.place}</Link>
                        </td>
                        <td className="num-cell">{Math.round(distanceKm)} km</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <AdSlot variant="in-content" />

            <section aria-labelledby="faq-comuna">
              <h2 id="faq-comuna">Preguntas Frecuentes sobre {comuna.nombreComuna}</h2>
              <div className="faq-list">
                {faqs.map((faq) => (
                  <details key={faq.question} className="faq-item" open>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="sidebar-sticky">
            <div className="panel">
              <h3>Estación Meteorológica DMC</h3>
              <p style={{ marginBottom: "0.5rem" }}>
                <strong>{nearestWeather.station.city}</strong> ({nearestWeather.station.code})
              </p>
              <p className="mono" style={{ fontSize: "1.6rem", fontWeight: 700, marginBottom: "0.35rem", color: "var(--color-ink)" }}>
                {nearestWeather.station.temperature}°C
              </p>
              <p className="kpi-sub">
                {nearestWeather.station.condition} · Humedad {nearestWeather.station.humidity}% ·
                Reporte {nearestWeather.station.updatedAt}
              </p>
              <Link
                href={`/clima/${nearestWeather.station.slug}`}
                className="btn btn--secondary"
                style={{ width: "100%", marginTop: "0.5rem" }}
              >
                Ver estación {nearestWeather.station.city}
              </Link>
            </div>

            <div className="panel">
              <h3>Comunas Vecinas</h3>
              <div className="link-mesh">
                {neighborComunas.map(({ comuna: nc }) => (
                  <Link key={nc.slug} href={`/comuna/${nc.slug}`} className="mesh-link">
                    {nc.nombreComuna}
                  </Link>
                ))}
              </div>
            </div>

            <div className="panel">
              <h3>Otras Comunas de {comuna.nombreRegion}</h3>
              <div className="link-mesh">
                {regionComunas.map((rc) => (
                  <Link key={rc.slug} href={`/comuna/${rc.slug}`} className="mesh-link">
                    {rc.nombreComuna}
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
