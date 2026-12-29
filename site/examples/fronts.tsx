"use client";

import type { ReactNode } from "react";
import { EmberPage, type EmberEntry, type EmberPlan } from "../../registry/boraui/ember-page";
import { LoomPage, type LoomThread } from "../../registry/boraui/loom-page";
import { Desktop } from "../desktop";
import type { Examples } from "./shared";

/** A whole landing page inside a browser. It scrolls on its own. */
const front = (url: string, node: ReactNode, tone?: "dark") => <Desktop height={900} url={url} tone={tone}><div tabIndex={0} role="group" aria-label="Page preview" style={{ height: "100%", overflow: "hidden auto" }}>{node}</div></Desktop>;

const tallow = <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7 13h10v9H7Z" /><path d="M12 1.5c3 3 4 4.7 4 6.3a4 4 0 0 1-8 0c0-1.6 1-3.3 4-6.3Z" opacity=".62" /></svg>;
const entries: EmberEntry[] = [
  { id: "JE-4410", what: "Card sales, week 51", amount: 48210, from: "stripe", to: "sap", by: "claude" },
  { id: "JE-4411", what: "Cloud invoice", amount: 6384, from: "gmail", to: "sap", by: "codex" },
  { id: "JE-4412", what: "Payroll, 24 people", amount: 91750, from: "excel", to: "sap", by: "gemini" },
  { id: "JE-4413", what: "Dinner for eleven", amount: 1240, from: "slack", to: "excel", by: "claude", ask: "Was the dinner with the Halden team?" },
  { id: "JE-4414", what: "Refunds, 6 orders", amount: 912, from: "shopify", to: "stripe", by: "codex" },
];
const plans: EmberPlan[] = [
  { name: "Solo", price: "Free", text: "One company and up to 100 lines a month.", action: "Start with one", points: ["Two connected apps", "Questions by mail", "Every figure with its paper"] },
  { name: "Team", price: [96, 79], text: "For the people who close every month.", action: "Close December", points: ["Every app you use", "Questions in Slack or Teams", "Your own limits by account", "Up to five companies"] },
  { name: "Group", price: "Let’s talk", text: "Many companies, one closing date.", action: "Write to us", points: ["Consolidated closing", "Your auditors can come in", "In your own cloud"] },
];

const heddle = <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 3v18M20 3v18M4 7c6 0 10 10 16 10M4 17c2.4 0 4.4-1.6 6.2-3.5M13.8 10.5C15.6 8.6 17.6 7 20 7" /></svg>;
const week: LoomThread[] = [
  { id: "copy", title: "Write the new prices", who: "Nadia", app: "notion", from: 0, to: 1 },
  { id: "page", title: "Draw the page", who: "Joon", app: "figma", from: 0, to: 2 },
  { id: "build", title: "Build it", who: "Ife", app: "github", from: 1, to: 3 },
  { id: "bill", title: "Move the old plans", who: "Tomás", app: "stripe", from: 2, to: 3 },
  { id: "mail", title: "Tell the customers", who: "Nadia", app: "gmail", from: 3, to: 4 },
];

