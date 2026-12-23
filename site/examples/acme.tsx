"use client";

import { useState } from "react";
import { AgentIcon, type AgentIconName } from "../../registry/boraui/agent-icon";
import type { AppShellProps, ShellItem } from "../../registry/boraui/app-shell";
import { toast } from "../../registry/boraui/toast";

/** The made-up company behind every screen, so they read as one product. */
const icon = (name: AgentIconName) => <AgentIcon name={name} size={19} />;

export const AcmeLogo = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 1h12a1 1 0 0 1 1 1v12a9 9 0 0 1-9 9H2a1 1 0 0 1-1-1V10a9 9 0 0 1 9-9Z" fill="currentColor" />
    <path d="M6 14.5c3-3 5.5 2.5 12-4.5" fill="none" stroke="var(--card, #fff)" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const nav: ShellItem[] = [
  { id: "ask", label: "Ask", icon: icon("prompt") },
  { id: "today", label: "Today", icon: icon("trace") },
  { id: "mail", label: "Mail", icon: icon("handoff"), count: 2 },
  { id: "plan", label: "Launch plan", icon: icon("plan") },
  { id: "apps", label: "Apps", icon: icon("merge") },
  { id: "memory", label: "Memory", icon: icon("memory") },
];
const groups: AppShellProps["groups"] = [
  { label: "Agents", items: [
    { id: "a-support", label: "Support", agent: "Support", status: "running" },
    { id: "a-researcher", label: "Researcher", agent: "Researcher", status: "running" },
    { id: "a-publisher", label: "Publisher", agent: "Publisher", status: "waiting", count: 1 },
    { id: "a-billing", label: "Billing", agent: "Billing", status: "success" },
    { id: "a-writer", label: "Writer", agent: "Writer", status: "queued" },
  ] },
  { label: "Recent", items: [
    { id: "r-1", label: "Names for the spring lamp" },
    { id: "r-2", label: "Why refunds went up in May" },
    { id: "r-3", label: "Reply to the Lisbon shop" },
  ] },
];

/** Everything AppShell needs except its title and content. */
export function useAcme(start: string): Pick<AppShellProps, "workspace" | "nav" | "groups" | "current" | "onNavigate" | "onSearch" | "account"> {
  const [current, onNavigate] = useState(start);
  return {
    workspace: { name: "Acme", logo: <AcmeLogo /> },
    nav, groups, current, onNavigate,
    onSearch: () => void toast({ title: "Open a Command Menu here" }),
    account: "Ana Ruiz",
  };
}
