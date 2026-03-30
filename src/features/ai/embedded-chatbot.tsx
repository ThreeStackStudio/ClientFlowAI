"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Msg = { role: "user" | "assistant"; content: string };

export function EmbeddedChatbot({ businessId, greeting }: { businessId: string; greeting: string }) {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: greeting }]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();

  async function send() {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: input }]);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, conversationId, message: input })
    });

    const json = await res.json();
    setConversationId(json.conversationId);
    setMessages((prev) => [...prev, { role: "assistant", content: json.answer ?? "I could not answer that right now." }]);
    setInput("");
  }

  return (
    <Card className="glass">
      <CardHeader><CardTitle>Ask our AI assistant</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="max-h-64 space-y-2 overflow-y-auto rounded-md border p-3 text-sm">
          {messages.map((m, i) => (
            <div key={`${m.role}-${i}`} className={m.role === "assistant" ? "text-foreground" : "text-muted-foreground"}>
              <span className="font-medium">{m.role === "assistant" ? "Assistant" : "You"}:</span> {m.content}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about services, pricing, or booking rules" />
          <Button type="button" onClick={send}>Send</Button>
        </div>
      </CardContent>
    </Card>
  );
}
