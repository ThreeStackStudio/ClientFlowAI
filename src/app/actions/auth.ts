"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validators/schemas";
import { requireUser } from "@/lib/rbac/permissions";

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}` as any);

  redirect(next as any);
}

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`
    }
  });

  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}` as any);
  redirect("/login?success=verify-email");
}

export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/login`
  });

  if (error) redirect(`/forgot-password?error=${encodeURIComponent(error.message)}` as any);
  redirect("/login?success=reset-link-sent");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function completeOnboardingAction(formData: FormData) {
  const user = await requireUser();
  const parsed = onboardingSchema.parse({
    businessName: String(formData.get("businessName") ?? ""),
    businessType: String(formData.get("businessType") ?? ""),
    businessSlug: String(formData.get("businessSlug") ?? ""),
    timezone: String(formData.get("timezone") ?? ""),
    primaryColor: String(formData.get("primaryColor") ?? "#4f46e5"),
    secondaryColor: String(formData.get("secondaryColor") ?? "#14b8a6"),
    cancellationPolicy: String(formData.get("cancellationPolicy") ?? ""),
    services: JSON.parse(String(formData.get("services") ?? "[]")),
    staff: JSON.parse(String(formData.get("staff") ?? "[]"))
  });
  const supabase = await createSupabaseServerClient();

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      name: parsed.businessName,
      type: parsed.businessType,
      slug: parsed.businessSlug,
      timezone: parsed.timezone,
      brand_primary: parsed.primaryColor,
      brand_secondary: parsed.secondaryColor,
      cancellation_policy: parsed.cancellationPolicy
    })
    .select("id")
    .single();

  if (businessError || !business) {
    redirect(`/onboarding?error=${encodeURIComponent(businessError?.message ?? "Could not create business")}` as any);
  }

  await supabase.from("business_members").insert({
    business_id: business.id,
    profile_id: user.id,
    role: "business_admin"
  });

  if (parsed.staff.length > 0) {
    await supabase.from("staff").insert(
      parsed.staff.map((member) => ({
        business_id: business.id,
        full_name: member.fullName,
        email: member.email,
        role_title: member.roleTitle
      }))
    );
  }

  if (parsed.services.length > 0) {
    await supabase.from("services").insert(
      parsed.services.map((svc) => ({
        business_id: business.id,
        name: svc.name,
        duration_min: svc.durationMin,
        price_cents: svc.priceCents,
        buffer_min: svc.bufferMin,
        active: true
      }))
    );
  }

  await supabase.from("ai_settings").insert({
    business_id: business.id,
    tone: "friendly",
    greeting: `Welcome to ${parsed.businessName}! How can I help today?`,
    escalation_threshold: 2,
    allowed_actions: ["faq", "booking_guide", "handoff"]
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

