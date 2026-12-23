"use client";

import { AppShell, type AppShellProps } from "./app-shell";
import { AssistantPage, type AssistantPageProps } from "./assistant-page";

export type AssistantHomeProps = {
  shell: Omit<AppShellProps, "children">;
  assistant: AssistantPageProps;
};

/** Keep the project list within reach while drafting the first prompt. */
export function AssistantHome({ shell, assistant }: AssistantHomeProps) {
  return <AppShell {...shell}><AssistantPage {...assistant} /></AppShell>;
}
