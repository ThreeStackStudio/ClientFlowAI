import { NextResponse } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateTimeSlots } from "@/lib/services/booking-service";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const businessSlug = url.searchParams.get("businessSlug");
  const serviceId = url.searchParams.get("serviceId");
  const staffId = url.searchParams.get("staffId");
  const date = url.searchParams.get("date");

  if (!businessSlug || !serviceId || !date) {
    return NextResponse.json({ error: "businessSlug, serviceId, date are required" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: business } = await supabase.from("businesses").select("id").eq("slug", businessSlug).single();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

  const slots = await generateTimeSlots({
    businessId: business.id,
    serviceId,
    staffId: staffId || null,
    date
  });

  return NextResponse.json({ slots });
}
