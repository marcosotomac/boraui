"use client";

import { useState } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { IllustrationMemory } from "../../registry/boraui/illustration-memory";
import { MemoryScreen, type MemorySource } from "../../registry/boraui/memory-screen";
import { SignalTrace } from "../../registry/boraui/signal-trace";
import { SourceDropzone } from "../../registry/boraui/source-dropzone";
import { SourceImport } from "../../registry/boraui/source-import";
import { wait, type Examples } from "./shared";

const sources: MemorySource[] = [
  { id: "policy", name: "Return policy.md", enabled: true, lastMatch: {
    question: "Can I return an opened keyboard?",
    passage: "You can try a keyboard for 30 days. Include the cable and all original keycaps when you send it back.",
  } },
  { id: "shipping", name: "Shipping guide.pdf", enabled: true, lastMatch: {
    question: "Do you ship to Lima?",
    passage: "Orders to Lima arrive in two to four business days. Tracking starts when the courier collects your parcel.",
  } },
  { id: "catalog", name: "Keycap profiles.txt", enabled: true },
  { id: "draft", name: "Unreleased layouts.md", enabled: false },
];

function Memory() {
  const [items, setItems] = useState(sources);
  return (
    <MemoryScreen agent="Atlas" sources={items}
      onAccessChange={(id, enabled) => setItems((list) => list.map((item) => item.id === id ? { ...item, enabled } : item))}
      onImport={async (files) => {
        await wait(900);
        const added = files.map((file) => ({ id: crypto.randomUUID(), name: file.name, enabled: true }));
        setItems((list) => [...added, ...list]);
      }} />
  );
}

function Drop() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="stack">
      <SourceDropzone onFiles={setFiles} />
      <span className="quiet" role="status">{files.length ? `${files.length} selected · Local preview only` : "Files stay on this device"}</span>
    </div>
  );
}

function RetryImport() {
  const [failed, setFailed] = useState(false);
  return <SourceImport agent="Scout" onImport={async () => {
    await wait(700);
    if (!failed) {
      setFailed(true);
      throw new Error("Demo connection lost");
    }
  }} />;
}

export const memory: Examples = {
  "source-dropzone": [["Choose a local file", <Drop />]],
  "source-import": [["Preview only, no upload", <SourceImport agent="Atlas" onImport={() => wait(1200)} />], ["First attempt fails", <RetryImport />]],
  "memory-screen": [["Try a source or add local filenames", <Memory />], ["Read only", <MemoryScreen agent="Scout" sources={[]} />]],
  "signal-trace": [["Retrieving passages", <div style={{ display: "flex", alignItems: "center", gap: 12, maxWidth: "100%" }}><AgentIcon name="memory" size={32} /><SignalTrace label="Retrieving passages" /><AgentMark name="Atlas" size={40} /></div>], ["At rest", <SignalTrace active={false} />]],
  "illustration-memory": [["Gathering passages", <IllustrationMemory />]],
};
