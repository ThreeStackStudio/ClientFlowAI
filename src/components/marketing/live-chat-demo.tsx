"use client";

import { useState } from "react";
import { Bot, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type DemoMessage = {
  role: "user" | "assistant";
  content: string;
};

const starters = ["What can LocalFlowAI automate?", "How does booking work?", "How much does it cost?"];

export function LiveChatDemo() {
  const [messages, setMessages] = useState<DemoMessage[]>([
    {
      role: "assistant",
      content: "Hi! I am the LocalFlowAI assistant. Ask me anything about bookings, AI support, pricing, or automations."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    setMessages((prev) => [...prev, { role: "user", content }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content })
      });
      const data = (await res.json()) as { answer?: string };
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer ?? "I can help with LocalFlowAI product questions." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="glass border-cyan-200/25 bg-[#153d72]/65 text-white shadow-2xl shadow-cyan-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="rounded-md bg-cyan-300/20 p-1 text-cyan-200"><Bot className="h-4 w-4" /></span>
          Live AI Demo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="h-64 space-y-2 overflow-y-auto rounded-xl border border-cyan-200/20 bg-[#0e2f59]/70 p-3 text-sm">
          {messages.map((m, idx) => (
            <div key={`${m.role}-${idx}`} className={m.role === "assistant" ? "text-cyan-50" : "text-cyan-200"}>
              <span className="font-medium">{m.role === "assistant" ? "Assistant" : "You"}:</span> {m.content}
            </div>
          ))}
          {loading ? <p className="text-cyan-100/70">Assistant is typing...</p> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              suppressHydrationWarning
              className="rounded-full border border-cyan-200/25 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100 hover:bg-cyan-300/20"
              type="button"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Ask about features, setup, or pricing"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void sendMessage();
              }
            }}
          />
          <Button type="button" onClick={() => sendMessage()} disabled={loading}>
            <Send className="mr-1 h-4 w-4" /> Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
