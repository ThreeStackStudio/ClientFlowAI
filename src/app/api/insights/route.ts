import { NextResponse } from "next/server";

import { getBusinessInsights } from "@/lib/services/insights-service";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const businessId = url.searchParams.get("businessId");
  if (!businessId) return NextResponse.json({ error: "businessId required" }, { status: 400 });

  const insights = await getBusinessInsights(businessId);
  return NextResponse.json({ insights });
}
