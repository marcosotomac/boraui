"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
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
  { title: "Refund policy, 2026", url: "https://www.notion.so/refund-policy", snippet: "Refunds go back to the original payment method within 5 business days.", logo: <AppLogo app="notion" size={16} label={null} /> },
  { title: "Refund 4821", url: "https://dashboard.stripe.com/refunds", snippet: "$84.00 sent on Monday, December 21.", logo: <AppLogo app="stripe" size={16} label={null} /> },
  { title: "Ana in #returns", url: "https://slack.com/archives/returns", snippet: "The jacket arrived on Friday, with its tags. We can close this one.", logo: <AppLogo app="slack" size={16} label={null} /> },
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

const support = <AgentMark name="Support" size={30} label={null} />;
const drafts = [
  "Yes, until it ships. Yours leaves tomorrow at 9:00, so there’s still time. Where should it go?",
  "You can, and there’s no hurry: the parcel leaves tomorrow at 9:00. Send me the new address and I’ll print the label again.",
];

function LiveMessage() {
  const [version, setVersion] = useState(2);
  const [count, setCount] = useState(Infinity);
  const words = drafts[version - 1].split(" ");
  const streaming = count < words.length;
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setCount(count + 1), 70);
    return () => clearTimeout(timer);
  }, [streaming, count]);
  return (
    <div className="stack" style={{ gap: 18 }}>
      <Message from="user">Can I change the delivery address?</Message>
      <Message key={version} from="assistant" mark={support} name="Support" time="9:41" streaming={streaming} copyText={words.join(" ")} onRetry={() => { setVersion(version === 1 ? 2 : 1); setCount(1); }}
        versions={{ current: version, total: 2, onChange: (next) => { setVersion(next); setCount(Infinity); } }} onRate={() => {}} reasons={["Not true", "Too long", "Wrong tone"]}>
        <p>{words.slice(0, count).join(" ")}</p>
      </Message>
    </div>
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
    <div className="frame" style={{ height: 400 }}>
      <Conversation trail busy={streaming} jumpKey={run} label="Example conversation">
        <Message from="user">I returned the jacket last week. Did it arrive?</Message>
        <Message from="assistant" mark={support} name="Support"><p>It did. The warehouse received it on Friday, with its tags, so the return is approved.</p><p>You don’t need to send anything else.</p></Message>
        <Message from="user">Do I pay for the shipping?</Message>
        <Message from="assistant" mark={support} name="Support"><p>No. The label was free, and the $6.00 you paid for the first delivery comes back too.</p></Message>
        <Message from="user">Could I get it in blue instead?</Message>
        <Message from="assistant" mark={support} name="Support"><p>There are two left in your size. I can keep one for you until Sunday, and you decide when the money is back.</p></Message>
        <Message from="user">When do I get the money back?</Message>
        <Message from="assistant" mark={support} name="Support" streaming={streaming} copyText={text} onRetry={() => setRun(run + 1)}><p>{words.slice(0, count).join(" ")}</p></Message>
      </Conversation>
    </div>
  );
}

const thinking = [
  { title: "Read both plans", detail: "Monthly is $24. Annual is $228, paid once.", logo: <AppLogo app="notion" size={17} label={null} /> },
  { title: "Looked at how you use it", detail: "You were active in 11 of the last 12 months.", logo: <AppLogo app="stripe" size={17} label={null} /> },
  { title: "Did the sums", detail: "Annual costs less from the tenth month on, so it saves you $36." },
];

function LiveReasoning() {
  const [step, startedAt] = useLoop([2200, 2200, 2200, 5200]);
  const [began, setBegan] = useState<number>();
  const streaming = step < 3;
  useEffect(() => { if (step === 0) setBegan(startedAt); }, [step, startedAt]);
  return <div style={{ width: "100%", minHeight: 226 }}><Reasoning defaultOpen streaming={streaming} startedAt={began} durationMs={6600} label={["Reading both plans", "Looking at how you use it", "Doing the sums"][step] ?? "Thinking"} steps={thinking.slice(0, step + 1)} /></div>;
}

function FailingComposer() {
  const tries = useRef(0);
  return <Composer onSend={async () => { await wait(500); if (tries.current++ % 2 === 0) throw new Error("offline"); }} placeholder="Send something. The first try fails." label="Message that fails once" />;
}

