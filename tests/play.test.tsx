import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { BlueprintPage } from "../registry/boraui/blueprint-page";
import { CardPocket } from "../registry/boraui/card-pocket";
import { ContactHoursPage } from "../registry/boraui/contact-hours-page";
import { ContactLetterPage } from "../registry/boraui/contact-letter-page";
import { DepthInput } from "../registry/boraui/depth-input";
import { MentionInput } from "../registry/boraui/mention-input";
import { PillInput } from "../registry/boraui/pill-input";
import { PopDock } from "../registry/boraui/pop-dock";
import { StreamingAnswer } from "../registry/boraui/streaming-answer";
import { ToolInput } from "../registry/boraui/tool-input";
import { VoiceInput } from "../registry/boraui/voice-input";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const offline = () => Promise.reject(new Error("offline"));

test("mentions follow the text: picked with the keyboard, dropped with the name", async () => {
  const send = vi.fn();
  render(<MentionInput onSend={send} options={[{ id: "gmail", name: "Gmail", logo: null }, { id: "slack", name: "Slack", logo: null }]} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await userEvent.type(field, "Tell @sl{Enter}");
  expect(field.value).toBe("Tell @Slack ");
  expect(send).not.toHaveBeenCalled();
  await userEvent.type(field, "now{Enter}");
  expect(send).toHaveBeenLastCalledWith({ text: "Tell @Slack now", mentions: ["slack"] });
  await userEvent.type(field, "@gm{Enter}");
  expect(screen.getByRole("button", { name: "Leave Gmail out" })).toBeTruthy();
  await userEvent.type(field, "{Backspace}{Backspace}{Backspace}");
  expect(screen.queryByRole("button", { name: "Leave Gmail out" })).toBeNull();
});

test("an email address is not a mention", async () => {
  render(<MentionInput onSend={() => {}} options={[{ id: "gmail", name: "Gmail", logo: null }]} />);
  await userEvent.type(screen.getByRole("textbox"), "write to ana@gm");
  expect(screen.queryByRole("listbox")).toBeNull();
});

test("every input gives the text back when sending fails", async () => {
  const noop = () => {};
  render(
    <>
      <PillInput label="Pill" onSend={offline} />
      <ToolInput label="Tools" tools={[]} active={[]} onActiveChange={noop} onSend={offline} />
      <DepthInput label="Depth" depths={[{ id: "a", name: "Quick", hint: "" }]} value="a" onChange={noop} onSend={offline} />
      <VoiceInput label="Voice" onListen={() => noop} onSend={offline} />
      <MentionInput label="Mention" options={[]} onSend={offline} />
    </>,
  );
  for (const name of ["Pill", "Tools", "Depth", "Voice", "Mention"]) {
    const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name });
    await userEvent.type(field, "keep me{Enter}");
    await waitFor(() => expect(field.value).toBe("keep me"));
  }
  expect(screen.getAllByRole("alert")).toHaveLength(5);
});

test("the voice joins what was written and stops with the page", async () => {
  let heard = (_: string) => {};
  const stop = vi.fn();
  const { unmount } = render(<VoiceInput onSend={() => {}} onListen={(words) => { heard = words; return stop; }} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox");
  await userEvent.type(field, "Please");
  await userEvent.click(screen.getByRole("button", { name: "Speak" }));
  act(() => heard("book a table"));
  expect(field.value).toBe("Please book a table");
  await userEvent.click(screen.getByRole("button", { name: "Stop listening" }));
  act(() => heard("late words"));
  expect(field.value).toBe("Please book a table");
  await userEvent.click(screen.getByRole("button", { name: "Speak" }));
  unmount();
  expect(stop).toHaveBeenCalledTimes(2);
});

test("a half-written answer never shows raw marks", () => {
  const { container, rerender } = render(<StreamingAnswer streaming text={"It sold **four tim"} />);
  expect(container.querySelector("strong")?.textContent).toBe("four tim");
  rerender(<StreamingAnswer streaming text={"See [the pla"} />);
  expect(container.querySelector(".bora-answer")?.textContent).not.toContain("[");
  rerender(<StreamingAnswer text={"See [this](javascript:alert(1)) and [plan](https://a.co)"} />);
  expect(screen.getAllByRole("link")).toHaveLength(1);
});

test("a frozen card can't come out", async () => {
  function Card() {
    const [frozen, setFrozen] = useState(false);
    return <CardPocket agent={{ name: "Ana" }} last4="4821" spent={5} limit={10} frozen={frozen} onFreeze={setFrozen} />;
  }
  render(<Card />);
  await userEvent.click(screen.getByRole("button", { name: "Take the card out" }));
  await userEvent.click(screen.getByRole("button", { name: /Freeze/ }));
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Take the card out" }).disabled).toBe(true);
});

test("the dock closes with Escape", async () => {
  render(<PopDock items={[{ id: "a", label: "Agents", icon: null, content: "Three agents" }]} />);
  const button = screen.getByRole("button", { name: /Agents/ });
  await userEvent.click(button);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  await userEvent.keyboard("{Escape}");
  expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("the letter comes back with its words when it can't be sent", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const send = vi.fn(offline);
  render(<ContactLetterPage title="Write" to="Acme" reply="Soon" topics={[{ id: "help", label: "Help", icon: null }]} onSend={send} />);
  await userEvent.type(screen.getByRole("textbox", { name: "Your name" }), "Rosa");
  await userEvent.type(screen.getByRole("textbox", { name: "Your message" }), "Hello");
  await userEvent.type(screen.getByRole("textbox", { name: "Your email" }), "rosa@miga.pt");
  await userEvent.click(screen.getByRole("button", { name: "Send the letter" }));
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(send).toHaveBeenCalledWith({ name: "Rosa", topic: "help", email: "rosa@miga.pt", message: "Hello" });
  expect(screen.getByDisplayValue("Hello")).toBeTruthy();
});

test("only people who are awake can be called, also past midnight", async () => {
  const book = vi.fn();
  render(<ContactHoursPage title="Call" day="Tuesday" visitor={{ city: "Lima", utcOffset: -5 }} defaultHour={10} onBook={book} people={[{ id: "ana", name: "Ana", role: "", city: "Lima", utcOffset: -5, from: 8, to: 17 }, { id: "yuki", name: "Yuki", role: "", city: "Tokyo", utcOffset: 9, from: 10, to: 19 }]} />);
  expect(screen.getByRole<HTMLInputElement>("radio", { name: /Yuki/ }).disabled).toBe(true);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "21" } });
  await userEvent.click(screen.getByRole("button", { name: "Talk to Yuki at 21:00" }));
  expect(book).toHaveBeenCalledWith({ person: "yuki", hour: 21 });
  fireEvent.change(screen.getByRole("slider"), { target: { value: "6" } });
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Nobody is up" }).disabled).toBe(true);
});

test("the plane waits for its last part", async () => {
  const launch = vi.fn();
  function Plan() {
    const [done, setDone] = useState(["a"]);
    return <BlueprintPage title="Plan" steps={[{ id: "a", title: "Email" }, { id: "b", title: "Agent" }]} done={done} onDoneChange={setDone} onLaunch={launch} />;
  }
  render(<Plan />);
  const go = screen.getByRole<HTMLButtonElement>("button", { name: "Take off" });
  expect(go.disabled).toBe(true);
  await userEvent.click(screen.getByRole("checkbox", { name: /Agent/ }));
  await userEvent.click(go);
  expect(launch).toHaveBeenCalledOnce();
});
