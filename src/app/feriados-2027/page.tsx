import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BusinessDaysCalculator } from "@/components/BusinessDaysCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  computeLongWeekends,
  getAllHolidays2026And2027,
  getNextHoliday,
} from "@/lib/data/holidays";
import { buildDatasetJsonLd, buildEventJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatChileDateLong, formatChileShortDate, getChileTodayIso } from "@/lib/utils/slug";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Feriados Chile 2027 — Calendario Oficial, Irrenunciables y Calculadora de Días Hábiles",
  description:
    "Calendario completo de los 17 feriados legales en Chile 2027: fechas, feriados irrenunciables (Ley 19.973), fines de semana largos, posibles días sándwich y calculadora de días hábiles.",
  path: "/feriados-2027",
  keywords: [
    "feriados chile 2027",
    "calendario feriados 2027 chile",
    "feriados irrenunciables 2027",
    "fines de semana largos 2027 chile",
    "calculadora dias habiles chile",
    "proximo feriado chile",
  ],
});

export default async function Feriados2027Page() {
  const { holidays2027, all, meta } = await getAllHolidays2026And2027();
  const todayIso = getChileTodayIso();
  const nextHoliday = getNextHoliday(holidays2027, todayIso);
  const longWeekends = computeLongWeekends(holidays2027);
  const inalienableList = holidays2027.filter((h) => h.inalienable);
  const confirmedLongWeekends = longWeekends.filter((lw) => lw.kind === "Fin de semana largo");

  const faqs = [
    {
      question: "¿Cuántos feriados tiene Chile en 2027 y cuántos son irrenunciables?",
      answer: `Chile cuenta con ${holidays2027.length} feriados legales nacionales en 2027. De ellos, ${inalienableList.length} son feriados obligatorios e irrenunciables para los trabajadores del comercio según la Ley 19.973: Año Nuevo (1 de enero), Día del Trabajo (1 de mayo), Independencia Nacional (18 de septiembre), Glorias del Ejército (19 de septiembre) y Navidad (25 de diciembre).`,
    },
    {
      question: "¿Cuántos fines de semana largos hay en Chile durante 2027?",
      answer: `En 2027 se registran ${confirmedLongWeekends.length} fines de semana largos confirmados (feriados que caen en viernes o lunes), incluyendo el viernes 17 de septiembre (Feriado Adicional de Fiestas Patrias), Año Nuevo, Semana Santa, Glorias Navales, Pueblos Indígenas, San Pedro y San Pablo, Virgen del Carmen, Encuentro de Dos Mundos y Todos los Santos.`,
    },
    {
      question: "¿Qué comercios pueden abrir en un feriado irrenunciable en Chile?",
      answer:
        "Según la Ley 19.973, durante los feriados irrenunciables solo pueden atender al público locales atendidos por sus propios dueños, clubes, restaurantes, establecimientos de entretenimiento (cines, espectáculos), farmacias de urgencia o de turno, estaciones de servicio y tiendas de conveniencia adosadas a bencineras.",
    },
    {
      question: "¿Cómo se calculan los días hábiles en Chile?",
      answer:
        "Para trámites administrativos (Ley 19.880) y jornadas laborales estándar, los días hábiles son de lunes a viernes excluyendo feriados legales. En procedimientos civiles o judiciales (Código de Procedimiento Civil), el sábado no feriado suele computarse como día hábil. Nuestra calculadora permite alternar entre ambos modos.",
    },
  ];

  const eventSchemas = holidays2027.slice(0, 10).map((h) =>
    buildEventJsonLd({
      name: `${h.title} 2027 (Feriado Chile)`,
      description: `${h.title} — ${h.extra} en Chile (${h.date}).`,
      startDate: h.date,
      locationName: "Chile",
      path: `/feriados/2027/${h.slug}`,
    })
  );

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Calendario Oficial de Feriados Legales de Chile 2027",
          description:
            "Listado de los 17 feriados legales de Chile en 2027 con carácter civil/religioso, condición de irrenunciable (Ley 19.973) y fines de semana largos.",
          path: "/feriados-2027",
          dateModified: meta.fetchedAt,
          creatorName: "Legislación Chilena (Ley 19.973 / API Boostr)",
          creatorUrl: "https://api.boostr.cl/holidays/2027.json",
          keywords: ["feriados 2027", "Chile", "irrenunciables", "días hábiles", "fines de semana largos"],
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />
      <JsonLd data={eventSchemas} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Feriados Chile 2027", href: "/feriados-2027" },
            ]}
          />
          <span className="eyebrow">Calendario Legal Chile · Ley 19.973</span>
          <h1>Feriados Chile 2027: Calendario Oficial, Irrenunciables y Días Hábiles</h1>

          <div className="answer-capsule">
            <p>
              <strong>Resumen oficial 2027:</strong> Chile tiene{" "}
              <strong className="mono">{holidays2027.length} feriados legales</strong> durante 2027,
              de los cuales{" "}
              <strong className="mono">{inalienableList.length} son irrenunciables</strong> y{" "}
              <strong className="mono">{confirmedLongWeekends.length}</strong> generan fines de
              semana largos de 3 días.{" "}
              {nextHoliday ? (
                <>
                  El próximo feriado de 2027 es <strong>{nextHoliday.holiday.title}</strong> el{" "}
                  {formatChileDateLong(nextHoliday.holiday.date)} (en{" "}
                  <strong className="mono">{nextHoliday.daysUntil} días</strong>).
                </>
              ) : null}
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Total feriados 2027</span>
              <span className="kpi-value">{holidays2027.length}</span>
              <span className="kpi-sub">Feriados nacionales oficiales</span>
            </div>
            <div className="kpi-card kpi-card--seismic">
              <span className="kpi-label">Irrenunciables (Ley 19.973)</span>
              <span className="kpi-value kpi-value--crimson">{inalienableList.length}</span>
              <span className="kpi-sub">1 Ene, 1 May, 18–19 Sep, 25 Dic</span>
            </div>
            <div className="kpi-card kpi-card--slate">
              <span className="kpi-label">Fines de semana largos</span>
              <span className="kpi-value">{confirmedLongWeekends.length}</span>
              <span className="kpi-sub">Feriados en viernes o lunes</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Otro año</span>
              <span className="kpi-value" style={{ fontSize: "1.2rem" }}>
                <Link href="/feriados-2026">Ver 2026 →</Link>
              </span>
              <span className="kpi-sub">Archivo completo 16 feriados 2026</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <section aria-labelledby="tabla-feriados-2027" style={{ marginBottom: "2rem" }}>
          <h2 id="tabla-feriados-2027">Calendario Completo de Feriados en Chile 2027</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha (ISO)</th>
                  <th>Día</th>
                  <th>Nombre del Feriado</th>
                  <th>Tipo</th>
                  <th>Irrenunciable</th>
                </tr>
              </thead>
              <tbody>
                {holidays2027.map((h) => (
                  <tr key={h.date}>
                    <td className="num-cell">{h.date}</td>
                    <td>{h.weekday}</td>
                    <td>
                      <Link href={`/feriados/2027/${h.slug}`} style={{ fontWeight: 700 }}>
                        {h.title}
                      </Link>
                    </td>
                    <td>{h.type}</td>
                    <td>
                      <span className={h.inalienable ? "tag tag--crimson" : "tag tag--neutral"}>
                        {h.inalienable ? "Irrenunciable" : "No irrenunciable"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="fines-de-semana-largos-2027" style={{ marginBottom: "2rem" }}>
          <h2 id="fines-de-semana-largos-2027">Fines de Semana Largos y Días Sándwich en Chile 2027</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Motivo</th>
                  <th>Desde</th>
                  <th>Hasta</th>
                  <th>Días</th>
                  <th>Clasificación</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {longWeekends.map((lw) => (
                  <tr key={`${lw.startDate}-${lw.title}`}>
                    <td>
                      <strong>{lw.title}</strong>
                    </td>
                    <td className="num-cell">{formatChileShortDate(lw.startDate)}</td>
                    <td className="num-cell">{formatChileShortDate(lw.endDate)}</td>
                    <td className="num-cell">
                      <strong>{lw.days} días</strong>
                    </td>
                    <td>
                      <span
                        className={
                          lw.kind === "Fin de semana largo" ? "tag tag--teal" : "tag tag--amber"
                        }
                      >
                        {lw.kind}
                      </span>
                    </td>
                    <td>{lw.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot variant="in-content" />

        <BusinessDaysCalculator
          holidays={all}
          defaultStart="2027-01-01"
          defaultEnd="2027-03-31"
        />

        <section aria-labelledby="faq-feriados-2027" style={{ marginTop: "1.75rem" }}>
          <h2 id="faq-feriados-2027">Preguntas Frecuentes sobre Feriados 2027 en Chile</h2>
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
