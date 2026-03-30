import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/rbac/permissions";

export default async function AdminPage() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();

  const { data: admin } = await supabase.from("platform_admins").select("profile_id").eq("profile_id", user.id).single();
  if (!admin) redirect("/dashboard");

  const [{ count: businesses }, { count: bookings }, { count: users }, { data: recentBusinesses }] = await Promise.all([
    supabase.from("businesses").select("id", { head: true, count: "exact" }),
    supabase.from("bookings").select("id", { head: true, count: "exact" }),
    supabase.from("profiles").select("id", { head: true, count: "exact" }),
    supabase.from("businesses").select("id,name,slug,created_at,suspended").order("created_at", { ascending: false }).limit(10)
  ]);

  async function toggleSuspension(formData: FormData) {
    "use server";
    const supabase = await createSupabaseServerClient();
    const businessId = String(formData.get("businessId") ?? "");
    const nextState = String(formData.get("nextState") ?? "") === "true";
    await supabase.from("businesses").update({ suspended: nextState }).eq("id", businessId);
    revalidatePath("/admin");
  }

  return (
    <main className="section-container py-8">
      <h1 className="text-3xl font-semibold">Platform Admin</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardTitle>Total businesses</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{businesses ?? 0}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total bookings</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{bookings ?? 0}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total users</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{users ?? 0}</p></CardContent></Card>
      </div>
      <Card className="mt-6">
        <CardHeader><CardTitle>Recent tenant signups</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {(recentBusinesses ?? []).map((business) => (
            <div key={business.id} className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">{business.name}</p>
                <p className="text-muted-foreground">/{business.slug}</p>
              </div>
              <div className="flex items-center gap-3">
                <p>{business.suspended ? "Suspended" : "Active"}</p>
                <form action={toggleSuspension}>
                  <input type="hidden" name="businessId" value={business.id} />
                  <input type="hidden" name="nextState" value={business.suspended ? "false" : "true"} />
                  <button className="rounded-md border px-2 py-1 text-xs">
                    {business.suspended ? "Unsuspend" : "Suspend"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
