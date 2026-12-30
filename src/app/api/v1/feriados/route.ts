import { NextRequest, NextResponse } from "next/server";
import {
  computeLongWeekends,
  getAllHolidays2026And2027,
  getHolidaysByYear,
  getNextHoliday,
} from "@/lib/data/holidays";

export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const anioParam = request.nextUrl.searchParams.get("anio");

  if (anioParam === "2026" || anioParam === "2027") {
    const year = anioParam === "2026" ? 2026 : 2027;
    const envelope = await getHolidaysByYear(year);
    return NextResponse.json(
      {
        year,
        count: envelope.data.length,
        source: envelope.meta.sourceName,
        sourceUrl: envelope.meta.sourceUrl,
        updatedAt: envelope.meta.fetchedAt,
        isFallback: envelope.meta.isFallback,
        nextHoliday: getNextHoliday(envelope.data),
        longWeekends: computeLongWeekends(envelope.data),
        data: envelope.data,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  const combined = await getAllHolidays2026And2027();
  return NextResponse.json(
    {
      years: [2026, 2027],
      count: combined.all.length,
      source: combined.meta.sourceName,
      sourceUrl: combined.meta.sourceUrl,
      updatedAt: combined.meta.fetchedAt,
      isFallback: combined.meta.isFallback,
      nextHoliday: getNextHoliday(combined.all),
      longWeekends2027: computeLongWeekends(combined.holidays2027),
      data: {
        "2026": combined.holidays2026,
        "2027": combined.holidays2027,
      },
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
