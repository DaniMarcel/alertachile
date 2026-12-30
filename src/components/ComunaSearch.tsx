"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface ComunaSearchEntry {
  slug: string;
  nombreComuna: string;
  nombreRegion: string;
  codigoRegion: string;
  poblacionEstimada: number;
}

interface ComunaSearchProps {
  comunas: ComunaSearchEntry[];
  regions: Array<{ codigoRegion: string; nombreRegion: string }>;
}

export function ComunaSearch({ comunas, regions }: ComunaSearchProps) {
  const [query, setQuery] = useState("");
  const [regionCode, setRegionCode] = useState("TODAS");

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    return comunas
      .filter((c) => {
        if (regionCode !== "TODAS" && c.codigoRegion !== regionCode) return false;
        if (!q) return true;
        const nameNorm = c.nombreComuna
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        const regionNorm = c.nombreRegion
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        return nameNorm.includes(q) || regionNorm.includes(q);
      })
      .slice(0, 72);
  }, [comunas, query, regionCode]);

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Buscar entre las 346 comunas de Chile</h2>
        <span className="tag tag--neutral">Directorio comunal completo</span>
      </div>

      <div className="control-bar">
        <div className="field">
          <label htmlFor="comuna-search-input">Comuna</label>
          <input
            id="comuna-search-input"
            type="search"
            placeholder="Ej: Providencia, Temuco, Antofagasta, Valdivia..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="comuna-region-select">Región</label>
          <select
            id="comuna-region-select"
            value={regionCode}
            onChange={(e) => setRegionCode(e.target.value)}
          >
            <option value="TODAS">Todas las 16 regiones ({comunas.length} comunas)</option>
            {regions.map((r) => (
              <option key={r.codigoRegion} value={r.codigoRegion}>
                {r.nombreRegion}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="kpi-sub" style={{ marginBottom: "0.75rem" }}>
        Mostrando <strong className="mono">{filtered.length}</strong> comunas
        {filtered.length === 72 ? " (filtre por nombre o región para afinar)" : ""}.
      </p>

      <div className="link-mesh">
        {filtered.map((c) => (
          <Link key={c.slug} href={`/comuna/${c.slug}`} className="mesh-link">
            {c.nombreComuna}
          </Link>
        ))}
      </div>
    </div>
  );
}
