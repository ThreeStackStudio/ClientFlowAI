import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/rbac/permissions";

export async function POST(req: Request) {
  const user = await requireUser();
  const { businessId, suspended } = await req.json();

  const supabase = await createSupabaseServerClient();
  const { data: admin } = await supabase.from("platform_admins").select("profile_id").eq("profile_id", user.id).single();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { error } = await supabase.from("businesses").update({ suspended }).eq("id", businessId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
