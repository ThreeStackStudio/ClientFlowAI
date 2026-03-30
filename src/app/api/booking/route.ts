import { NextResponse } from "next/server";

import { createBookingSchema } from "@/lib/validators/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createBooking } from "@/lib/services/booking-service";
import { runAutomation } from "@/lib/services/automation-service";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = createBookingSchema.parse(json);
    const supabase = createSupabaseAdminClient();

    const { data: business } = await supabase.from("businesses").select("id").eq("slug", parsed.businessSlug).single();
    if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const { data: customer } = await supabase
      .from("customers")
      .upsert(
        {
          business_id: business.id,
          email: parsed.customerEmail,
          full_name: parsed.customerName,
          phone: parsed.customerPhone
        },
        { onConflict: "business_id,email" }
      )
      .select("id,email")
      .single();

    if (!customer) return NextResponse.json({ error: "Could not create customer" }, { status: 500 });

    const booking = await createBooking({
      businessId: business.id,
      serviceId: parsed.serviceId,
      staffId: parsed.staffId,
      customerId: customer.id,
      startsAt: `${parsed.date}T${parsed.time}:00`,
      notes: parsed.notes
    });

    await runAutomation("booking_created", business.id, {
      booking_id: booking.id,
      customer_email: customer.email,
      booking_start: booking.starts_at
    });

    return NextResponse.json({ booking });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unknown error" }, { status: 500 });
  }
}
