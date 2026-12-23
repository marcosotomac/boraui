"use client";

import { useEffect, useRef, useState } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { CodeBlock } from "../../registry/boraui/code-block";
import { Composer, type ComposerProps } from "../../registry/boraui/composer";
import { Conversation } from "../../registry/boraui/conversation";
import { Message } from "../../registry/boraui/message";
import { QuestionCard } from "../../registry/boraui/question-card";
import { Reasoning } from "../../registry/boraui/reasoning";
import { Citation, Sources, type Source } from "../../registry/boraui/sources";
import { toast } from "../../registry/boraui/toast";
import { useLoop, wait, type Examples } from "./shared";

const sources: Source[] = [
  { title: "Refund policy", url: "https://example.com/refunds", snippet: "Refunds go back to the original payment method within 5 business days." },
  { title: "Returns by mail", url: "https://help.example.com/returns" },
];

/** Stands in for real speech to text, which would call `heard` the same way. */
function pretendToHear(heard: (text: string, final: boolean) => void) {
  const words = "Tell Ana the refund is on its way and ask if she wants the jacket in blue.".split(" ");
  let count = 0;
  const timer = setInterval(() => {
    count++;
    heard(words.slice(0, count).join(" "), count === words.length);
    if (count === words.length) clearInterval(timer);
  }, 210);
  return () => clearInterval(timer);
}

/** Everything the composer can carry, for the screens that show it whole. */
export function useRichComposer() {
  const [model, setModel] = useState("auto");
  const [freedom, setFreedom] = useState("ask");
  const [folder, setFolder] = useState<string>();
  const say = (title: string) => () => void toast({ title });
  return {
    actions: [
      { label: "Make a plan first", description: "Agree on the steps before it starts", icon: <AgentIcon name="plan" />, onSelect: say("It will show you a plan first") },
      { label: "Use a skill", icon: <AgentIcon name="tool" />, onSelect: say("Opening your skills") },
      { label: "Page from Notion", icon: <AppLogo app="notion" size={16} label={null} />, onSelect: say("Pick a page") },
    ],
    autonomy: { value: freedom, onChange: setFreedom, options: [
      { id: "ask", name: "Ask me first", description: "Prepares everything and waits" },
      { id: "routine", name: "Handle the routine", description: "Asks before anything you can’t undo" },
      { id: "full", name: "Go ahead", description: "Works alone and tells you after" },
    ] },
    models: { value: model, onChange: setModel, options: [
      { id: "auto", name: "Auto", description: "Picks one for each step", logo: <AgentIcon name="handoff" /> },
      { id: "claude", name: "Claude Opus 5.6", description: "Long and careful work", logo: <AiLogo brand="claude" size={17} label={null} /> },
      { id: "gemini", name: "Gemini", description: "Video and long documents", logo: <AiLogo brand="gemini" size={17} label={null} /> },
      { id: "deepseek", name: "DeepSeek", description: "Code at a low price", logo: <AiLogo brand="deepseek" size={17} label={null} /> },
      { id: "kimi", name: "Kimi", description: "Research with many sources", logo: <AiLogo brand="kimi" size={17} label={null} /> },
    ] },
    onDictate: pretendToHear,
    folders: { value: folder, onChange: setFolder, options: [{ id: "launch", name: "Winter launch" }, { id: "support", name: "Customer replies" }, { id: "site", name: "acme-web", logo: <AppLogo app="github" size={16} label={null} /> }] },
    apps: { onClick: say("Opening your apps"), logos: (["gmail", "slack", "google-calendar"] as const).map((app) => <AppLogo key={app} app={app} size={18} label={null} />) },
  } satisfies Partial<ComposerProps>;
}

function ComposerExample() {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 2600);
    return () => clearTimeout(timer);
  }, [busy]);
  const rich = useRichComposer();
  return (
    <Composer
      accept="image/*,.pdf"
      busy={busy}
      onStop={() => setBusy(false)}
      onSend={() => setBusy(true)}
      placeholder="What should we work on?"
      {...rich}
    />
  );
}

