import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container page-section">
      <div className="panel" style={{ maxWidth: "680px", marginInline: "auto" }}>
        <span className="eyebrow">Error 404</span>
        <h1>Página o registro no encontrado</h1>
        <p>
          El sismo, comuna, feriado o estación solicitada no existe o salió de la ventana de
          registros recientes. Puede navegar directamente a los monitores en vivo:
        </p>
        <div className="link-mesh" style={{ marginTop: "1rem" }}>
          <Link href="/" className="btn">
            Ir al Boletín Principal
          </Link>
          <Link href="/sismos" className="btn btn--secondary">
            Sismos Hoy
          </Link>
          <Link href="/feriados-2027" className="btn btn--secondary">
            Feriados 2027
          </Link>
          <Link href="/calidad-del-aire" className="btn btn--secondary">
            Calidad del Aire
          </Link>
          <Link href="/clima" className="btn btn--secondary">
            Clima DMC
          </Link>
        </div>
      </div>
    </div>
  );
}
