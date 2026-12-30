"use client";

import { useEffect, useRef } from "react";
import styles from "./AdSlot.module.css";

export type AdSlotVariant = "below-answer" | "in-content" | "sidebar" | "pre-footer";

interface AdSlotProps {
  variant: AdSlotVariant;
  slotId?: string;
}

const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() || "";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ variant, slotId }: AdSlotProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!ADSENSE_ID || pushed.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // AdSense script blocked or not yet ready
    }
  }, []);

  // Zero CLS & zero empty boxes when AdSense is not configured
  if (!ADSENSE_ID) {
    return null;
  }

  const variantClass =
    variant === "below-answer"
      ? styles.belowAnswer
      : variant === "in-content"
      ? styles.inContent
      : variant === "sidebar"
      ? styles.sidebar
      : styles.preFooter;

  return (
    <aside
      aria-label="Publicidad"
      className={`${styles.slot} ${variantClass} no-print`}
    >
      <span className={styles.label}>Publicidad</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client={ADSENSE_ID}
        data-ad-slot={slotId || undefined}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
