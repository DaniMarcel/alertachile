import { NextResponse } from "next/server";
import { getWeatherStations } from "@/lib/data/weather";

export const revalidate = 1800;

export async function GET() {
  const envelope = await getWeatherStations();

  return NextResponse.json(
    {
      count: envelope.data.length,
      source: envelope.meta.sourceName,
      sourceUrl: envelope.meta.sourceUrl,
      updatedAt: envelope.meta.fetchedAt,
      isFallback: envelope.meta.isFallback,
      data: envelope.data,
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=7200",
      },
    }
  );
}