export const fronts: Examples = {
  "loom-page": [["Page", front("heddle.work", (
    <LoomPage
      brand={{ name: "Heddle", logo: heddle }}
      links={[{ label: "The week", href: "#week" }, { label: "Tools", href: "#tools" }, { label: "How it works", href: "#how" }, { label: "Pricing", href: "#pricing" }]}
      title={["Loose threads,", "one finished week."]}
      text="Write what you are working on. Heddle finds the pieces in your apps and lines them up from Monday to Friday."
      box={{ label: "What is on your plate?", value: "Launch the new prices this Friday, with design and support", action: "Weave the week", done: "5 threads, done by Friday" }}
      apps={["notion", "figma", "github", "stripe", "gmail", "slack"]}
      week={{ title: ["The whole week", "on one cloth."], text: "Each thread has one person and one place where the work happens. Press one when it is finished.", name: "New prices", days: ["Mon", "Tue", "Wed", "Thu", "Fri"], threads: week }}
      tools={{
        title: ["Ask it, teach it,", "and get your hours back."],
        ask: { title: "Ask about the work", text: "It answers with the place where it read it.", answers: [
          { question: "What is holding Friday back?", answer: "The old plans. Tomás needs a yes from Nadia before he moves 212 customers, and she has not seen the message.", from: [{ app: "stripe", title: "Move the old plans", note: "Waiting" }, { app: "slack", title: "Tomás to Nadia", note: "Tue, 16:20" }] },
          { question: "What did we promise customers?", answer: "That nobody pays more until March, and that they hear it from us a week before.", from: [{ app: "notion", title: "New prices, version 4", note: "Page 2" }, { app: "gmail", title: "Draft to customers", note: "Not sent" }] },
          { question: "Who is free on Thursday?", answer: "Joon, all day. The drawings end on Wednesday and nothing of theirs waits after that.", from: [{ app: "figma", title: "Draw the page", note: "Ends Wed" }, { app: "notion", title: "Team calendar", note: "Thu" }] },
        ] },
        rule: { title: "Teach it once", text: "Handoffs that nobody has to remember.", steps: [{ when: "When", what: "A drawing is approved", app: "figma" }, { when: "Then", what: "Open the task for Ife", app: "github" }, { when: "And", what: "Tell the launch channel", app: "slack" }] },
        hours: { title: "See what comes back", text: "Hours the team did not spend looking for things.", unit: "hours", weeks: [4, 6, 5, 8, 9, 8, 11, 12, 14, 13, 16, 18].map((value, i) => ({ label: i === 11 ? "This week" : `${11 - i} ${i === 10 ? "week" : "weeks"} ago`, value })) },
      }}
      steps={{ title: ["From loose ends", "to one piece."], items: [{ title: "Pull the threads", text: "Connect the apps you use. Files, tasks and messages come with their history." }, { title: "Set the comb", text: "Say who is on the team and which days they work. That is all the setup." }, { title: "Weave together", text: "The plan moves when the work moves, and everyone looks at the same cloth." }] }}
      story={{ quote: ["We stopped having a meeting to prepare the meeting.", "On Mondays we open the week, somebody says “that one is mine”, and we go to work."], name: "Marta Oliveira", role: "Runs product at Fable Kitchens", label: "Their Monday meeting, minute by minute", total: 60, now: 15, after: "45 minutes back, every week" }}
      pricing={{ title: ["Every stitch", "is a person."], text: "Free for five. After that you pay for who is on the cloth.", seats: 18, most: 60, plans: [
        { name: "Table", price: 0, note: "Free for up to 5 people", action: "Start weaving", points: ["All your threads", "Three connected apps", "One month of history"] },
        { name: "Workshop", price: 9, note: "A month, at $9 a person", action: "Try it for 14 days", points: ["Every app you use", "Rules and handoffs", "All of your history", "Guests for free"] },
        { name: "Mill", price: "Let’s talk", note: "For more than 60 people", action: "Write to us", points: ["Many teams on one cloth", "Your own sign in", "A person who answers"] },
      ] }}
      footer={{ text: "Friday looks good from here.", links: [{ label: "Security", href: "#how" }, { label: "Help", href: "#tools" }, { label: "Pricing", href: "#pricing" }] }}
    />
  ))]],
  "ember-page": [["Page", front("tallow.app", (
    <EmberPage
      brand={{ name: "Tallow", logo: tallow }}
      links={[{ label: "How it works", href: "#how" }, { label: "Your rules", href: "#rules" }, { label: "Pricing", href: "#pricing" }]}
      lines={["Your month closes", "while you have dinner."]}
      text="Tallow matches every payment with its paper, writes the entry, and saves for you only what a person has to answer."
      action={{ label: "Close December", href: "#pricing" }}
      month="December"
      entries={entries}
      apps={["sap", "stripe", "gmail", "excel", "slack", "shopify"]}
      headings={{ apps: "It reads from what you already use", books: ["Every number you have,", "ready to answer back."], how: ["Thirty days of papers.", "One quiet evening."], rules: ["You decide how far", "it goes without you."], pricing: ["It costs less than", "one late evening."] }}
      books={{
        accounts: [
          { id: "sales", name: "Sales", from: "stripe", amount: 214380, note: "1,120 payments, all matched" },
          { id: "stone", name: "Stone and materials", from: "sap", amount: 31200, note: "14 invoices from 5 suppliers" },
          { id: "freight", name: "Freight", from: "gmail", amount: 17450, note: "9 invoices, one arrived twice" },
          { id: "fees", name: "Card fees", from: "stripe", amount: 9730, note: "4.5% of sales" },
          { id: "travel", name: "Travel and dinners", from: "slack", amount: 5265, note: "11 receipts, one question" },
        ],
        questions: [
          { ask: "Why is freight so high?", answer: "Two urgent trips to Oslo cost $6,100. Without them freight is $11,350, close to November.", from: ["freight"] },
          { ask: "What did we pay twice?", answer: "One freight invoice came by mail on the 9th and again on the 12th. I booked it once and wrote to the carrier.", from: ["freight"] },
          { ask: "What do cards cost us?", answer: "$9,730 in fees on $214,380 of sales. That is 4.5%, or about $45 of every $1,000.", from: ["sales", "fees"] },
        ],
      }}
      steps={[
        { title: "It all comes to one table", text: "Payments, invoices and receipts arrive as they happen, from the apps where they already live." },
        { title: "Each payment finds its paper", text: "Two agents look on their own. When both say the same, the line is closed." },
        { title: "The month is sealed", text: "You answer what is left, and nobody can move a figure without it showing." },
      ]}
      differences={[5, 90, 20, 10, 145, 35, 15, 60, 25, 5, 200, 40, 10, 75, 30, 20, 110, 15, 45, 5, 170, 25, 55, 10]}
      proof={{ label: "Cost of sales, December", total: 65490, parts: [{ label: "Stone and materials", amount: 31200, from: "sap" }, { label: "Freight", amount: 17450, from: "gmail" }, { label: "Card fees", amount: 9730, from: "stripe" }, { label: "Packaging", amount: 6198, from: "shopify" }, { label: "Refunds", amount: 912, from: "stripe" }] }}
      plans={plans}
      notes={["Closed on the 1st. We used to say “around the 12th”.", "It asked me three things. All month.", "The auditor left before lunch.", "I found out from the mail that said “done”."]}
      closing={["December is almost over.", "Go home."]}
      footer={[{ label: "Security", href: "#rules" }, { label: "Pricing", href: "#pricing" }, { label: "Help", href: "#how" }]}
    />
  ))]],
};
