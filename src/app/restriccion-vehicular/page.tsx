import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { RestriccionChecker } from "@/components/RestriccionChecker";
import {
  RESTRICCION_RM_EXEMPTIONS,
  RESTRICCION_RM_SCHEDULE,
  RESTRICCION_RM_ZONE_COMUNAS,
} from "@/lib/data/restriccion";
import { buildFaqJsonLd, buildGovernmentServiceJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 86400;

export const metadata = buildPageMetadata({
  title: "Restricción Vehicular Santiago RM — Calendario, Dígitos y Exenciones",
  description:
    "Guía completa y verificador interactivo de Restricción Vehicular en Santiago (Región Metropolitana, mayo a agosto): calendario lunes a viernes, catalíticos, sin sello verde y exenciones Ley de Tránsito.",
  path: "/restriccion-vehicular",
  keywords: [
    "restriccion vehicular hoy santiago",
    "restriccion vehicular 2027 rm",
    "calendario restriccion vehicular santiago",
    "digitos restriccion vehicular",
    "exenciones restriccion vehicular chile",
  ],
});

const FAQS = [
  {
    question: "¿En qué fechas y horarios rige la restricción vehicular en Santiago?",
    answer:
      "La restricción vehicular permanente en la Región Metropolitana rige cada año entre el 1 de mayo y el 31 de agosto, de lunes a viernes hábiles (excepto festivos), entre las 07:30 y las 21:00 horas.",
  },
  {
    question: "¿Qué comunas abarca la zona de restricción vehicular RM?",
    answer:
      "Abarca la totalidad de las 32 comunas de la Provincia de Santiago, además de las comunas de Puente Alto y San Bernardo (dentro y fuera del anillo Américo Vespucio para catalíticos pre-septiembre 2011).",
  },
  {
    question: "¿Qué autos NO tienen restricción vehicular permanente en Santiago?",
    answer:
      "No tienen restricción permanente los vehículos catalíticos inscritos a partir del 1 de septiembre de 2011 (salvo medidas extraordinarias en episodios críticos), los vehículos eléctricos y cero emisiones, el transporte público, escolar, de emergencias y vehículos acreditados para personas con discapacidad.",
  },
  {
    question: "¿Dónde confirmo la resolución exenta oficial de dígitos del año en curso?",
    answer:
      "El Ministerio de Transportes y Telecomunicaciones (mtt.gob.cl) y la Seremi de Transportes RM publican cada abril la resolución oficial con los dígitos definitivos de la temporada y comunican diariamente cualquier dígito adicional por Preemergencia o Emergencia Ambiental.",
  },
];

export default function RestriccionVehicularPage() {
  return (
    <>
      <JsonLd
        data={buildGovernmentServiceJsonLd({
          name: "Guía Informativa Restricción Vehicular Región Metropolitana",
          description:
            "Calendario de referencia, verificador interactivo de dígitos y exenciones legales de la restricción vehicular de Santiago (mayo–agosto).",
          serviceType: "Información de Tránsito y Gestión de Episodios Críticos",
          areaServed: "Región Metropolitana de Santiago, Chile",
          path: "/restriccion-vehicular",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />

      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Restricción Vehicular RM", href: "/restriccion-vehicular" },
            ]}
          />
          <span className="eyebrow">Plan de Descontaminación Atmosférica · Región Metropolitana</span>
          <h1>Restricción Vehicular Santiago RM: Verificador de Dígitos y Calendario</h1>

          <div className="answer-capsule">
            <p>
              <strong>Regla vigente en la Región Metropolitana:</strong> La restricción vehicular
              permanente opera entre el <strong>1 de mayo y el 31 de agosto</strong>, de lunes a
              viernes hábiles (sin feriados) entre las <strong className="mono">07:30 y 21:00 h</strong>,
              en toda la Provincia de Santiago más Puente Alto y San Bernardo. Aplica a vehículos
              catalíticos inscritos antes del 1 de septiembre de 2011 (2 dígitos diarios), motos
              anteriores a septiembre de 2010 y vehículos sin sello verde (4 dígitos diarios).
            </p>
          </div>
        </div>
      </section>

      <div className="container page-section">
        <AdSlot variant="below-answer" />

        <RestriccionChecker />

        <section className="panel" aria-labelledby="calendario-restriccion">
          <h2 id="calendario-restriccion">Calendario Referencial de Dígitos (Lunes a Viernes)</h2>
          <p>
            Distribución semanal de referencia según el Plan de Prevención y Descontaminación
            Atmosférica (PPDA RM). Verifique siempre la resolución exenta publicada por el{" "}
            <a href="https://www.mtt.gob.cl" target="_blank" rel="noopener noreferrer">
              Ministerio de Transportes y Telecomunicaciones (MTT)
            </a>{" "}
            al inicio de cada temporada de mayo.
          </p>
          <div className="table-wrap" style={{ marginBottom: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Día hábil</th>
                  <th>Catalíticos pre-Sept 2011</th>
                  <th>Motos pre-Sept 2010</th>
                  <th>Sin Sello Verde</th>
                  <th>Horario</th>
                </tr>
              </thead>
              <tbody>
                {RESTRICCION_RM_SCHEDULE.map((row) => (
                  <tr key={row.dayIndex}>
                    <td>
                      <strong>{row.dayName}</strong>
                    </td>
                    <td className="num-cell">
                      <strong>{row.cataliticosPre2011.join(" y ")}</strong>
                    </td>
                    <td className="num-cell">{row.motosPre2010.join(" y ")}</td>
                    <td className="num-cell">{row.sinSelloVerde.join(", ")}</td>
                    <td className="num-cell">07:30 – 21:00 h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot variant="in-content" />

        <div className="editorial-layout" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
          <section className="panel" aria-labelledby="perimetro-rm">
            <h2 id="perimetro-rm">Perímetro Territorial de Aplicación</h2>
            <ul style={{ paddingLeft: "1.25rem", marginBottom: "1rem" }}>
              {RESTRICCION_RM_ZONE_COMUNAS.map((item) => (
                <li key={item} style={{ marginBottom: "0.45rem" }}>
                  {item}
                </li>
              ))}
            </ul>
            <p style={{ marginBottom: 0 }}>
              Revise el estado diario de MP2.5 en{" "}
              <Link href="/comuna/santiago">Santiago</Link>,{" "}
              <Link href="/comuna/puente-alto">Puente Alto</Link>,{" "}
              <Link href="/comuna/maipu">Maipú</Link>,{" "}
              <Link href="/comuna/san-bernardo">San Bernardo</Link> o en{" "}
              <Link href="/calidad-del-aire">Calidad del Aire Chile</Link>.
            </p>
          </section>

          <section className="panel" aria-labelledby="exenciones-ley">
            <h2 id="exenciones-ley">Exenciones Legales (Ley de Tránsito y PPDA)</h2>
            <ul style={{ paddingLeft: "1.25rem", marginBottom: 0 }}>
              {RESTRICCION_RM_EXEMPTIONS.map((item) => (
                <li key={item} style={{ marginBottom: "0.45rem" }}>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="faq-restriccion" style={{ marginTop: "1rem" }}>
          <h2 id="faq-restriccion">Preguntas Frecuentes sobre Restricción Vehicular RM</h2>
          <div className="faq-list">
            {FAQS.map((f) => (
              <details key={f.question} className="faq-item" open>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <AdSlot variant="pre-footer" />
      </div>
    </>
  );
}
