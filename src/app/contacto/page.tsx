import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_CONFIG } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contacto — AlertaChile",
  description:
    "Canales oficiales de contacto editorial, reportes de errores técnicos, consultas sobre privacidad y sugerencias de fuentes de datos abiertos para AlertaChile.",
  path: "/contacto",
});

export default function ContactoPage() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: "Inicio", href: "/" },
              { name: "Contacto", href: "/contacto" },
            ]}
          />
          <span className="eyebrow">Atención Editorial y Técnica</span>
          <h1>Contacto</h1>
        </div>
      </section>

      <div className="container page-section">
        <div className="panel prose">
          <h2>Canales de Comunicación</h2>
          <p>
            Para consultas editoriales, notificación de errores en datos, solicitudes relacionadas
            con protección de datos personales (Ley 19.628 / Ley 21.719) o colaboración técnica en
            datos abiertos de Chile, puede comunicarse por los siguientes medios:
          </p>

          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                <tr>
                  <th>Correo electrónico editorial</th>
                  <td>
                    <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="mono">
                      {SITE_CONFIG.contactEmail}
                    </a>
                  </td>
                </tr>
                <tr>
                  <th>Repositorio técnico e incidencias</th>
                  <td>
                    <a
                      href={`${SITE_CONFIG.githubRepo}/issues`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub Issues · DaniMarcel/alertachile ↗
                    </a>
                  </td>
                </tr>
                <tr>
                  <th>Portal central del ecosistema</th>
                  <td>
                    <a href={SITE_CONFIG.hubUrl} target="_blank" rel="noopener noreferrer">
                      OpenDataChile ↗
                    </a>
                  </td>
                </tr>
                <tr>
                  <th>Plazo estimado de respuesta</th>
                  <td>2 a 5 días hábiles (horario Chile continental).</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="notice-box notice-box--warning">
            <strong>Importante sobre emergencias:</strong> AlertaChile <strong>no atiende emergencias</strong>{" "}
            ni gestiona evacuaciones. Ante una emergencia real en Chile comuníquese de inmediato con
            SAMU (131), Bomberos (132), Carabineros (133), Emergencias Marítimas (137) o revise las
            alertas oficiales de{" "}
            <a href="https://www.senapred.cl" target="_blank" rel="noopener noreferrer">
              SENAPRED
            </a>
            .
          </div>

          <p style={{ marginTop: "1rem", marginBottom: 0 }}>
            También puede revisar nuestra <Link href="/privacidad">Política de Privacidad</Link> y
            los <Link href="/terminos">Términos de Uso</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
