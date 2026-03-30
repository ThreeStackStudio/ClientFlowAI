import { NextResponse } from "next/server";

import { chatbotMessageSchema } from "@/lib/validators/schemas";
import { respondToBusinessChat } from "@/lib/services/ai-service";
import { runAutomation } from "@/lib/services/automation-service";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = chatbotMessageSchema.parse(json);

    const result = await respondToBusinessChat({
      businessId: parsed.businessId,
      conversationId: parsed.conversationId,
      userMessage: parsed.message
    });

    if (result.escalated) {
      await runAutomation("chatbot_escalation", parsed.businessId, {
        conversation_id: result.conversationId,
        reason: "low_confidence_or_human_request"
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unknown error" }, { status: 500 });
  }
}
