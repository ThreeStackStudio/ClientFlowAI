import Link from "next/link";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function BookingDirectoryPage() {
  const supabase = await createSupabaseServerClient();
  const { data: businesses } = await supabase.from("businesses").select("id,name,slug").eq("suspended", false).limit(20);

  return (
    <main className="section-container py-12">
      <h1 className="text-3xl font-semibold">Public booking pages</h1>
      <div className="mt-6 grid gap-3">
        {(businesses ?? []).map((business) => (
          <Link key={business.id} href={`/book/${business.slug}`} className="rounded-xl border p-4 hover:bg-secondary">
            <p className="font-medium">{business.name}</p>
            <p className="text-sm text-muted-foreground">/book/{business.slug}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
