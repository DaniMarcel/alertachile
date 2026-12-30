import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { getTopCitiesAirQuality } from "@/lib/data/air-quality";
import { getTopComunasByPopulation } from "@/lib/data/comunas";
import { getEarthquakes } from "@/lib/data/earthquakes";
import { getAllHolidays2026And2027, getNextHoliday } from "@/lib/data/holidays";
import { getWeatherStations } from "@/lib/data/weather";
import { buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatChileDateLong, formatChileShortDate, getChileTodayIso } from "@/lib/utils/slug";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "AlertaChile — Sismos Hoy, Feriados Chile 2027, Calidad del Aire y Clima DMC",
  description:
    "Monitor ciudadano de Chile en vivo: último sismo registrado (CSN/USGS), próximo feriado legal 2027 e irrenunciables, calidad del aire ICAP en 346 comunas y clima oficial DMC.",
  path: "/",
  keywords: [
    "sismo hoy chile",
    "ultimo temblor chile",
    "feriados chile 2027",
    "proximo feriado chile",
    "calidad del aire hoy chile",
    "clima chile dmc",
    "restriccion vehicular santiago",
  ],
});

const REGIONAL_CAPITAL_CODES = ["SCAR", "SCFA", "SCSE", "SCVM", "SCQN", "SCIE", "SCQP", "SCTE", "SCCI"];

