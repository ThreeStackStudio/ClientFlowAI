import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function getBusinessInsights(businessId: string) {
  const supabase = createSupabaseAdminClient();

  const [{ data: bookings }, { data: conversations }, { data: services }] = await Promise.all([
    supabase.from("bookings").select("status, starts_at, service_id, customer_id").eq("business_id", businessId),
    supabase.from("conversations").select("status").eq("business_id", businessId),
    supabase.from("services").select("id, name").eq("business_id", businessId)
  ]);

  const total = bookings?.length ?? 0;
  const noShowRate = total === 0 ? 0 : (bookings?.filter((b) => b.status === "no_show").length ?? 0) / total;

  const serviceCounts = new Map<string, number>();
  bookings?.forEach((b) => serviceCounts.set(b.service_id, (serviceCounts.get(b.service_id) ?? 0) + 1));

  const topServiceId = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const mostBookedService = services?.find((s) => s.id === topServiceId)?.name ?? "N/A";

  const hourCounts = new Map<number, number>();
  bookings?.forEach((b) => {
    const hour = new Date(b.starts_at).getHours();
    hourCounts.set(hour, (hourCounts.get(hour) ?? 0) + 1);
  });
  const peakHour = [...hourCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const uniqueCustomers = new Set((bookings ?? []).map((b) => b.customer_id));
  const repeatPercentage = uniqueCustomers.size === 0 ? 0 : 1 - uniqueCustomers.size / Math.max(total, 1);

  return {
    mostBookedService,
    peakBookingTime: peakHour !== null ? `${peakHour}:00` : "N/A",
    repeatCustomerPercentage: repeatPercentage,
    noShowRate,
    commonChatbotIntent: "Booking changes and service pricing",
    automationSuggestion:
      (conversations?.filter((c) => c.status === "escalated").length ?? 0) > 3
        ? "Enable high-priority escalation alerts"
        : "Add post-visit review request workflow"
  };
}
