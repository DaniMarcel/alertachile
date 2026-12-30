import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BusinessDaysCalculator } from "@/components/BusinessDaysCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  computeLongWeekends,
  getAllHolidays2026And2027,
  getHolidaysByYear,
} from "@/lib/data/holidays";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatChileShortDate } from "@/lib/utils/slug";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Feriados Chile 2026 — Calendario Completo, Irrenunciables y Días Hábiles",
  description:
    "Calendario oficial de los 16 feriados legales en Chile 2026: fechas, días irrenunciables (Ley 19.973), fines de semana largos y calculadora de días hábiles 2026–2027.",
  path: "/feriados-2026",
  keywords: [
    "feriados chile 2026",
    "calendario feriados 2026 chile",
    "feriados irrenunciables 2026",
    "dias habiles 2026 chile",
  ],
});

export default async function Feriados2026Page() {
  const [res26, both] = await Promise.all([
    getHolidaysByYear(2026),
    getAllHolidays2026And2027(),
  ]);

  const holidays2026 = res26.data;
  const inalienableList = holidays2026.filter((h) => h.inalienable);
  const longWeekends = computeLongWeekends(holidays2026);

  const faqs = [
    {
      question: "¿Cuántos feriados legales tuvo Chile en 2026?",
      answer: `Durante 2026 Chile registró ${holidays2026.length} feriados legales nacionales, incluidos ${inalienableList.length} feriados irrenunciables del comercio conforme a la Ley 19.973.`,
    },
    {
      question: "¿Dónde revisar los feriados del próximo año 2027?",
      answer:
        "Puede revisar los 17 feriados oficiales de Chile 2027, sus fines de semana largos y el feriado adicional de Fiestas Patrias (viernes 17 de septiembre de 2027) en nuestra página dedicada de Feriados Chile 2027.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Calendario Oficial de Feriados Legales de Chile 2026",
          description:
            "Listado completo de los 16 feriados legales nacionales de Chile durante el año 2026.",
          path: "/feriados-2026",
          dateModified: res26.meta.fetchedAt,
          creatorName: "Legislación Chilena (Ley 19.973 / API Boostr)",
          creatorUrl: "https://api.boostr.cl/holidays/2026.json",
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Feriados Chile 2026", href: "/feriados-2026" },
            ]}
          />
          <span className="eyebrow">Calendario Legal Chile · Año 2026</span>
          <h1>Feriados Chile 2026: Calendario Oficial e Irrenunciables</h1>

          <div className="answer-capsule">
            <p>
              <strong>Resumen 2026:</strong> El calendario oficial 2026 de Chile contempla{" "}
              <strong className="mono">{holidays2026.length} feriados legales</strong>, con{" "}
              <strong className="mono">{inalienableList.length} feriados irrenunciables</strong>.
              ¿Buscas planificar el próximo año? Revisa{" "}
              <Link href="/feriados-2027">
                <strong>Feriados Chile 2027 (17 feriados y fines de semana largos) →</strong>
              </Link>
            </p>
          </div>

          <SourceBadge meta={res26.meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <section aria-labelledby="tabla-feriados-2026" style={{ marginBottom: "2rem" }}>
          <div className="panel-header">
            <h2 id="tabla-feriados-2026">Lista Completa de Feriados Chile 2026</h2>
            <Link href="/feriados-2027" className="btn">
              Ir a Feriados 2027 →
            </Link>
          </div>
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
                {holidays2026.map((h) => (
                  <tr key={h.date}>
                    <td className="num-cell">{h.date}</td>
                    <td>{h.weekday}</td>
                    <td>
                      <Link href={`/feriados/2026/${h.slug}`} style={{ fontWeight: 700 }}>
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

        <section aria-labelledby="fines-largos-2026" style={{ marginBottom: "2rem" }}>
          <h2 id="fines-largos-2026">Fines de Semana Largos y Sándwich 2026</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Motivo</th>
                  <th>Desde</th>
                  <th>Hasta</th>
                  <th>Días</th>
                  <th>Tipo</th>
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
                    <td className="num-cell">{lw.days} días</td>
                    <td>
                      <span
                        className={
                          lw.kind === "Fin de semana largo" ? "tag tag--teal" : "tag tag--amber"
                        }
                      >
                        {lw.kind}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <BusinessDaysCalculator
          holidays={both.all}
          defaultStart="2026-12-01"
          defaultEnd="2027-01-31"
        />

        <AdSlot variant="pre-footer" />
      </div>
    </>
  );
}