export default async function HomePage() {
  const [quakesEnv, holidaysData, weatherEnv, airEnv] = await Promise.all([
    getEarthquakes(),
    getAllHolidays2026And2027(),
    getWeatherStations(),
    getTopCitiesAirQuality(),
  ]);

  const todayIso = getChileTodayIso();
  const latestQuake = quakesEnv.data[0];
  const nextHolidayInfo = getNextHoliday(holidaysData.all, todayIso);
  const santiagoWeather =
    weatherEnv.data.find((s) => s.code === "SCQN") ?? weatherEnv.data[0];
  const santiagoAir =
    airEnv.data.find((c) => c.slug === "santiago") ?? airEnv.data[0];
  const capitalStations = weatherEnv.data.filter((s) =>
    REGIONAL_CAPITAL_CODES.includes(s.code)
  );
  const topComunas = getTopComunasByPopulation(24);
  const upcoming2027 = holidaysData.holidays2027.slice(0, 6);

  const worstAirCity = [...airEnv.data].sort((a, b) => b.pm25 - a.pm25)[0];

  const homeFaqs = [
    {
      question: "¿Cuál fue el último sismo registrado hoy en Chile?",
      answer: latestQuake
        ? `El último sismo registrado corresponde a una magnitud ${latestQuake.magnitude.toFixed(
            1
          )} ${latestQuake.magType} a ${latestQuake.depthKm} km de profundidad, localizado en ${
            latestQuake.place
          } el ${latestQuake.dateChile} a las ${latestQuake.timeChile} (hora Chile), según ${
            latestQuake.source === "CSN"
              ? "el Centro Sismológico Nacional (CSN)"
              : "USGS"
          }.`
        : "Consulte la sección de Sismos para ver el listado actualizado en vivo del CSN y USGS.",
    },
    {
      question: "¿Cuándo es el próximo feriado en Chile y es irrenunciable?",
      answer: nextHolidayInfo
        ? `El próximo feriado legal en Chile es ${nextHolidayInfo.holiday.title} el ${formatChileDateLong(
            nextHolidayInfo.holiday.date
          )} (faltan ${nextHolidayInfo.daysUntil} días). ${
            nextHolidayInfo.holiday.inalienable
              ? "Es feriado irrenunciable para el comercio según la Ley 19.973."
              : "No es feriado irrenunciable; el comercio puede operar normalmente."
          }`
        : "Revise el calendario completo de feriados 2027 con fines de semana largos y días sándwich.",
    },
    {
      question: "¿Cómo está la calidad del aire hoy en Chile y Santiago?",
      answer: santiagoAir
        ? `En Santiago se registra un nivel ICAP ${santiagoAir.icap.label} con MP2.5 de ${santiagoAir.pm25} µg/m³ y MP10 de ${santiagoAir.pm10} µg/m³. Puede consultar el detalle de las 346 comunas de Chile en nuestra sección de Calidad del Aire.`
        : "Puede consultar el nivel ICAP actualizado en las 346 comunas de Chile.",
    },
    {
      question: "¿AlertaChile es un organismo del Gobierno de Chile?",
      answer:
        "No. AlertaChile es un portal ciudadano independiente de datos abiertos que integra fuentes públicas verificadas (CSN, USGS, DMC, Ley 19.973 y Open-Meteo). Ante emergencias oficiales, siga siempre las indicaciones de SENAPRED y SHOA.",
    },
  ];

  return (
    <>
      <JsonLd data={buildFaqJsonLd(homeFaqs)} />

      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Boletín de Telemetría Cívica · Chile ({todayIso})</span>
          <h1>Monitor Ciudadano de Chile en Vivo: Sismos, Feriados 2027, Aire y Clima</h1>

          <div className="answer-capsule">
            <p>
              <strong>Estado de Chile hoy ({formatChileDateLong(todayIso)}):</strong>{" "}
              {latestQuake ? (
                <>
                  último sismo registrado de magnitud{" "}
                  <strong className="mono">M {latestQuake.magnitude.toFixed(1)}</strong> en{" "}
                  <strong>{latestQuake.place}</strong> ({latestQuake.depthKm} km prof.,{" "}
                  {latestQuake.timeChile} CL);{" "}
                </>
              ) : null}
              {nextHolidayInfo ? (
                <>
                  próximo feriado legal:{" "}
                  <strong>{nextHolidayInfo.holiday.title}</strong> (
                  {formatChileShortDate(nextHolidayInfo.holiday.date)}, en{" "}
                  <strong className="mono">
                    {nextHolidayInfo.daysUntil === 0
                      ? "hoy"
                      : `${nextHolidayInfo.daysUntil} ${
                          nextHolidayInfo.daysUntil === 1 ? "día" : "días"
                        }`}
                  </strong>
                  {nextHolidayInfo.holiday.inalienable ? ", irrenunciable" : ""});{" "}
                </>
              ) : null}
              {santiagoWeather ? (
                <>
                  Santiago Centro marca{" "}
                  <strong className="mono">{santiagoWeather.temperature}°C</strong> (
                  {santiagoWeather.condition}) según la DMC{" "}
                </>
              ) : null}
              {santiagoAir ? (
                <>
                  y calidad del aire <strong className="mono">{santiagoAir.icap.label}</strong> (MP2.5{" "}
                  {santiagoAir.pm25} µg/m³).
                </>
              ) : null}
            </p>
          </div>

          <div className="kpi-grid">
            <Link
              href={latestQuake ? `/sismo/${latestQuake.id}` : "/sismos"}
              className="kpi-card kpi-card--seismic"
              style={{ textDecoration: "none" }}
            >
              <span className="kpi-label">Último sismo ({latestQuake?.source ?? "CSN"})</span>
              <span className="kpi-value kpi-value--crimson">
                M {latestQuake ? latestQuake.magnitude.toFixed(1) : "—"}
              </span>
              <span className="kpi-sub">
                {latestQuake
                  ? `${latestQuake.place} · ${latestQuake.depthKm} km`
                  : "Ver monitor sísmico"}
              </span>
            </Link>

            <Link
              href={
                nextHolidayInfo
                  ? `/feriados/${nextHolidayInfo.holiday.year}/${nextHolidayInfo.holiday.slug}`
                  : "/feriados-2027"
              }
              className="kpi-card kpi-card--teal"
              style={{ textDecoration: "none" }}
            >
              <span className="kpi-label">Próximo feriado legal</span>
              <span className="kpi-value">
                {nextHolidayInfo
                  ? nextHolidayInfo.daysUntil === 0
                    ? "Hoy"
                    : `En ${nextHolidayInfo.daysUntil} d`
                  : "2027"}
              </span>
              <span className="kpi-sub">
                {nextHolidayInfo
                  ? `${nextHolidayInfo.holiday.title} (${formatChileShortDate(
                      nextHolidayInfo.holiday.date
                    )})${nextHolidayInfo.holiday.inalienable ? " · Irrenunciable" : ""}`
                  : "Ver calendario 2027"}
              </span>
            </Link>

            <Link
              href="/calidad-del-aire"
              className="kpi-card kpi-card--slate"
              style={{ textDecoration: "none" }}
            >
              <span className="kpi-label">Calidad del aire · Santiago</span>
              <span className="kpi-value">{santiagoAir?.icap.label ?? "Bueno"}</span>
              <span className="kpi-sub">
                MP2.5: {santiagoAir?.pm25 ?? "—"} µg/m³ · Máx. país:{" "}
                {worstAirCity ? `${worstAirCity.locationName} (${worstAirCity.pm25})` : "—"}
              </span>
            </Link>

            <Link
              href="/clima"
              className="kpi-card kpi-card--teal"
              style={{ textDecoration: "none" }}
            >
              <span className="kpi-label">Clima oficial DMC</span>
              <span className="kpi-value">
                {santiagoWeather ? `${santiagoWeather.temperature}°C` : "—"}
              </span>
              <span className="kpi-sub">
                {santiagoWeather
                  ? `${santiagoWeather.city} · ${santiagoWeather.condition} (${santiagoWeather.humidity}% HR)`
                  : "34 estaciones oficiales"}
              </span>
            </Link>
          </div>

          <SourceBadge meta={quakesEnv.meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <section aria-labelledby="accesos-directos" style={{ marginBottom: "1.75rem" }}>
          <h2 id="accesos-directos">Monitores y Herramientas Ciudadanas</h2>
          <div className="card-grid">
            <Link href="/sismos" className="nav-card">
              <span className="eyebrow">CSN + USGS · Cada 5 min</span>
              <span className="nav-card-title">Sismos Hoy en Chile</span>
              <span className="nav-card-meta">
                Feed unificado con filtros por magnitud y macrozona, profundidad, epicentro y guía
                Mercalli.
              </span>
            </Link>

            <Link href="/feriados-2027" className="nav-card">
              <span className="eyebrow">Ley 19.973 · 17 Feriados</span>
              <span className="nav-card-title">Feriados 2027 y Días Hábiles</span>
              <span className="nav-card-meta">
                Calendario completo 2027, fines de semana largos, irrenunciables y calculadora de
                días hábiles.
              </span>
            </Link>

            <Link href="/calidad-del-aire" className="nav-card">
              <span className="eyebrow">Escala ICAP · 346 Comunas</span>
              <span className="nav-card-title">Calidad del Aire por Comuna</span>
              <span className="nav-card-meta">
                MP2.5, MP10, Ozono y estado ICAP (Bueno a Emergencia) junto al clima y sismos
                cercanos en cada comuna.
              </span>
            </Link>

            <Link href="/clima" className="nav-card">
              <span className="eyebrow">DMC Oficial · 34 Estaciones</span>
              <span className="nav-card-title">Clima Actual en Chile</span>
              <span className="nav-card-meta">
                Temperatura, humedad relativa y cielo actual desde Arica hasta Punta Arenas e Isla
                de Pascua.
              </span>
            </Link>

            <Link href="/restriccion-vehicular" className="nav-card">
              <span className="eyebrow">Región Metropolitana</span>
              <span className="nav-card-title">Restricción Vehicular RM</span>
              <span className="nav-card-meta">
                Verificador por último dígito de patente, calendario mayo–agosto y exenciones Ley de
                Tránsito.
              </span>
            </Link>

            <Link href="/feriados-2026" className="nav-card">
              <span className="eyebrow">Archivo Oficial · 16 Feriados</span>
              <span className="nav-card-title">Feriados Chile 2026</span>
              <span className="nav-card-meta">
                Consulta histórica de feriados 2026 y cálculo de plazos legales entre 2026 y 2027.
              </span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="ultimos-sismos" style={{ marginBottom: "2rem" }}>
          <div className="panel-header">
            <h2 id="ultimos-sismos">Últimos Sismos Registrados en Chile</h2>
            <Link href="/sismos" className="btn btn--secondary">
              Ver monitor completo ({quakesEnv.data.length})
            </Link>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha / Hora (CL)</th>
                  <th>Magnitud</th>
                  <th>Profundidad (km)</th>
                  <th>Referencia / Epicentro</th>
                  <th>Macrozona</th>
                  <th>Fuente</th>
                </tr>
              </thead>
              <tbody>
                {quakesEnv.data.slice(0, 10).map((q) => (
                  <tr key={q.id}>
                    <td className="num-cell">
                      {q.dateChile} {q.timeChile}
                    </td>
                    <td>
                      <span
                        className={`mag-badge ${
                          q.magnitude >= 5
                            ? "mag-badge--strong"
                            : q.magnitude >= 4
                            ? "mag-badge--moderate"
                            : "mag-badge--low"
                        }`}
                      >
                        {q.magnitude.toFixed(1)}
                      </span>
                    </td>
                    <td className="num-cell">{q.depthKm} km</td>
                    <td>
                      <Link href={`/sismo/${q.id}`} style={{ fontWeight: 700 }}>
                        {q.place}
                      </Link>
                    </td>
                    <td>{q.macroRegion}</td>
                    <td>
                      <span className={q.source === "CSN" ? "tag tag--teal" : "tag tag--neutral"}>
                        {q.source}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot variant="in-content" />

        <div className="editorial-layout editorial-layout--sidebar">
          <div>
            <section aria-labelledby="proximos-feriados-2027" style={{ marginBottom: "2rem" }}>
              <div className="panel-header">
                <h2 id="proximos-feriados-2027">Calendario Feriados Chile 2027 (Primer Semestre)</h2>
                <Link href="/feriados-2027" className="btn btn--secondary">
                  Ver los 17 feriados y calculadora
                </Link>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Día</th>
                      <th>Feriado Legal</th>
                      <th>Irrenunciable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming2027.map((h) => (
                      <tr key={h.date}>
                        <td className="num-cell">{h.date}</td>
                        <td>{h.weekday}</td>
                        <td>
                          <Link href={`/feriados/2027/${h.slug}`} style={{ fontWeight: 600 }}>
                            {h.title}
                          </Link>
                        </td>
                        <td>
                          <span
                            className={
                              h.inalienable ? "tag tag--crimson" : "tag tag--neutral"
                            }
                          >
                            {h.inalienable ? "Irrenunciable" : "Normal"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="clima-capitales" style={{ marginBottom: "2rem" }}>
              <div className="panel-header">
                <h2 id="clima-capitales">Clima Actual en Principales Ciudades (DMC)</h2>
                <Link href="/clima" className="btn btn--secondary">
                  Ver las {weatherEnv.data.length} estaciones
                </Link>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ciudad / Estación</th>
                      <th>Temp. (°C)</th>
                      <th>Humedad (%)</th>
                      <th>Condición</th>
                      <th>Hora Reporte</th>
                    </tr>
                  </thead>
                  <tbody>
                    {capitalStations.map((st) => (
                      <tr key={st.code}>
                        <td>
                          <Link href={`/clima/${st.slug}`} style={{ fontWeight: 600 }}>
                            {st.city}
                          </Link>{" "}
                          <span className="mono" style={{ fontSize: "0.75rem", color: "var(--color-ink-muted)" }}>
                            ({st.code})
                          </span>
                        </td>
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

            <section aria-labelledby="comunas-principales" className="panel">
              <div className="panel-header">
                <h2 id="comunas-principales">Monitor por Comuna (346 Comunas de Chile)</h2>
                <Link href="/calidad-del-aire">Buscar todas las comunas →</Link>
              </div>
              <p>
                Consulte la calidad del aire ICAP (MP2.5, MP10 y Ozono), estación meteorológica DMC
                más cercana y sismos recientes en cada una de las 346 comunas de Chile:
              </p>
              <div className="link-mesh">
                {topComunas.map((c) => (
                  <Link key={c.slug} href={`/comuna/${c.slug}`} className="mesh-link">
                    {c.nombreComuna}
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <aside className="sidebar-sticky">
            <div className="panel">
              <h3>Resumen Calidad del Aire (Top Ciudades)</h3>
              <div className="table-wrap" style={{ marginBottom: "0.75rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ciudad</th>
                      <th>MP2.5</th>
                      <th>ICAP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {airEnv.data.slice(0, 8).map((c) => (
                      <tr key={c.slug}>
                        <td>
                          <Link href={`/comuna/${c.slug}`}>{c.locationName}</Link>
                        </td>
                        <td className="num-cell">{c.pm25}</td>
                        <td>
                          <span className={`tag tag--icap-${c.icap.key}`}>
                            {c.icap.label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Link href="/calidad-del-aire" className="btn" style={{ width: "100%" }}>
                Ver monitor completo de aire
              </Link>
            </div>

            <AdSlot variant="sidebar" />

            <div className="notice-box notice-box--warning">
              <strong>Aviso de Seguridad Oficial:</strong> AlertaChile consolida datos públicos con
              fines informativos. Ante sismos fuertes en zona costera o alertas de evacuación,
              siga exclusivamente a{" "}
              <a href="https://www.senapred.cl" target="_blank" rel="noopener noreferrer">
                SENAPRED
              </a>{" "}
              y{" "}
              <a href="https://www.shoa.cl" target="_blank" rel="noopener noreferrer">
                SHOA
              </a>
              .
            </div>
          </aside>
        </div>

        <section aria-labelledby="preguntas-frecuentes" style={{ marginTop: "1.75rem" }}>
          <h2 id="preguntas-frecuentes">Preguntas Frecuentes sobre Alertas y Datos en Chile</h2>
          <div className="faq-list">
            {homeFaqs.map((faq) => (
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
