import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types/domain";

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getUserMembership() {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("business_members")
    .select("business_id, role")
    .eq("profile_id", user.id)
    .single();

  return data as { business_id: string; role: Role } | null;
}

export async function requireMembership() {
  const membership = await getUserMembership();
  if (!membership) redirect("/onboarding");
  return membership;
}

export function canManageBusiness(role: Role) {
  return role === "business_admin";
}

export function canManageStaff(role: Role) {
  return role === "business_admin";
}

export function isPlatformOwner(role: Role) {
  return role === "platform_owner";
}
