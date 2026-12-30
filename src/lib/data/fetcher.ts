import type { DataEnvelope } from "./types";

export interface FetchWithFallbackOptions<TRaw, TOut> {
  url: string;
  secondaryUrl?: string;
  revalidate: number;
  timeoutMs?: number;
  sourceName: string;
  sourceUrl: string;
  validate: (raw: unknown) => raw is TRaw;
  transform: (raw: TRaw) => TOut;
  fallbackData: TOut;
  fallbackFetchedAt: string;
  validateSecondary?: (raw: unknown) => boolean;
  transformSecondary?: (raw: unknown) => TOut;
}

async function fetchJsonWithRetry(url: string, revalidate: number, timeoutMs: number): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        next: { revalidate },
        headers: {
          Accept: "application/json",
          "User-Agent": "AlertaChile/1.0 (+https://github.com/DaniMarcel/alertachile)",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("text/html")) {
        throw new Error("Received HTML maintenance response instead of JSON");
      }

      return await response.json();
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }
  }
  throw lastError;
}

export async function fetchWithFallback<TRaw, TOut>(
  options: FetchWithFallbackOptions<TRaw, TOut>
): Promise<DataEnvelope<TOut>> {
  const timeoutMs = options.timeoutMs ?? 5000;

  try {
    const raw = await fetchJsonWithRetry(options.url, options.revalidate, timeoutMs);
    if (options.validate(raw)) {
      return {
        data: options.transform(raw),
        meta: {
          sourceName: options.sourceName,
          sourceUrl: options.sourceUrl,
          fetchedAt: new Date().toISOString(),
          isFallback: false,
          ttlSeconds: options.revalidate,
        },
      };
    }
  } catch {
    // Fall through to secondary or bundled snapshot
  }

  if (options.secondaryUrl && options.validateSecondary && options.transformSecondary) {
    try {
      const secondaryRaw = await fetchJsonWithRetry(
        options.secondaryUrl,
        options.revalidate,
        timeoutMs
      );
      if (options.validateSecondary(secondaryRaw)) {
        return {
          data: options.transformSecondary(secondaryRaw),
          meta: {
            sourceName: options.sourceName,
            sourceUrl: options.secondaryUrl,
            fetchedAt: new Date().toISOString(),
            isFallback: false,
            ttlSeconds: options.revalidate,
          },
        };
      }
    } catch {
      // Fall through to bundled snapshot
    }
  }

  return {
    data: options.fallbackData,
    meta: {
      sourceName: options.sourceName,
      sourceUrl: options.sourceUrl,
      fetchedAt: options.fallbackFetchedAt,
      isFallback: true,
      ttlSeconds: options.revalidate,
    },
  };
}