function LiveConversation() {
  const text = "Your refund left our side on Monday. Banks usually take up to 5 business days, so it should reach the card by Friday. If it doesn’t, reply here and I’ll open a claim with the bank for you.";
  const words = text.split(" ");
  const [count, setCount] = useState(words.length);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (run === 0) return;
    setCount(0);
    const timer = setInterval(() => setCount((now) => Math.min(words.length, now + 1)), 60);
    return () => clearInterval(timer);
  }, [run, words.length]);
  const streaming = count < words.length;
  return (
    <div className="frame" style={{ height: 300 }}>
      <Conversation busy={streaming} jumpKey={run} label="Example conversation">
        <Message from="user">I returned the jacket last week</Message>
        <Message from="assistant"><p>Thanks, I found it. It was received on Friday.</p></Message>
        <Message from="user">When do I get the money back?</Message>
        <Message from="assistant" streaming={streaming} copyText={text} onRetry={() => setRun(run + 1)}>{words.slice(0, count).join(" ") || "…"}</Message>
      </Conversation>
    </div>
  );
}

function LiveReasoning() {
  const [step, startedAt] = useLoop([4000, 3500]);
  return <Reasoning streaming={step === 0} startedAt={startedAt} durationMs={4000} label="Comparing both plans"><p>The annual plan costs less from the third month on.</p></Reasoning>;
}

function FailingComposer() {
  const tries = useRef(0);
  return <Composer onSend={async () => { await wait(500); if (tries.current++ % 2 === 0) throw new Error("offline"); }} placeholder="Send something. The first try fails." label="Message that fails once" />;
}

const plans = [
  { value: "annual", label: "Annual", description: "Most customers choose it." },
  { value: "monthly", label: "Monthly", description: "Easier to try." },
];

const code = `export function cartTotal(items: Item[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return subtotal + taxFor(subtotal);
}`;

export const chat: Examples = {
  composer: [["Try it", <ComposerExample />], ["A send that fails", <FailingComposer />], ["Text only", <Composer onSend={() => {}} placeholder="Reply" label="Reply" />]],
  message: [
    ["Question and answer", <div className="stack"><Message from="user">Can I change the delivery address?</Message><Message from="assistant" copyText="Yes, until it ships." onRetry={() => {}} onRate={() => {}}><p>Yes, until it ships. Yours leaves tomorrow at 9:00, so there’s still time.</p></Message></div>],
    ["Interrupted", <Message from="assistant" error="The connection was lost before the answer ended." onRetry={() => {}}><p>Yes, until it ships. Yours leaves</p></Message>],
  ],
  conversation: [["Press Try again to see it follow", <LiveConversation />], ["Before the first message", <div className="frame" style={{ height: 160 }}><Conversation label="Empty conversation" empty={<p className="quiet">Ask about an order to get started.</p>}>{null}</Conversation></div>]],
  reasoning: [["Live", <LiveReasoning />], ["Open", <Reasoning durationMs={72_000} defaultOpen><p>The order has two items, and only one was returned.</p><p>So the refund covers the jacket, not the shoes.</p></Reasoning>]],
  sources: [
    ["In an answer", <div className="stack"><Message from="assistant"><p>Refunds take up to 5 business days <Citation number={1} source={sources[0]} />. You can also return by mail <Citation number={2} source={sources[1]} />.</p></Message><Sources items={sources} defaultOpen /></div>],
    ["A link that isn’t safe", <Sources items={[{ title: "Odd document", url: "javascript:alert(1)" }]} defaultOpen />],
  ],
  "question-card": [
    ["One answer", <QuestionCard question="Which plan should the page show first?" options={plans} allowOther onAnswer={() => wait(600)} onSkip={() => {}} />],
    ["Several answers", <QuestionCard question="Where should I publish it?" multiple options={[{ value: "web", label: "Website" }, { value: "mail", label: "Newsletter" }, { value: "x", label: "Social media" }]} onAnswer={() => wait(600)} />],
  ],
  "code-block": [["Code", <CodeBlock title="cart-total.ts" code={code} />]],
};
