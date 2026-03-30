import { addMinutes, format, parseISO, set } from "date-fns";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface SlotInput {
  businessId: string;
  serviceId: string;
  staffId?: string | null;
  date: string;
}

export async function generateTimeSlots({ businessId, serviceId, staffId, date }: SlotInput) {
  const supabase = createSupabaseAdminClient();

  const [{ data: service }, { data: hours }, { data: blackout }, { data: bookings }] = await Promise.all([
    supabase.from("services").select("duration_min, buffer_min").eq("id", serviceId).eq("business_id", businessId).single(),
    supabase
      .from("business_hours")
      .select("opens_at, closes_at, is_closed")
      .eq("business_id", businessId)
      .eq("weekday", new Date(date).getDay())
      .single(),
    supabase.from("blackout_dates").select("id").eq("business_id", businessId).eq("date", date),
    supabase
      .from("bookings")
      .select("starts_at, ends_at")
      .eq("business_id", businessId)
      .eq("staff_id", staffId ?? null)
      .gte("starts_at", `${date}T00:00:00`)
      .lte("ends_at", `${date}T23:59:59`)
      .in("status", ["pending", "confirmed"])
  ]);

  if (!service || !hours || hours.is_closed || (blackout?.length ?? 0) > 0) return [];

  const [openH, openM] = hours.opens_at.split(":").map(Number);
  const [closeH, closeM] = hours.closes_at.split(":").map(Number);

  let cursor = set(new Date(date), { hours: openH, minutes: openM, seconds: 0, milliseconds: 0 });
  const closing = set(new Date(date), { hours: closeH, minutes: closeM, seconds: 0, milliseconds: 0 });
  const step = 15;
  const duration = service.duration_min + service.buffer_min;
  const slots: string[] = [];

  while (addMinutes(cursor, duration) <= closing) {
    const start = cursor;
    const end = addMinutes(start, duration);

    const overlaps = (bookings ?? []).some((b) => {
      const existingStart = parseISO(b.starts_at);
      const existingEnd = parseISO(b.ends_at);
      return start < existingEnd && end > existingStart;
    });

    if (!overlaps) slots.push(format(start, "HH:mm"));
    cursor = addMinutes(cursor, step);
  }

  return slots;
}

export async function createBooking(input: {
  businessId: string;
  serviceId: string;
  staffId?: string | null;
  customerId: string;
  startsAt: string;
  notes?: string;
}) {
  const supabase = createSupabaseAdminClient();
  const { data: service } = await supabase
    .from("services")
    .select("duration_min, price_cents, buffer_min")
    .eq("id", input.serviceId)
    .single();

  if (!service) throw new Error("Service not found");

  const startsAt = new Date(input.startsAt);
  const endsAt = addMinutes(startsAt, service.duration_min + service.buffer_min);

  const { data: overlap } = await supabase
    .from("bookings")
    .select("id")
    .eq("business_id", input.businessId)
    .eq("staff_id", input.staffId ?? null)
    .lt("starts_at", endsAt.toISOString())
    .gt("ends_at", startsAt.toISOString())
    .in("status", ["pending", "confirmed"])
    .limit(1);

  if (overlap && overlap.length > 0) throw new Error("Selected slot is no longer available");

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      business_id: input.businessId,
      service_id: input.serviceId,
      staff_id: input.staffId ?? null,
      customer_id: input.customerId,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: "confirmed",
      notes: input.notes ?? null,
      total_cents: service.price_cents
    })
    .select("*")
    .single();

  if (error) throw error;

  await supabase.from("booking_events").insert({
    booking_id: booking.id,
    event_type: "booking_created",
    payload: { source: "public_booking" }
  });

  return booking;
}
