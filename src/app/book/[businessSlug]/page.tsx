import { notFound } from "next/navigation";

import { EmbeddedChatbot } from "@/features/ai/embedded-chatbot";
import { PublicBookingWidget } from "@/features/booking/public-booking-widget";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function PublicBookingPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("id,name,slug,brand_primary,brand_secondary")
    .eq("slug", businessSlug)
    .single();

  if (!business) return notFound();

  const [{ data: services }, { data: staff }, { data: aiSettings }] = await Promise.all([
    supabase.from("services").select("id,name,duration_min,price_cents").eq("business_id", business.id).eq("active", true),
    supabase.from("staff").select("id,full_name").eq("business_id", business.id).eq("active", true),
    supabase.from("ai_settings").select("greeting").eq("business_id", business.id).single()
  ]);

  return (
    <main className="section-container py-12">
      <div className="mb-8 rounded-2xl border p-6" style={{ background: `linear-gradient(120deg, ${business.brand_primary}22, ${business.brand_secondary}22)` }}>
        <h1 className="text-3xl font-semibold">Book with {business.name}</h1>
        <p className="mt-2 text-muted-foreground">Choose a service, pick a time, and confirm in under a minute.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PublicBookingWidget businessSlug={business.slug} businessId={business.id} services={services ?? []} staff={staff ?? []} />
        <EmbeddedChatbot businessId={business.id} greeting={aiSettings?.greeting ?? `Welcome to ${business.name}!`} />
      </div>
    </main>
  );
}
