import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { CodeBlock } from "../registry/boraui/code-block";
import { Composer } from "../registry/boraui/composer";
import { Conversation } from "../registry/boraui/conversation";
import { Message } from "../registry/boraui/message";
import { QuestionCard } from "../registry/boraui/question-card";
import { Citation, Sources } from "../registry/boraui/sources";

afterEach(cleanup);

test("a failed send never attaches an earlier file to the next question", async () => {
  const pending = Promise.withResolvers<void>();
  const send = vi.fn().mockReturnValueOnce(pending.promise);
  render(<Composer accept=".pdf" onSend={send} />);
  const field = screen.getByRole("textbox");
  const file = new File(["private"], "contract.pdf");
  fireEvent.paste(field, { clipboardData: { files: [file] } });
  await userEvent.type(field, "Summarize{Enter}Next question");
  await act(async () => pending.reject(new Error("offline")));
  expect(screen.getByRole("alert")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(send).toHaveBeenLastCalledWith({ text: "Next question", files: [] });
});

test("an untouched draft returns after rejection and IME confirmation does not send it", async () => {
  const send = vi.fn().mockRejectedValueOnce(new Error("offline"));
  render(<Composer onSend={send} />);
  const field = screen.getByRole("textbox");
  await userEvent.type(field, "要約");
  fireEvent.keyDown(field, { key: "Enter", isComposing: true });
  expect(send).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByDisplayValue("要約")).toBe(field);
});

test("dictation shows partial words, keeps the final ones and goes out with the draft", async () => {
  const send = vi.fn();
  const stop = vi.fn();
  let heard!: (text: string, final: boolean) => void;
  render(<Composer onSend={send} onDictate={(callback) => { heard = callback; return stop; }} />);
  await userEvent.type(screen.getByRole("textbox"), "Hello");
  await userEvent.click(screen.getByRole("button", { name: "Dictate" }));
  act(() => heard("two wor", false));
  screen.getByDisplayValue("Hello two wor");
  act(() => heard("two words", true));
  act(() => heard("and more", false));
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(stop).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith({ text: "Hello two words and more", files: [] });
  act(() => heard("late", true));
  expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("");
});

test("the transcript renders numeric answers and its empty state without a resize observer", () => {
  const { rerender } = render(<Conversation empty="Start here">{0}</Conversation>);
  expect(screen.getByRole("log").textContent).toBe("0");
  rerender(<Conversation empty="Start here">{[]}</Conversation>);
  expect(screen.getByRole("log").textContent).toBe("Start here");
});

test("answers may use any string value, including a value that resembles a field name", async () => {
  const answer = vi.fn();
  render(<QuestionCard question="Which?" options={[{ value: "__other__", label: "A" }, { value: "b", label: "B" }]} allowOther onAnswer={answer} />);
  await userEvent.click(screen.getByLabelText("A"));
  await userEvent.click(screen.getByRole("button", { name: "Answer" }));
  expect(answer).toHaveBeenCalledWith({ values: ["__other__"], other: undefined });
});

test("feedback waits for the stream to finish and a second click removes the vote", async () => {
  const rate = vi.fn();
  const view = (streaming: boolean) => <Message from="assistant" streaming={streaming} onRate={rate}>Done</Message>;
  const { rerender } = render(view(true));
  expect(screen.queryByRole("button")).toBeNull();
  rerender(view(false));
  await userEvent.dblClick(screen.getByRole("button", { name: "Good answer" }));
  expect(rate.mock.calls).toEqual([["up"], [null]]);
});

test("a bad vote asks why, and the versions stop at both ends", async () => {
  const rate = vi.fn();
  const change = vi.fn();
  render(<Message from="assistant" onRate={rate} reasons={["Too long"]} versions={{ current: 1, total: 2, onChange: change }}>Done</Message>);
  await userEvent.click(screen.getByRole("button", { name: "Bad answer" }));
  await userEvent.click(screen.getByRole("button", { name: "Too long" }));
  expect(rate.mock.calls).toEqual([["down"], ["down", "Too long"]]);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous version" }).disabled).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Next version" }));
  expect(change).toHaveBeenCalledWith(2);
});

test("number keys pick an answer, except while writing one", async () => {
  const answer = vi.fn();
  render(<QuestionCard question="Which?" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} allowOther onAnswer={answer} />);
  screen.getByLabelText("A").focus();
  await userEvent.keyboard("2");
  expect(screen.getByLabelText<HTMLInputElement>("B").checked).toBe(true);
  await userEvent.type(screen.getByRole("textbox"), "1 of each");
  await userEvent.click(screen.getByRole("button", { name: "Answer" }));
  expect(answer).toHaveBeenCalledWith({ values: [], other: "1 of each" });
});

test("only web addresses become links, in the list and in the text", () => {
  const source = { title: "Odd", url: "javascript:alert(1)", snippet: "The words" };
  render(<><Citation number={1} source={source} /><Sources items={[source]} defaultOpen /></>);
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByRole("note", { name: "Source 1: Odd" })).toBeTruthy();
});

test("the code stays exact under its colors, and a note opens on its line", async () => {
  const code = "const url = \"https://a.pe\"; // it's fine\n\nreturn `a\n${b}`;";
  const { container } = render(<CodeBlock code={code} title="a.ts" notes={[{ line: 1, text: "First" }, { line: 3, text: "Third" }]} />);
  expect([...container.querySelectorAll(".bora-code__line")].map((line) => line.textContent).join("")).toBe(code);
  expect(screen.getByRole("note").textContent).toBe("First");
  await userEvent.click(screen.getByRole("button", { name: "Note on line 3" }));
  expect(screen.getByRole("note").textContent).toBe("Third");
});
