"use client";

import { useState, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { AutonomyDial, type AutonomyLevel } from "../../registry/boraui/autonomy-dial";
import { Button } from "../../registry/boraui/button";
import { ChangelogPage, type Release } from "../../registry/boraui/changelog-page";
import { ComparePage } from "../../registry/boraui/compare-page";
import { IllustrationCourier } from "../../registry/boraui/illustration-courier";
import { PricingPage } from "../../registry/boraui/pricing-page";
import { SignInPage } from "../../registry/boraui/sign-in-page";
import { SiteHeader } from "../../registry/boraui/site-header";
import { SoftSend } from "../../registry/boraui/soft-send";
import { StatusPage, type StatusService } from "../../registry/boraui/status-page";
import { StoryPage } from "../../registry/boraui/story-page";
import { toast } from "../../registry/boraui/toast";
import { Desktop } from "../desktop";
import { wait, type Examples } from "./shared";

const say = (title: string) => () => void toast({ title });
const logo = (app: AppName, size = 20) => <AppLogo key={app} app={app} size={size} />;
const ai = (brand: AiBrand) => <AiLogo key={brand} brand={brand} size={28} />;
const page = (node: ReactNode) => <Desktop height={900}><div tabIndex={0} role="group" aria-label="Page preview" style={{ height: "100%", overflow: "hidden auto" }}>{node}</div></Desktop>;

const links = [{ label: "Agents", href: "#agents" }, { label: "Pricing", href: "#pricing" }, { label: "Customers", href: "#customers" }, { label: "Changelog", href: "#changelog" }];
const header = (current?: string) => <SiteHeader brand="Acme" links={links} current={current} action={<Button size="sm" onClick={say("Welcome to Acme")}>Start free</Button>} />;
const footer = "Acme is a made-up company for this example. The logos belong to their owners.";

const levels: AutonomyLevel[] = [
  { value: "ask", label: "Ask first", description: "It prepares everything and waits for your yes.", alone: ["Reading", "Drafting"], asks: ["Sending", "Spending"] },
  { value: "routine", label: "Routine", description: "It handles what can be undone.", alone: ["Replies", "Refunds under $50"], asks: ["Anything larger"] },
  { value: "full", label: "Full", description: "It acts within a daily limit and reports back.", alone: ["Replies", "Refunds"], asks: ["Going over the limit"] },
];
function Dial() {
  const [value, setValue] = useState("routine");
  return <AutonomyDial levels={levels} value={value} onChange={setValue} />;
}
function Leaving() {
  const [round, setRound] = useState(0);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14 }}>
      <SoftSend key={round} agent="Support" title="Reply to Ana" to="ana@example.com" logo={logo("gmail", 24)} seconds={12} onSend={() => wait(700)} />
      <div style={{ textAlign: "center" }}><Button size="sm" variant="ghost" onClick={() => setRound(round + 1)}>Send another</Button></div>
    </div>
  );
}

const releases: Release[] = [
  {
    id: "catch", date: "2026-12-18", version: "Version 4.2", title: "Catch a message before it leaves", agent: "Support",
    text: "Everything an agent sends now waits a few seconds in the open. Grab it if you change your mind.",
    demo: <Leaving />,
    changes: [
      { kind: "new", text: "Choose how long messages wait, from 5 seconds to an hour", logo: logo("gmail", 18) },
      { kind: "better", text: "Slack replies show the thread they belong to", logo: logo("slack", 18) },
      { kind: "fixed", text: "Attachments over 20 MB no longer disappear from drafts", logo: logo("outlook", 18) },
    ],
  },
  {
    id: "freedom", date: "2026-12-11", version: "Version 4.1", title: "More freedom, one step at a time", agent: "Planner",
    text: "Decide how far each agent goes alone, and see what it means before you say yes.",
    demo: <Dial />,
    changes: [
      { kind: "new", text: "A daily limit for refunds and purchases", logo: logo("stripe", 18) },
      { kind: "better", text: "Agents explain why they stopped to ask" },
    ],
  },
  {
    id: "memory", date: "2026-12-03", version: "Version 4.0", title: "Agents remember what you taught them", agent: "Archivist",
    text: "Correct an agent once. It keeps the lesson, shows you where it came from and forgets it when you ask.",
    changes: [
      { kind: "new", text: "Memories link back to the page they came from", logo: logo("notion", 18) },
      { kind: "better", text: "Long conversations open twice as fast" },
      { kind: "fixed", text: "Meetings in other time zones land on the right day", logo: logo("google-calendar", 18) },
    ],
  },
  {
    id: "models", date: "2026-11-20", version: "Version 3.9", title: "Pick the mind for the job", agent: "Tinker",
    text: "Each agent can use a different model, and switch when one is slow.",
    changes: [{ kind: "new", text: "Claude, Gemini, DeepSeek and Kimi on every plan", logo: <AiLogo brand="claude" size={18} label={null} /> }, { kind: "fixed", text: "Usage adds up the same on every page" }],
  },
];

