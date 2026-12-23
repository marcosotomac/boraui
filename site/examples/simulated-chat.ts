"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatPart } from "../../registry/boraui/agent-chat";
import { wait } from "./shared";

const first: ChatMessage[] = [
  { id: "u1", from: "user", parts: [{ type: "text", text: "Ana’s jacket arrived damaged. Can you sort it out?" }] },
  {
    id: "a1", from: "assistant",
    parts: [
      { type: "reasoning", text: "The order is 12 days old, so it’s inside the 30 days for returns.", durationMs: 3000 },
      { type: "tool", id: "t1", title: "Find the order", summary: "10482, delivered Dec 10", status: "success", durationMs: 620, input: { customer: "Ana", item: "jacket" }, output: { order: 10482, total: 48, currency: "USD" } },
      { type: "text", text: "I found it. The jacket cost $48.00, and the policy covers damaged items for 30 days." },
      { type: "sources", items: [{ title: "Refund policy", url: "https://example.com/refunds" }] },
      { type: "approval", id: "p1", title: "Refund $48.00 to Ana?", description: "The money goes back to the original card.", details: [{ label: "Order", value: "10482" }], approveLabel: "Refund", status: "pending" },
    ],
  },
];

/** A scripted assistant for the demos. A real app gets all of this from its API. */
export function useSimulatedChat() {
  const [messages, setMessages] = useState(first);
  const [busy, setBusy] = useState(false);
  const run = useRef(0);
  const nextId = useRef(1);
  useEffect(() => () => void run.current++, []);

  async function answer(before: ChatPart[], text: string, prefix: ChatPart[] = []) {
    const mine = ++run.current;
    const id = `answer-${nextId.current++}`;
    const show = (parts: ChatPart[]) => setMessages((all) => [...all.filter((message) => message.id !== id), { id, from: "assistant", parts }]);
    setBusy(true);
    show(before);
    await wait(1800);
    const words = text.split(" ");
    for (let count = 1; count <= words.length; count++) {
      if (run.current !== mine) return;
      show([...prefix, { type: "text", text: words.slice(0, count).join(" ") }]);
      await wait(45);
    }
    if (run.current === mine) setBusy(false);
  }

  return {
    messages,
    busy,
    onSend: ({ text, files }: { text: string; files: File[] }) => {
      const sent = [text, files.length ? `Attached: ${files.map((file) => file.name).join(", ")}` : ""].filter(Boolean).join("\n");
      setMessages((all) => [...all, { id: `sent-${nextId.current++}`, from: "user", parts: [{ type: "text", text: sent }] }]);
      void answer([{ type: "reasoning", streaming: true, startedAt: Date.now() }], "This is a scripted demo, so I can’t really answer that. In your app, this text comes from your model, word by word, and the view follows it unless you scroll up.", [{ type: "reasoning", durationMs: 1800 }]);
    },
    onStop: () => {
      run.current++;
      setBusy(false);
    },
    onDecide: async (id: string, approved: boolean) => {
      await wait(600);
      setMessages((all) => all.map((message) => ({ ...message, parts: message.parts.map((part) => (part.type === "approval" && part.id === id ? { ...part, status: approved ? "approved" : "denied" } : part)) })));
      if (approved) void answer([{ type: "tool", id: "t2", title: "Refund the order", summary: "$48.00", status: "running", startedAt: Date.now() }], "Done. Ana gets $48.00 back within 5 business days, and I sent the confirmation.", [{ type: "tool", id: "t2", title: "Refund the order", summary: "$48.00", status: "success", durationMs: 1800 }]);
      else void answer([{ type: "reasoning", streaming: true, startedAt: Date.now() }], "Understood, I won’t refund it. Would you rather offer a replacement?");
    },
  };
}
