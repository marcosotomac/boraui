"use client";

import type { ReactNode } from "react";
import { EmberPage, type EmberEntry, type EmberPlan } from "../../registry/boraui/ember-page";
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

export const fronts: Examples = {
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