const calm = (trouble: Record<number, number> = {}) => Array.from({ length: 60 }, (_, day) => trouble[day] ?? 0);
const services: StatusService[] = [
  { name: "Agents", state: "calm", days: calm({ 14: 22, 46: 64 }) },
  { name: "Gmail", logo: logo("gmail"), state: "calm", days: calm({ 46: 41 }) },
  { name: "Slack", logo: logo("slack"), state: "calm", days: calm({ 7: 12, 31: 35 }) },
  { name: "Stripe", logo: logo("stripe"), state: "calm", days: calm() },
  { name: "Notion", logo: logo("notion"), state: "calm", days: calm({ 22: 90, 23: 18 }) },
  { name: "Calendar", logo: logo("google-calendar"), state: "calm", days: calm({ 53: 9 }) },
];
const rough = services.map((service) => (service.name === "Slack" ? { ...service, state: "slow" as const, days: [...service.days.slice(0, -1), 26] } : service));
const incidents = [
  { id: "dec", title: "Agents started late", date: "December 9", lasted: "1 h 4 min", updates: [{ time: "11:20", text: "Every run that waited has finished. Nothing was lost or sent twice." }, { time: "10:41", text: "A queue filled up after last night’s update. We’re adding room and runs are starting again." }, { time: "10:16", text: "New runs take a few minutes to begin. We’re finding out why." }] },
  { id: "nov", title: "Notion pages were out of date", date: "November 15", lasted: "1 h 30 min", updates: [{ time: "16:05", text: "Pages are current again." }, { time: "14:35", text: "Agents may read an older version of a page. They’ll ask before acting on one." }] },
];
const now = { id: "now", title: "Slack replies are slow", date: "Today", updates: [{ time: "09:26", text: "Replies arrive two to five minutes late. Agents keep working and nothing is lost." }] };

const signIn = {
  providers: <><Button variant="secondary" size="lg" icon={logo("github")} onClick={say("Opening GitHub")}>Continue with GitHub</Button><Button variant="secondary" size="lg" icon={logo("slack")} onClick={say("Opening Slack")}>Continue with Slack</Button></>,
  forgotPasswordUrl: "#forgot",
  footer: <>New here? <a href="#start">Create an account</a></>,
};

