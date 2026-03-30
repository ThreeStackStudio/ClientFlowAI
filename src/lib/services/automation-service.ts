import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function runAutomation(eventType: string, businessId: string, payload: Record<string, unknown>) {
  const supabase = createSupabaseAdminClient();
  const { data: rules } = await supabase
    .from("automation_rules")
    .select("id, action_type, config")
    .eq("business_id", businessId)
    .eq("event_type", eventType)
    .eq("active", true);

  if (!rules?.length) return [];

  const runs = await Promise.all(
    rules.map(async (rule) => {
      const output = await executeAction(rule.action_type, rule.config, payload);
      const { data } = await supabase
        .from("automation_runs")
        .insert({
          business_id: businessId,
          rule_id: rule.id,
          event_type: eventType,
          status: "completed",
          input_payload: payload,
          output_payload: output
        })
        .select("*")
        .single();
      return data;
    })
  );

  return runs;
}

async function executeAction(actionType: string, config: Record<string, unknown>, payload: Record<string, unknown>) {
  if (actionType === "send_email") {
    return {
      provider: "mock",
      delivered: true,
      subject: config.subject ?? "LocalFlowAI Notification",
      recipient: payload.customer_email ?? payload.admin_email ?? "unknown"
    };
  }

  if (actionType === "create_task") {
    return {
      created: true,
      title: config.title ?? "Automation task",
      priority: config.priority ?? "normal"
    };
  }

  if (actionType === "update_customer_tag") {
    return {
      updated: true,
      tag: config.tag ?? "automated"
    };
  }

  return { notified: true, channel: "dashboard" };
}
