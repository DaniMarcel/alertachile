import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config/site";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.emergencyStrip}>
        <div className={`container ${styles.emergencyInner}`}>
          <span className={styles.emergencyTitle}>Emergencias Oficiales Chile</span>
          <span className={styles.emergencyItem}>SAMU: 131</span>
          <span className={styles.emergencyItem}>Bomberos: 132</span>
          <span className={styles.emergencyItem}>Carabineros: 133</span>
          <span className={styles.emergencyItem}>PDI: 134</span>
          <span className={styles.emergencyItem}>Emergencias Marítimas (SHOA/Armada): 137</span>
          <span className={styles.emergencyItem}>CONAF Incendios: 130</span>
        </div>
      </div>

      <div className={`container ${styles.grid}`}>
        <div>
          <div className={styles.heading}>{SITE_CONFIG.name}</div>
          <p className={styles.desc}>
            Boletín cívico de telemetría abierta para Chile: sismos recientes (CSN/USGS), feriados
            legales 2026–2027, calidad del aire ICAP en 346 comunas y clima oficial DMC.
          </p>
          <p className={styles.desc}>
            Parte del ecosistema abierto{" "}
            <a
              href={SITE_CONFIG.hubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              OpenDataChile
            </a>
            .
          </p>
        </div>

        <div>
          <div className={styles.heading}>Monitores y Herramientas</div>
          <ul className={styles.list}>
            <li>
              <Link href="/sismos" className={styles.link}>
                Sismos hoy en Chile (CSN + USGS)
              </Link>
            </li>
            <li>
              <Link href="/feriados-2027" className={styles.link}>
                Feriados Chile 2027 y Días Hábiles
              </Link>
            </li>
            <li>
              <Link href="/feriados-2026" className={styles.link}>
                Feriados Chile 2026
              </Link>
            </li>
            <li>
              <Link href="/calidad-del-aire" className={styles.link}>
                Calidad del Aire (346 Comunas)
              </Link>
            </li>
            <li>
              <Link href="/clima" className={styles.link}>
                Clima Oficial DMC (34 Estaciones)
              </Link>
            </li>
            <li>
              <Link href="/restriccion-vehicular" className={styles.link}>
                Restricción Vehicular RM
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className={styles.heading}>Transparencia y Legal</div>
          <ul className={styles.list}>
            {SITE_CONFIG.trustNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className={styles.heading}>Datos Abiertos y APIs</div>
          <ul className={styles.list}>
            <li>
              <a href="/api/v1/sismos" className={styles.link}>
                API JSON Sismos (/api/v1/sismos)
              </a>
            </li>
            <li>
              <a href="/api/v1/feriados" className={styles.link}>
                API JSON Feriados (/api/v1/feriados)
              </a>
            </li>
            <li>
              <a href="/api/v1/clima" className={styles.link}>
                API JSON Clima DMC (/api/v1/clima)
              </a>
            </li>
            <li>
              <a href="/llms.txt" className={styles.link}>
                Índice IA (/llms.txt)
              </a>
            </li>
            <li>
              <a
                href={SITE_CONFIG.hubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                Hub OpenDataChile ↗
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p className={styles.disclaimer}>
          Portal ciudadano independiente de datos abiertos. No afiliado al Gobierno de Chile,
          SENAPRED, SHOA, Centro Sismológico Nacional (CSN), Dirección Meteorológica de Chile (DMC)
          ni Ministerio del Medio Ambiente. Ante emergencias reales o alertas de tsunami, siga
          exclusivamente las instrucciones oficiales de SENAPRED y SHOA.
        </p>
        <div>
          © {new Date().getFullYear()} {SITE_CONFIG.name} · Fuentes oficiales citadas en cada página.
        </div>
      </div>
    </footer>
  );
}
