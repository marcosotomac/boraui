"use client";

import { useState, type ReactNode } from "react";
import { AiLogo, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { AutonomyDial, type AutonomyLevel } from "../../registry/boraui/autonomy-dial";
import { BlueprintPage } from "../../registry/boraui/blueprint-page";
import { BrandPage } from "../../registry/boraui/brand-page";
import { Button } from "../../registry/boraui/button";
import { ChangelogPage, type Release } from "../../registry/boraui/changelog-page";
import { ComparePage } from "../../registry/boraui/compare-page";
import { AboutPage } from "../../registry/boraui/about-page";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { ContactHoursPage, type ContactPerson } from "../../registry/boraui/contact-hours-page";
import { ContactLetterPage } from "../../registry/boraui/contact-letter-page";
import { ContactLinesPage, type ContactLine } from "../../registry/boraui/contact-lines-page";
import { CustomersPage, type CustomerStory } from "../../registry/boraui/customers-page";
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
const page = (node: ReactNode) => <Desktop height={900} url="acme.com"><div tabIndex={0} role="group" aria-label="Page preview" style={{ height: "100%", overflow: "hidden auto" }}>{node}</div></Desktop>;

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

const lines: ContactLine[] = [
  { id: "chat", label: "Slack", description: "Quick questions while you build.", icon: logo("slack", 24), who: { name: "Support", role: "The agent that never sleeps", mark: <AgentMark name="Support" size={56} label={null} /> }, answer: "Answers in seconds, and calls a person when it isn’t sure.", action: <Button onClick={say("Opening Slack")}>Join the channel</Button> },
  { id: "email", label: "Email", description: "Anything that needs a file or a long story.", icon: logo("gmail", 24), who: { name: "Ana", role: "Customer care, Lima", mark: <AgentMark name="Ana" character="crest" hue="teal" size={56} label={null} /> }, answer: "Writes back in about three hours on working days.", action: <Button onClick={say("Opening your email")}>Write to Ana</Button> },
  { id: "call", label: "A call", description: "See it working with your own data.", icon: logo("zoom", 24), who: { name: "Teo", role: "Sales, Lisbon", mark: <AgentMark name="Teo" character="dome" hue="ink" size={56} label={null} /> }, answer: "Thirty minutes, with a free hour this Thursday.", action: <Button onClick={say("Opening the calendar")}>Pick an hour</Button> },
  { id: "phone", label: "WhatsApp", description: "When you are far from your desk.", icon: logo("whatsapp", 24), who: { name: "Inés", role: "Customer care, Madrid", mark: <AgentMark name="Inés" character="sprout" hue="green" size={56} label={null} /> }, answer: "Reads voice notes too. Usually ten minutes.", action: <Button onClick={say("Opening WhatsApp")}>Send a message</Button> },
  { id: "bug", label: "GitHub", description: "Something broke, and you can show how.", icon: logo("github", 24), who: { name: "Builder", role: "Opens the fix with an engineer", mark: <AgentMark name="Builder" size={56} label={null} /> }, answer: "Most reports have a first answer the same day.", action: <Button onClick={say("Opening GitHub")}>Report a bug</Button> },
  { id: "press", label: "LinkedIn", description: "Press, partners and new colleagues.", icon: logo("linkedin", 24), who: { name: "Marta", role: "Founder", mark: <AgentMark name="Marta" character="puff" hue="violet" size={56} label={null} /> }, answer: "Reads everything on Fridays, with coffee.", action: <Button onClick={say("Opening LinkedIn")}>Say hello</Button> },
];
const team: ContactPerson[] = [
  { id: "ana", name: "Ana", role: "Customer care", city: "Lima", utcOffset: -5, from: 8, to: 17, character: "crest", hue: "teal" },
  { id: "teo", name: "Teo", role: "Sales", city: "Lisbon", utcOffset: 0, from: 9, to: 18, character: "dome", hue: "ink" },
  { id: "yuki", name: "Yuki", role: "Engineering", city: "Tokyo", utcOffset: 9, from: 10, to: 19, character: "peaks", hue: "blue" },
];

const setup = [
  { id: "mail", title: "Connect your email", detail: "The body holds everything else", logo: logo("gmail", 22) },
  { id: "files", title: "Share a folder", detail: "Wings, so it can go far", logo: logo("google-drive", 22) },
  { id: "team", title: "Invite your team", detail: "The tail keeps it straight", logo: logo("slack", 22) },
  { id: "rules", title: "Say what needs your yes", detail: "Wheels, to come back safely" },
  { id: "agent", title: "Choose your first agent", detail: "Somebody has to fly it" },
  { id: "job", title: "Give it one small job", detail: "And the propeller starts" },
];
function Plan({ start, bare }: { start: string[]; bare?: boolean }) {
  const [done, setDone] = useState(start);
  return <BlueprintPage header={bare ? undefined : header()} title="Six small steps, and it flies on its own" description="Most teams do it before lunch. Each step you finish adds a part." steps={setup} done={done} onDoneChange={setDone} pilot={<AgentMark name="Pilot" character="crest" hue="teal" size={60} label={null} />} footer={footer} />;
}
const mark = <svg viewBox="0 0 176 56" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="BoraUI"><path d="M7 14h24a7.500 7.500 0 0 1 0 15H17M7 29h28a7.500 7.500 0 0 1 0 15H7" /><text x="58" y="41" fill="currentColor" stroke="none" fontSize="36" fontWeight="600" letterSpacing="-1.600">BoraUI</text></svg>;
const face = (name: string, character: "crest" | "dome" | "sprout" | "puff" | "peaks", hue: "teal" | "ink" | "green" | "violet" | "blue") => <AgentMark name={name} character={character} hue={hue} size={80} label={null} />;
const stories: CustomerStory[] = [
  { id: "miga", name: "Miga", logo: <AgentIcon name="agent" size={34} />, quote: "I used to answer orders with flour on my hands. Now I bake, and at six the list is ready.", person: "Rosa Pinto", role: "Baker in Lisbon", result: "2 h", resultLabel: "more sleep each night", link: <Button size="sm" variant="secondary" onClick={say("Opening the story of Miga")}>Read the story</Button> },
  { id: "faro", name: "Faro Clinic", logo: <AgentIcon name="guard" size={34} />, quote: "It asks before it sends anything to a patient. That is why we trusted it.", person: "Dr. Iván Sáez", role: "Medical director", result: "94%", resultLabel: "of visits confirmed" },
  { id: "norte", name: "Norte Freight", logo: <AgentIcon name="handoff" size={34} />, quote: "Three agents pass each shipment along, and I can see whose hands it is in.", person: "Lena Voss", role: "Head of operations", result: "3×", resultLabel: "more routes, same team" },
  { id: "taller", name: "Taller Ocho", logo: <AgentIcon name="tool" size={34} />, quote: "It found the part, compared five prices and left me one button to press.", person: "Bruno Díaz", role: "Mechanic and owner", result: "$640", resultLabel: "saved in March" },
  { id: "papel", name: "Papel Press", logo: <AgentIcon name="source" size={34} />, quote: "Every fact comes with its source. My editors stopped fearing it in a week.", person: "Amara Obi", role: "Editor in chief", result: "31", resultLabel: "sources in each piece" },
  { id: "lumen", name: "Lumen School", logo: <AgentIcon name="memory" size={34} />, quote: "It remembers what each child was reading last time. So do I, again.", person: "Kenji Mori", role: "Teacher", result: "128", resultLabel: "reading plans" },
  { id: "sierra", name: "Sierra Tours", logo: <AgentIcon name="plan" size={34} />, quote: "When the weather turns, the new plan is on every phone before the rain.", person: "Paula Ríos", role: "Mountain guide", result: "9 min", resultLabel: "to change a route" },
  { id: "olmo", name: "Olmo Seeds", logo: <AgentIcon name="merge" size={34} />, quote: "It reads the frost warnings at four in the morning, so I don’t have to.", person: "Clara Wen", role: "Farmer", result: "0", resultLabel: "crops lost this winter" },
  { id: "banda", name: "Banda Audio", logo: <AgentIcon name="stream" size={34} />, quote: "We ship on Fridays now. The checks run while we play.", person: "Theo Lund", role: "Engineer", result: "14", resultLabel: "releases without a scare" },
];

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
  "about-page": [["Turn a coin, then roll the years", page(<AboutPage header={header()} title="A small company with a long memory" description="Five people and a few agents. We make the quiet part of the work go away." people={[
    { id: "marta", name: "Marta", role: "Founder", face: face("Marta", "puff", "violet"), back: "Fixed radios before computers" },
    { id: "teo", name: "Teo", role: "Sales", face: face("Teo", "dome", "ink"), back: "Knows every client by voice" },
    { id: "ana", name: "Ana", role: "Customer care", face: face("Ana", "crest", "teal"), back: "Answers letters by hand" },
    { id: "ines", name: "Inés", role: "Design", face: face("Inés", "sprout", "green"), back: "Flies kites on Sundays" },
    { id: "yuki", name: "Yuki", role: "Engineering", face: face("Yuki", "peaks", "blue"), back: "Deletes more than she writes" },
  ]} numbers={[{ value: "5", label: "people, on three continents" }, { value: "412", label: "teams that work with us" }, { value: "0", label: "meetings on Fridays" }]} years={[
    { year: "2021", title: "A bakery asked for help with its orders", text: "Marta wrote the first agent on a weekend. It could only read email and ask one question." },
    { year: "2022", title: "The agent learned to say “I’m not sure”", text: "It was the best thing we ever built. People began to trust the rest of its answers." },
    { year: "2024", title: "One agent became a crew", text: "We taught them to pass work to each other, with a note, as people do." },
    { year: "2026", title: "We still answer every letter", text: "Four hundred teams later, a person reads what you write to us. It takes one coffee." },
  ]} footer={footer} />)]],
  "blueprint-page": [["Check the last steps, then take off", page(<Plan start={["mail", "files", "team", "rules"]} />)], ["Nothing done yet", page(<Plan start={[]} bare />)]],
  "brand-page": [["Pull the logo, copy a color, write", page(<BrandPage header={header()} title="Take our name, treat it well" description="Everything you need to write about us. You can touch all of it." logo={mark} minWidth={72} colors={[{ name: "Night", hex: "#14293d", note: "Most of the page" }, { name: "Paper", hex: "#f3ecdd", note: "Where people read" }, { name: "Amber", hex: "#f0b04f", note: "One thing at a time" }, { name: "Forest", hex: "#1f4a45", note: "When it went well" }, { name: "Steel", hex: "#8fa6ba", note: "Everything quiet" }]} type={{ name: "Geist", sample: "Write me something" }} action={<Button onClick={say("The files are on their way")}>Download the files</Button>} footer={footer} />)]],
  "customers-page": [["Press any name on the wall", page(<CustomersPage header={header("#customers")} title="They do the work. We carry the rest." description="Nine teams, in their own words." customers={stories} footer="All of these companies are made up for this example." />)]],
  "contact-letter-page": [["Write it and send it", page(<ContactLetterPage header={header()} to="Acme" title="Write us a letter" description="A person reads every one of them. No tickets and no numbers." reply="Ana reads the letters each morning in Lima. You’ll have an answer before tomorrow ends." onSend={() => wait(600)} topics={[{ id: "start", label: "Starting out", icon: <AgentIcon name="plan" size={19} /> }, { id: "help", label: "Something broke", icon: <AgentIcon name="trace" size={19} /> }, { id: "bill", label: "A bill", icon: <AgentIcon name="tokens" size={19} /> }, { id: "hello", label: "Just hello", icon: <AgentIcon name="agent" size={19} /> }]} footer={footer} />)]],
  "contact-lines-page": [["Drag the plug, or press a line", page(<ContactLinesPage header={header()} title="Pick a line. Someone is on the other end." description="Six ways to reach us, and the name of who picks up." lines={lines} defaultLine="email" footer={footer} />)]],
  "contact-hours-page": [["Move the sun", page(<ContactHoursPage header={header()} title="Find an hour when we are both awake" description="Move the sun. Whoever opens their eyes can talk with you." visitor={{ city: "Mexico City", utcOffset: -6 }} day="Tuesday, January 12" people={team} onBook={() => wait(900)} footer={footer} />)]],
  "sign-in-page": [
    ["Type an email, then a password", <Desktop key="page" height={820} url="acme.com/sign-in"><SignInPage brand="Acme" title="They kept your seat warm" description="Your agents finished 14 things since yesterday." signIn={{ ...signIn, onSubmit: async () => { await wait(1100); toast({ title: "Welcome back", tone: "success" }); } }} /></Desktop>],
    ["Wrong password", <Desktop key="wrong" height={820} url="acme.com/sign-in"><SignInPage brand="Acme" title="They kept your seat warm" signIn={{ ...signIn, title: "Try again", onSubmit: async () => { await wait(700); return "That email and password don’t match. Check them and try again."; } }} /></Desktop>],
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
