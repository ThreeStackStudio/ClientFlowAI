import OpenAI from "openai";

import { env } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function getOpenAIClient() {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for AI chat responses.");
  }
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
}

export async function respondToBusinessChat(input: { businessId: string; userMessage: string; conversationId?: string }) {
  const supabase = createSupabaseAdminClient();

  const [{ data: business }, { data: services }, { data: faqs }, { data: aiSettings }] = await Promise.all([
    supabase.from("businesses").select("name, timezone, cancellation_policy").eq("id", input.businessId).single(),
    supabase.from("services").select("name, price_cents, duration_min").eq("business_id", input.businessId).eq("active", true),
    supabase.from("faqs").select("question, answer").eq("business_id", input.businessId),
    supabase
      .from("ai_settings")
      .select("tone, greeting, escalation_threshold, allowed_actions")
      .eq("business_id", input.businessId)
      .single()
  ]);

  const context = {
    business,
    services,
    faqs,
    aiSettings
  };

  const instructions = [
    "You are LocalFlowAI assistant for one local business.",
    "Only answer from provided business data and FAQs.",
    "Never invent hours, prices, policies, or unavailable services.",
    "If unsure or missing data, explicitly say you do not know.",
    "Keep responses concise and booking-oriented.",
    `Preferred tone: ${aiSettings?.tone ?? "friendly"}`
  ].join(" ");

  const openai = getOpenAIClient();

  const result = await openai.responses.create({
    model: "gpt-5-mini",
    instructions,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `Business context JSON: ${JSON.stringify(context)}\n\nCustomer message: ${input.userMessage}`
          }
        ]
      }
    ]
  });

  const answer = result.output_text || "I could not determine that from current business settings.";

  const conversationId =
    input.conversationId ??
    (
      await supabase
        .from("conversations")
        .insert({
          business_id: input.businessId,
          channel: "web_chat",
          status: "open",
          handoff_state: "ai"
        })
        .select("id")
        .single()
    ).data?.id;

  if (!conversationId) throw new Error("Failed to persist conversation");

  await supabase.from("messages").insert([
    { conversation_id: conversationId, sender_type: "customer", content: input.userMessage },
    { conversation_id: conversationId, sender_type: "ai", content: answer }
  ]);

  const shouldEscalate = answer.toLowerCase().includes("do not know") || answer.toLowerCase().includes("human");
  if (shouldEscalate) {
    await supabase
      .from("conversations")
      .update({ status: "escalated", handoff_state: "needs_human" })
      .eq("id", conversationId);
  }

  return { answer, conversationId, escalated: shouldEscalate };
}
