import type { DataMeta } from "@/lib/data/types";
import { formatChileDateTime } from "@/lib/utils/slug";
import styles from "./SourceBadge.module.css";

interface SourceBadgeProps {
  meta: DataMeta;
}

export function SourceBadge({ meta }: SourceBadgeProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.left}>
        <span className={meta.isFallback ? "tag tag--amber" : "tag tag--teal"}>
          {meta.isFallback ? "Respaldo verificado" : "Datos en vivo"}
        </span>
        <span>
          Fuente:{" "}
          <a
            href={meta.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            {meta.sourceName}
          </a>
        </span>
      </div>
      <div className={styles.right}>
        Actualizado:{" "}
        <time dateTime={meta.fetchedAt}>{formatChileDateTime(meta.fetchedAt)} (CL)</time>
      </div>
    </div>
  );
}
