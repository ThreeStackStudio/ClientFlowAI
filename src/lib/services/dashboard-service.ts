import { startOfDay, endOfDay } from "date-fns";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireMembership } from "@/lib/rbac/permissions";

export async function getDashboardData() {
  const membership = await requireMembership();
  const supabase = await createSupabaseServerClient();

  const todayStart = startOfDay(new Date()).toISOString();
  const todayEnd = endOfDay(new Date()).toISOString();

  const [businessRes, bookingsTodayRes, upcomingRes, customersRes, conversationsRes, runsRes, staffRes] = await Promise.all([
    supabase.from("businesses").select("*").eq("id", membership.business_id).single(),
    supabase
      .from("bookings")
      .select("id, starts_at, status, total_cents, services(name), customers(full_name)")
      .eq("business_id", membership.business_id)
      .gte("starts_at", todayStart)
      .lte("starts_at", todayEnd)
      .order("starts_at", { ascending: true }),
    supabase
      .from("bookings")
      .select("id, starts_at, status, services(name), customers(full_name)")
      .eq("business_id", membership.business_id)
      .gt("starts_at", todayEnd)
      .order("starts_at", { ascending: true })
      .limit(8),
    supabase.from("customers").select("id", { count: "exact", head: true }).eq("business_id", membership.business_id),
    supabase
      .from("conversations")
      .select("id, status, created_at")
      .eq("business_id", membership.business_id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("automation_runs")
      .select("id, event_type, status, created_at")
      .eq("business_id", membership.business_id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("staff").select("id, full_name, role_title, active").eq("business_id", membership.business_id)
  ]);

  const revenueToday = (bookingsTodayRes.data ?? []).reduce((sum, b) => sum + (b.total_cents ?? 0), 0);

  return {
    membership,
    business: businessRes.data,
    bookingsToday: bookingsTodayRes.data ?? [],
    upcomingBookings: upcomingRes.data ?? [],
    customerCount: customersRes.count ?? 0,
    revenueToday,
    conversations: conversationsRes.data ?? [],
    automationRuns: runsRes.data ?? [],
    staff: staffRes.data ?? []
  };
}

export async function getBusinessScopedData<T>(table: string, select = "*") {
  const membership = await requireMembership();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.from(table).select(select).eq("business_id", membership.business_id);
  if (error) throw error;
  return data as T[];
}