/** Small drawings of a page, one for each way to show the plans. */
const sketch = (tone: string, body: ReactNode) => <svg viewBox="0 0 120 84"><path fill={tone} d="M0 0h120v84H0z" /><path stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" d="M42 13h36" /><g fill="#fff">{body}</g></svg>;
const layouts = [
  { value: "side", label: "Side by side", description: "Easy to compare", preview: sketch("#3f6b98", <><path d="M20 25h12a4 4 0 0 1 4 4v28a9 9 0 0 1-9 9H15a4 4 0 0 1-4-4V34a9 9 0 0 1 9-9ZM93 25h12a4 4 0 0 1 4 4v28a9 9 0 0 1-9 9H88a4 4 0 0 1-4-4V34a9 9 0 0 1 9-9Z" opacity=".55" /><path d="M54 21h20a4 4 0 0 1 4 4v36a9 9 0 0 1-9 9H46a4 4 0 0 1-4-4V33a12 12 0 0 1 12-12Z" /><path stroke="#3f6b98" strokeWidth="3" strokeLinecap="round" d="M50 37h14M50 45h20M50 53h17" /></>) },
  { value: "one", label: "One at a time", description: "Calmer on a phone", preview: sketch("#4b7a68", <><path d="M48 21h32a5 5 0 0 1 5 5v31a14 14 0 0 1-14 14H40a5 5 0 0 1-5-5V34a13 13 0 0 1 13-13Z" /><path stroke="#4b7a68" strokeWidth="3" strokeLinecap="round" d="M46 38h16M46 46h28M46 54h22" /><path fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="m20 40-6 6 6 6M100 40l6 6-6 6" opacity=".7" /></>) },
  { value: "table", label: "In a table", description: "Shows every detail", preview: sketch("#c98a35", <><path d="M22 22h84a4 4 0 0 1 4 4v33a11 11 0 0 1-11 11H14a4 4 0 0 1-4-4V34a12 12 0 0 1 12-12Z" /><path stroke="#c98a35" strokeWidth="2.500" strokeLinecap="round" d="M20 34h20M20 46h26M20 58h18M62 34h6M86 34h6M62 46h6M86 46h6M62 58h6M86 58h6" /></>) },
];

const code = `import { taxFor } from "./tax";

// Everything is in cents, so nothing is lost to rounding
export function cartTotal(items: Item[], country = "PE") {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.count, 0);
  if (subtotal === 0) return 0;
  return subtotal + taxFor(subtotal, country);
}`;

export const chat: Examples = {
  composer: [["Try it", <ComposerExample />], ["A send that fails", <FailingComposer />], ["Text only", <Composer onSend={() => {}} placeholder="Reply" label="Reply" />]],
  message: [
    ["Try again, compare both answers and rate them", <LiveMessage />],
    ["Interrupted", <Message from="assistant" mark={support} name="Support" time="9:41" error="The connection was lost before the answer ended." onRetry={() => {}}><p>Yes, until it ships. Yours leaves</p></Message>],
    ["Without faces", <div className="stack"><Message from="user">Is the shop open today?</Message><Message from="assistant" copyText="Until 18:00."><p>Until 18:00.</p></Message></div>],
  ],
  conversation: [["Press a knot to go back to a question", <LiveConversation />], ["Before the first message", <div className="frame" style={{ height: 160 }}><Conversation label="Empty conversation" empty={<p className="quiet">Ask about an order to get started.</p>}>{null}</Conversation></div>]],
  reasoning: [
    ["Live", <LiveReasoning />],
    ["As a summary", <Reasoning durationMs={72_000} defaultOpen><p>The order has two items, and only one was returned.</p><p>So the refund covers the jacket, not the shoes.</p></Reasoning>],
    ["Only the time", <Reasoning streaming label="Checking the order" />],
  ],
  sources: [
    ["Rest on a number to read the words behind it", <div className="stack"><Message from="assistant" mark={support} name="Support"><p>Your jacket arrived on Friday<Citation number={3} source={sources[2]} />, so the refund left on Monday<Citation number={2} source={sources[1]} />. It takes up to 5 business days<Citation number={1} source={sources[0]} />.</p></Message><Sources items={sources} defaultOpen /></div>],
    ["Folded", <Sources items={sources} />],
    ["A link that isn’t safe", <Sources items={[{ title: "Odd document", url: "javascript:alert(1)" }]} defaultOpen />],
  ],
  "question-card": [
    ["Point to an answer, or press its number", <QuestionCard asker={{ name: "Designer", character: "peaks", hue: "blue" }} question="How should the page show the plans?" options={layouts} allowOther onAnswer={() => wait(600)} onSkip={() => {}} />],
    ["Several answers", <QuestionCard asker={{ name: "Publisher" }} question="Where should I publish it?" multiple options={[{ value: "linkedin", label: "LinkedIn", description: "Tuesday at 9:00 works best", logo: <AppLogo app="linkedin" size={20} label={null} /> }, { value: "mail", label: "Newsletter", description: "3,120 people read it", logo: <AppLogo app="gmail" size={20} label={null} /> }, { value: "x", label: "X", logo: <AppLogo app="x" size={18} label={null} /> }]} onAnswer={() => wait(600)} />],
  ],
  "code-block": [
    ["With notes from the agent", <CodeBlock title="cart-total.ts" logo={<AppLogo app="github" size={16} label={null} />} code={code} highlight={[5]} notes={[{ line: 5, text: "This ignored the count before. Two jackets were charged as one." }, { line: 7, text: "The country decides the tax now, and Peru stays the default." }]} />],
    ["In a terminal", <CodeBlock title="Terminal" code="npx shadcn@latest add marcosotomac/boraui/code-block" />],
  ],
};
