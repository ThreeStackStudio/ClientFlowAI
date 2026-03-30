import { NextResponse } from "next/server";
import OpenAI from "openai";

import { env } from "@/lib/env";

const canned: Array<{ match: RegExp; response: string }> = [
  {
    match: /(price|pricing|cost)/i,
    response: "LocalFlowAI plans start at $49/mo. You get booking management, AI support, and automation workflows with higher tiers."
  },
  {
    match: /(book|booking|appointment|calendar)/i,
    response: "Yes. You can manage services, staff availability, buffers, blackout dates, and public booking pages per business."
  },
  {
    match: /(chatbot|ai|support)/i,
    response: "Each tenant gets a business-specific AI assistant grounded in services, FAQs, hours, and policies with escalation to human staff."
  },
  {
    match: /(integrat|email|sms|twilio|resend)/i,
    response: "The automation engine is integration-ready. You can plug in providers like Resend or Twilio in the action layer."
  }
];

export async function POST(req: Request) {
  try {
    const { message } = (await req.json()) as { message?: string };
    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const cannedAnswer = canned.find((rule) => rule.match.test(message))?.response;
    if (cannedAnswer) {
      return NextResponse.json({ answer: cannedAnswer });
    }

    if (!env.OPENAI_API_KEY) {
      return NextResponse.json({
        answer:
          "I can answer questions about pricing, bookings, chatbot setup, and automations. Add OPENAI_API_KEY for full free-form demo responses."
      });
    }

    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    const result = await openai.responses.create({
      model: "gpt-5-mini",
      instructions:
        "You are a concise product demo assistant for LocalFlowAI, a blue-themed SaaS for local businesses. Keep answers short, practical, and non-fictional.",
      input: message
    });

    return NextResponse.json({ answer: result.output_text || "I can help with LocalFlowAI product questions." });
  } catch (error) {
    return NextResponse.json(
      { answer: "Demo assistant is temporarily unavailable. Please try again in a moment." },
      { status: 200 }
    );
  }
}