export const pages: Examples = {
  "pricing-page": [["Move the amount", page(
    <PricingPage
      header={header("#pricing")}
      title="Pay for work, not for seats"
      description="Bring the whole company. You only pay for what the agents finish."
      unit="jobs"
      amounts={[100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000, 15000, 20000, 30000]}
      defaultAmount={4}
      picture={(amount) => `About ${Math.max(3, Math.round(amount / 30))} emails answered every day`}
      plans={[
        { id: "solo", name: "Solo", note: "To see if you get along.", price: 0, limit: 250, features: ["2 agents", "Gmail, Slack and Calendar", "A week of history"], action: <Button variant="secondary" size="lg" onClick={say("Your first two agents are ready")}>Start free</Button> },
        { id: "team", name: "Team", note: "For the work of every day.", price: 49, limit: 5000, features: ["As many agents as you need", "Every app", "Limits for each agent", "A year of history"], action: <Button size="lg" onClick={say("Your 14 days start now")}>Try it for 14 days</Button> },
        { id: "house", name: "House", note: "For companies with rules.", price: 290, limit: 30000, features: ["Your own models", "Approvals by role", "Records you can export", "A person who answers"], action: <Button variant="secondary" size="lg" onClick={say("We’ll write to you today")}>Talk to us</Button> },
      ]}
      included={{ label: "Every plan works with the models you like", items: (["claude", "openai", "gemini", "deepseek", "kimi", "mistral", "grok", "qwen"] as const).map(ai) }}
      questions={[
        { question: "What counts as a job?", answer: "One finished piece of work: an email answered, an invoice matched, a report written. If an agent gives up or you undo it, it doesn’t count." },
        { question: "What happens when I reach the limit?", answer: "Agents finish what they started and ask you before taking more. You never get a surprise bill." },
        { question: "Can I leave?", answer: "Any day, from the settings. You take your history with you." },
      ]}
      footer={footer}
    />,
  )]],
  "changelog-page": [["Since your last visit", page(
    <ChangelogPage header={header("#changelog")} title="New in Acme" description="What changed, and who shipped it." releases={releases} lastSeenId="memory" footer={footer} />,
  )]],
  "sign-in-page": [
    ["Type an email, then a password", <Desktop key="page" height={820}><SignInPage brand="Acme" title="They kept your seat warm" description="Your agents finished 14 things since yesterday." signIn={{ ...signIn, onSubmit: async () => { await wait(1100); toast({ title: "Welcome back", tone: "success" }); } }} /></Desktop>],
    ["Wrong password", <Desktop key="wrong" height={820}><SignInPage brand="Acme" title="They kept your seat warm" signIn={{ ...signIn, title: "Try again", onSubmit: async () => { await wait(700); return "That email and password don’t match. Check them and try again."; } }} /></Desktop>],
  ],
  "story-page": [["A night at a bakery", page(
    <StoryPage
      header={header("#customers")}
      customer="Miga, a bakery in Lisbon"
      title="The bread is hot and the orders are already in"
      intro="Forty cafés send Miga their orders every night, each in its own way. By four in the morning the bakers have one clean list."
      art={<IllustrationCourier />}
      facts={[{ value: "2 h", label: "of sleep back for the owner, every night" }, { value: "41", label: "orders read between ten and four" }, { value: "0", label: "trays baked by mistake since May" }]}
      journey={{ title: "One order, from a phone to the oven", steps: [
        { time: "23:48", agent: "Night Clerk", title: "Café Amália writes from the bar", detail: "“Same as Friday but double the rye.”", logo: logo("whatsapp", 18) },
        { time: "23:49", agent: "Archivist", title: "Friday’s order turns up", detail: "30 rolls, 6 rye loaves, 2 trays of tarts.", logo: logo("google-sheets", 18) },
        { time: "23:51", agent: "Night Clerk", title: "It asks the one thing that’s missing", detail: "“12 rye then. Still at half past six?”", logo: logo("whatsapp", 18) },
        { time: "04:00", agent: "Baker’s Hand", title: "The list is on the wall", detail: "In the order it goes into the oven.", logo: logo("google-drive", 18) },
      ] }}
      chapters={[
        { title: "It used to take two people and a lot of coffee", body: <><p>Orders arrived as voice notes, photos of napkins and calls at midnight. Marta copied them into a sheet before the ovens went on, and any slip became a tray of bread nobody had asked for.</p><p>The first week, the agents only read. Marta compared their list with hers each morning and corrected it twice.</p></> },
        { title: "The agents ask when they aren’t sure", body: <p>“The usual” means something different in every café. When a message is unclear, the clerk writes back with one short question. Only orders over €200 wait for Marta.</p> },
      ]}
      quote={{ text: "I open the bakery now. Before, I opened my phone.", name: "Marta Figueira", role: "Owner of Miga" }}
      action={<Button size="lg" onClick={say("Opening the next story")}>Read the next story</Button>}
      footer="Acme, Miga and the people in this story are made up for this example. The logos belong to their owners."
    />,
  )]],
  "compare-page": [["Wind the clock", page(
    <ComparePage
      header={header()}
      title="A refund by hand, and a refund with Acme"
      description="Same customer, same jacket, same Tuesday. Drag the clock to see where the time goes."
      job="Refund a damaged jacket"
      lanes={[
        { title: "By hand", steps: [{ title: "The email waits in the inbox", minutes: 95, logo: logo("gmail") }, { title: "Someone finds the order", minutes: 12, logo: logo("shopify") }, { title: "A manager says yes", minutes: 88, logo: logo("slack") }, { title: "The refund goes out", minutes: 6, logo: logo("stripe") }, { title: "Ana gets an answer", minutes: 9, logo: logo("gmail") }] },
        { title: "With Acme", agent: "Support", steps: [{ title: "Support reads the email and the photo", minutes: 1, logo: logo("gmail") }, { title: "It finds the order and the policy", minutes: 1, logo: logo("shopify") }, { title: "You approve from your phone", minutes: 6, logo: logo("slack") }, { title: "The refund and the reply go out", minutes: 1, logo: logo("stripe") }] },
      ]}
      rows={[
        { label: "Time for the customer", values: ["3 h 30 min", "9 min"], wins: 1 },
        { label: "Your own time", values: ["27 min", "Under a minute"], wins: 1 },
        { label: "At night and on Sundays", values: ["Waits until Monday", "Works, and saves the approval for you"], wins: 1 },
        { label: "An angry customer on the phone", values: ["A person who listens", "Passes the call to a person"], wins: 0 },
        { label: "What it costs", values: ["The hours of your team", "$49 a month for 5,000 jobs"] },
      ]}
      notFor={{ title: "When you’re better off without us", items: ["You get fewer than ten requests a week. A shared inbox is enough.", "Every case is different and needs a long conversation.", "Your rules live in someone’s head. Write them down first, then come back."] }}
      action={<Button size="lg" onClick={say("Welcome to Acme")}>Try it with your own inbox</Button>}
      footer={footer}
    />,
  )]],
  "status-page": [
    ["A calm day", page(<StatusPage header={header()} description="We check every service once a minute, from five cities." services={services} today="2026-12-22" incidents={incidents} action={<Button variant="secondary" onClick={say("We’ll write when something changes")}>Tell me when it changes</Button>} footer={footer} />)],
    ["Some wind", page(<StatusPage description="Replies arrive two to five minutes late. Nothing is lost." services={rough} today="2026-12-22" incidents={[now, ...incidents]} footer={footer} />)],
  ],
  "site-header": [["Folds when it doesn’t fit", <div key="header" style={{ width: "100%", minHeight: 230, borderRadius: 20, background: "var(--card)" }}>{header("#pricing")}</div>]],
};
