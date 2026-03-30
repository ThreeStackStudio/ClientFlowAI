import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function uploadBusinessLogo(businessId: string, file: File) {
  const supabase = createSupabaseAdminClient();
  const path = `${businessId}/${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabase.storage.from("business-logos").upload(path, file, {
    upsert: true,
    contentType: file.type
  });

  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage.from("business-logos").getPublicUrl(path);

  await supabase.from("businesses").update({ logo_url: publicData.publicUrl }).eq("id", businessId);

  return publicData.publicUrl;
}
