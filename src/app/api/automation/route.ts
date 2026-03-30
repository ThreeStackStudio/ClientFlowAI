import { NextResponse } from "next/server";

import { runAutomation } from "@/lib/services/automation-service";
import { automationRuleSchema } from "@/lib/validators/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const { businessId, eventType, payload } = await req.json();
    await runAutomation(eventType, businessId, payload ?? {});
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    const { ruleId, ...raw } = await req.json();
    const parsed = automationRuleSchema.parse(raw);
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
      .from("automation_rules")
      .update({
        name: parsed.name,
        event_type: parsed.eventType,
        action_type: parsed.actionType,
        config: parsed.config,
        active: parsed.active
      })
      .eq("id", ruleId)
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json({ rule: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
