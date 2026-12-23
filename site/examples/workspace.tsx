"use client";

import { useState } from "react";
import type { ChatMessage } from "../../registry/boraui/agent-chat";
import { AgentChatScreen } from "../../registry/boraui/agent-chat-screen";
import { AgentFan, type FanAgent } from "../../registry/boraui/agent-fan";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { AiLogo, aiBrandName, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { AssistantHome, type AssistantHomeProps } from "../../registry/boraui/assistant-home";
import { AssistantPage, type AssistantPageProps } from "../../registry/boraui/assistant-page";
import { DraftReview, type DraftReviewProps } from "../../registry/boraui/draft-review";
import { FocusFan } from "../../registry/boraui/focus-fan";
import { VoiceScreen } from "../../registry/boraui/voice-screen";
import { Desktop } from "../desktop";
import { AcmeLogo } from "./acme";
import { useRichComposer } from "./chat";
import { useVoiceDemo } from "./kinetic";
import { wait, type Examples } from "./shared";

const team: FanAgent[] = [
  { id: "scout", name: "Scout", specialty: "Compare sources and find gaps", hue: "teal", character: "crest" },
  { id: "echo", name: "Echo", specialty: "Turn a conversation into a draft", hue: "violet", character: "puff" },
  { id: "pip", name: "Pip", specialty: "Make a plan from scattered notes", hue: "pink", character: "sprout" },
];
const models = (["claude", "codex", "kimi", "deepseek"] as AiBrand[]).map((brand) => ({ id: brand, brand, name: aiBrandName(brand) }));

function Fans({ people = false }: { people?: boolean }) {
  const [id, select] = useState(people ? "echo" : "codex");
  if (people) return <AgentFan agents={team} value={id} onChange={select} />;
  return <FocusFan label="Model" items={models.map((model) => ({
    id: model.id, label: model.name, face: <AiLogo brand={model.brand} size={34} />,
  }))} value={id} onChange={select} />;
}

const work = [
  { id: "lisbon", label: "Lisbon shop", app: "gmail", action: "Draft a reply", prompt: "Can we get six lamps to Lisbon before Friday?", reply: "I checked the inventory note and the courier cutoff. All six lamps are in stock. I drafted a reply for you to review.", draft: "Hi Inês,\n\nWe have all six lamps ready. If we confirm by noon today, the courier can deliver on Thursday.\n\nWould that work for the shop?\n\nAna", recipient: "Inês · Lisbon Store", evidence: [
    { app: "gmail", title: "Inês · Delivery window", excerpt: "Our launch is on Friday. Can we get six by then?" },
    { app: "google-sheets", title: "Stock · Spring collection", excerpt: "Lamp 04 · 11 available in Porto." },
    { app: "slack", title: "Dispatch · Rui", excerpt: "Thursday delivery if we confirm before noon." },
  ] },
  { id: "studio", label: "Studio handoff", app: "slack", action: "Summarize the handoff", prompt: "What does the studio still need?", reply: "The product photos are ready. The only open item is the final lampshade color.", draft: "The photos are ready for layout. Please confirm the shade color before we send the final set to print.", recipient: "#studio", evidence: [
    { app: "figma", title: "Collection · Review", excerpt: "All twelve photos approved." },
    { app: "slack", title: "Studio · Mia", excerpt: "We still need the final color." },
  ] },
  { id: "press", label: "Press preview", app: "outlook", action: "Prepare the invite", prompt: "Write an invitation for the preview.", reply: "I found the invite list and drafted a short note with the venue and start time.", draft: "Join us at the studio on Thursday at 6 pm for a first look at our new lighting collection. Please reply with any access requests.", recipient: "Press guests", evidence: [
    { app: "google-calendar", title: "Spring preview", excerpt: "Thursday · 6 pm · Studio 2." },
  ] },
] as const;
const workspace = { name: "Acme Studio", logo: <AcmeLogo /> };
const projects = work.map((w) => ({ id: w.id, label: w.label, icon: <AppLogo app={w.app} size={16} label={null} /> }));

function useDraft(item: typeof work[number]): DraftReviewProps {
  const [text, edit] = useState<string>(item.draft);
  return { destination: item.app, recipient: item.recipient, value: text, onChange: edit, onApprove: () => wait(500), evidence: [...item.evidence] };
}

function Review() {
  const draft = useDraft(work[0]);
  return <DraftReview {...draft} />;
}

function Thread({ item, initial, shell, model, agent }: {
  item: typeof work[number]; initial: string; shell: AssistantHomeProps["shell"]; model: AiBrand; agent: FanAgent;
}) {
  const draft = useDraft(item);
  const [approved, setApproved] = useState(false);
  async function approve(text: string) {
    await draft.onApprove(text);
    setApproved(true);
  }
  const [messages, update] = useState<ChatMessage[]>([
    { id: "question", from: "user", parts: [{ type: "text", text: initial || item.prompt }] },
    { id: "reply", from: "assistant", parts: [
      { type: "tool", id: "read", title: "Read project sources", summary: item.label, status: "success", durationMs: 1420, output: item.evidence.map((entry) => entry.title) },
      { type: "text", text: initial ? "This is a local preview. Try editing the sample draft or opening a source to inspect the evidence." : item.reply },
    ] },
  ]);
  return (
    <AgentChatScreen shell={{ ...shell, title: item.label, actions: <AiLogo brand={model} size={20} /> }}
      agents={[{ ...agent, status: approved ? "success" : "waiting", activity: approved ? undefined : "Review the draft" }, { name: "Research", status: "success" }]}
      draft={{ ...draft, id: item.id, onApprove: approve }} chat={{ messages, onSend: ({ text }) => update((all) => [
        ...all, { id: String(all.length), from: "user", parts: [{ type: "text", text }] },
        { id: String(all.length + 1), from: "assistant", parts: [{ type: "text", text: "Your message stays in this demo. No model is connected." }] },
      ]) }} />
  );
}

function Workspace({ start = "new", standalone = false }: { start?: string; standalone?: boolean }) {
  const [current, select] = useState(start);
  const [agent, choose] = useState("echo");
  const [model, change] = useState("claude");
  const [prompt, ask] = useState("");
  const rich = useRichComposer();
  const active = team.find((a) => a.id === agent)!;
  function navigate(id: string) {
    ask("");
    if (team.some((a) => a.id === id)) { choose(id); select("new"); }
    else select(id);
  }
  const shell = {
    workspace, current, title: "New conversation", onNavigate: navigate,
    nav: [{ id: "new", label: "New conversation", icon: <AgentIcon name="prompt" /> }],
    groups: [
      { label: "Specialists", items: team.map((a) => ({ id: a.id, label: a.name, icon: <AgentMark name={a.name} character={a.character} hue={a.hue} size={22} label={null} /> })) },
      { label: "Projects", items: projects },
    ],
    account: "Ana Ruiz",
  };
  const assistant: AssistantPageProps = {
    heading: "What’s on your desk, Ana?",
    team: { agents: team, value: agent, onChange: choose },
    composer: { ...rich, models: { options: models.map(({ id, name, brand }) => ({ id, name, logo: <AiLogo brand={brand} size={17} label={null} /> })), value: model, onChange: change }, accept: "image/*,.pdf", placeholder: `Ask ${active.name}…`, onSend: ({ text }) => { ask(text); select("custom"); } },
    suggestions: work.map((item) => ({ label: item.action, app: item.app, onClick: () => navigate(item.id) })),
  };
  if (standalone && current === "new") return <AssistantPage {...assistant} />;
  const item = work.find((entry) => entry.id === current) ?? work[0];
  return (
    <Desktop>
      {current === "new" ? <AssistantHome shell={shell} assistant={assistant} /> :
        <Thread key={current} shell={shell} item={item} initial={prompt} model={models.find((m) => m.id === model)!.brand} agent={active} />}
    </Desktop>
  );
}

function VoiceDesk() {
  const session = useVoiceDemo();
  const [current, select] = useState("press");
  const item = work.find((entry) => entry.id === current)!;
  return (
    <Desktop>
      <VoiceScreen shell={{ workspace, title: item.label, current, onNavigate: select,
        nav: projects, actions: <AiLogo brand="openai" />, account: "Ana Ruiz" }}
        session={session} turns={[{ id: "q", speaker: "Ana", text: item.prompt }, { id: "a", speaker: "Echo", text: item.reply }]} />
    </Desktop>
  );
}

export const workspaceExamples: Examples = {
  "focus-fan": [["Pick a model", <Fans />]],
  "agent-fan": [["Choose a specialist", <Fans people />]],
  "draft-review": [["Editable local draft", <Review />]],
  "assistant-page": [["Start with a specialist", <Workspace standalone />]],
  "assistant-home": [["Open a project or type a prompt", <Workspace />]],
  "agent-chat-screen": [["Read sources and approve a local draft", <Workspace start="lisbon" />]],
  "voice-screen": [["Simulated audio events", <VoiceDesk />]],
};
