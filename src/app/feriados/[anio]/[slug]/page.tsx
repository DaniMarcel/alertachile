import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  getHolidaysByYear,
  getSnapshotHolidays,
} from "@/lib/data/holidays";
import { buildEventJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { diffCalendarDays, formatChileDateLong, getChileTodayIso } from "@/lib/utils/slug";

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  const params26 = getSnapshotHolidays(2026).map((h) => ({ anio: "2026", slug: h.slug }));
  const params27 = getSnapshotHolidays(2027).map((h) => ({ anio: "2027", slug: h.slug }));
  return [...params26, ...params27];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ anio: string; slug: string }>;
}): Promise<Metadata> {
  const { anio, slug } = await params;
  const year = anio === "2026" ? 2026 : anio === "2027" ? 2027 : null;
  if (!year) {
    return buildPageMetadata({
      title: "Feriado no encontrado",
      description: "El feriado solicitado no existe.",
      path: `/feriados/${anio}/${slug}`,
      noIndex: true,
    });
  }

  const { data } = await getHolidaysByYear(year);
  const holiday = data.find((h) => h.slug === slug);
  if (!holiday) {
    return buildPageMetadata({
      title: "Feriado no encontrado",
      description: "El feriado solicitado no existe.",
      path: `/feriados/${anio}/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${holiday.title} ${year} en Chile — ¿Es Feriado Irrenunciable?`,
    description: `${holiday.title} ${year} cae el ${formatChileDateLong(
      holiday.date
    )}. ${
      holiday.inalienable
        ? "Es feriado obligatorio e irrenunciable (Ley 19.973)."
        : "Es feriado legal no irrenunciable; el comercio puede abrir con normalidad."
    }`,
    path: `/feriados/${year}/${holiday.slug}`,
    keywords: [
      `${holiday.title.toLowerCase()} ${year} chile`,
      `es irrenunciable ${holiday.title.toLowerCase()} ${year}`,
      `feriados chile ${year}`,
    ],
  });
}

export default async function FeriadoDetailPage({
  params,
}: {
  params: Promise<{ anio: string; slug: string }>;
}) {
  const { anio, slug } = await params;
  const year = anio === "2026" ? 2026 : anio === "2027" ? 2027 : null;
  if (!year) notFound();

  const { data: holidays, meta } = await getHolidaysByYear(year);
  const index = holidays.findIndex((h) => h.slug === slug);
  if (index === -1) notFound();

  const holiday = holidays[index];
  const prevHoliday = index > 0 ? holidays[index - 1] : null;
  const nextHoliday = index < holidays.length - 1 ? holidays[index + 1] : null;

  const todayIso = getChileTodayIso();
  const delta = diffCalendarDays(todayIso, holiday.date);
  const isLongWeekend = holiday.weekdayIndex === 1 || holiday.weekdayIndex === 5;
  const isSandwichCandidate = holiday.weekdayIndex === 2 || holiday.weekdayIndex === 4;

  const faqs = [
    {
      question: `¿Qué día cae ${holiday.title} en ${year}?`,
      answer: `${holiday.title} en Chile se conmemora el ${formatChileDateLong(
        holiday.date
      )} (${holiday.date}).`,
    },
    {
      question: `¿Es feriado irrenunciable el ${holiday.title} ${year}?`,
      answer: holiday.inalienable
        ? `Sí. ${holiday.title} es un feriado obligatorio e irrenunciable para los trabajadores del comercio en Chile bajo la Ley 19.973. Supermercados, centros comerciales y grandes tiendas permanecen cerrados.`
        : `No. ${holiday.title} es un feriado legal normal (${holiday.extra}), por lo que el comercio, supermercados y malls pueden funcionar habitualmente según sus horarios de día festivo.`,
    },
    {
      question: `¿Forma fin de semana largo ${holiday.title} ${year}?`,
      answer: isLongWeekend
        ? `Sí, al caer en día ${holiday.weekday.toLowerCase()}, conforma un fin de semana largo oficial en Chile.`
        : isSandwichCandidate
        ? `Cae en día ${holiday.weekday.toLowerCase()}, por lo que ofrece la posibilidad de tomar un día sándwich para extender el descanso a 4 días.`
        : `Al caer en día ${holiday.weekday.toLowerCase()}, no genera automáticamente un fin de semana largo de lunes o viernes.`,
    },
  ];

  return (
    <>
      <JsonLd
        data={buildEventJsonLd({
          name: `${holiday.title} ${year} — Feriado Legal Chile`,
          description: `${holiday.title} (${holiday.date}) en Chile. ${holiday.extra}.`,
          startDate: holiday.date,
          locationName: "Chile",
          path: `/feriados/${year}/${holiday.slug}`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: `Feriados ${year}`, href: `/feriados-${year}` },
              { name: holiday.title, href: `/feriados/${year}/${holiday.slug}` },
            ]}
          />
          <span className="eyebrow">Feriado Legal Chile {year} · Ley 19.973</span>
          <h1>
            {holiday.title} {year} en Chile
          </h1>

          <div
            className={`answer-capsule ${
              holiday.inalienable ? "answer-capsule--alert" : ""
            }`}
          >
            <p>
              <strong>Respuesta rápida:</strong> {holiday.title} en {year} cae el{" "}
              <strong>{formatChileDateLong(holiday.date)}</strong> ({holiday.date}).{" "}
              {holiday.inalienable
                ? "Es feriado IRRENUNCIABLE para el comercio (Ley 19.973)."
                : "NO es feriado irrenunciable; el comercio puede operar normalmente."}{" "}
              {delta > 0
                ? `Faltan ${delta} ${delta === 1 ? "día" : "días"} desde hoy (${todayIso}).`
                : delta === 0
                ? "Se celebra hoy."
                : `Ocurrió hace ${Math.abs(delta)} días.`}
            </p>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card kpi-card--teal">
              <span className="kpi-label">Fecha Oficial</span>
              <span className="kpi-value" style={{ fontSize: "1.35rem" }}>
                {holiday.date}
              </span>
              <span className="kpi-sub">{holiday.weekday}</span>
            </div>
            <div
              className={`kpi-card ${
                holiday.inalienable ? "kpi-card--seismic" : "kpi-card--slate"
              }`}
            >
              <span className="kpi-label">Carácter comercial</span>
              <span
                className={`kpi-value ${
                  holiday.inalienable ? "kpi-value--crimson" : ""
                }`}
                style={{ fontSize: "1.35rem" }}
              >
                {holiday.inalienable ? "Irrenunciable" : "Normal"}
              </span>
              <span className="kpi-sub">{holiday.extra}</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Cuenta regresiva</span>
              <span className="kpi-value" style={{ fontSize: "1.35rem" }}>
                {delta > 0 ? `${delta} días` : delta === 0 ? "Hoy" : "Pasado"}
              </span>
              <span className="kpi-sub">Referencia hora Chile ({todayIso})</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Descanso extendido</span>
              <span className="kpi-value" style={{ fontSize: "1.2rem" }}>
                {isLongWeekend
                  ? "Fin de semana largo"
                  : isSandwichCandidate
                  ? "Posible sándwich"
                  : "Día único"}
              </span>
              <span className="kpi-sub">Día de la semana: {holiday.weekday}</span>
            </div>
          </div>

          <SourceBadge meta={meta} />
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <div className="panel prose">
          <h2>Funcionamiento del Comercio y Bancos</h2>
          {holiday.inalienable ? (
            <p>
              Al tratarse de un <strong>feriado obligatorio e irrenunciable</strong> contemplado en
              el artículo 2° de la Ley 19.973, los trabajadores del comercio no están obligados a
              prestar servicios. Permanecen cerrados supermercados, centros comerciales (malls) y
              tiendas de retail. Las únicas excepciones legales son restaurantes, clubes, cines,
              espectáculos, farmacias de turno/urgencia, bencineras con tiendas de conveniencia y
              almacenes atendidos directamente por sus dueños.
            </p>
          ) : (
            <p>
              Este feriado legal <strong>no es irrenunciable</strong>. Los bancos, organismos
              públicos y establecimientos educacionales permanecen cerrados, mientras que el
              comercio, supermercados y centros comerciales pueden abrir en horario habitual de día
              festivo.
            </p>
          )}

          <div className="link-mesh" style={{ marginTop: "1.25rem" }}>
            {prevHoliday && (
              <Link
                href={`/feriados/${year}/${prevHoliday.slug}`}
                className="btn btn--secondary"
              >
                ← Anterior: {prevHoliday.title}
              </Link>
            )}
            <Link href={`/feriados-${year}`} className="btn">
              Ver todos los feriados {year}
            </Link>
            {nextHoliday && (
              <Link
                href={`/feriados/${year}/${nextHoliday.slug}`}
                className="btn btn--secondary"
              >
                Siguiente: {nextHoliday.title} →
              </Link>
            )}
          </div>
        </div>

        <section aria-labelledby="faq-feriado-detalle">
          <h2 id="faq-feriado-detalle">Preguntas Frecuentes</h2>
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
