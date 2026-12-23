"use client";

import { useEffect, useState } from "react";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { AppsScreen, type DirectoryApp } from "../../registry/boraui/apps-screen";
import { Button } from "../../registry/boraui/button";
import { LiveScreen, type LiveStep } from "../../registry/boraui/live-screen";
import { MailScreen, type Mail } from "../../registry/boraui/mail-screen";
import { MissionScreen, type MissionScreenProps } from "../../registry/boraui/mission-screen";
import { toast } from "../../registry/boraui/toast";
import { Desktop } from "../desktop";
import { useAcme } from "./acme";
import { wait, type Examples } from "./shared";
import "./screens.css";

const logo = (app: AppName) => <AppLogo app={app} size={17} label={null} />;

const lanes: MissionScreenProps["lanes"] = [
  { agent: "Researcher", role: "Reads and compares", tasks: [
    { id: "r1", title: "Read 31 reviews", start: 8.1, end: 9.75, status: "success", logo: logo("google-drive"), detail: "People love the light and complain about the cable. 19 of 31 mention it.", facts: [{ label: "Sources", value: 31 }], next: "w1" },
    { id: "r2", title: "Compare carriers", start: 11.4, status: "running", logo: logo("google-sheets"), detail: "Four carriers checked so far. Two charge extra for glass.", facts: [{ label: "Carriers", value: "4 of 6" }] },
  ] },
  { agent: "Writer", role: "Finds the words", tasks: [
    { id: "w1", title: "Draft the post", start: 10, end: 11.6, status: "success", logo: logo("notion"), detail: "Second version. It opens with the longer cable.", facts: [{ label: "Length", value: "420 words" }], next: "p1" },
  ] },
  { agent: "Designer", role: "Makes the pictures", tasks: [
    { id: "d1", title: "Three posters", start: 8.6, end: 10.9, status: "success", logo: logo("figma"), detail: "The one with the lamp at dusk fits the post best.", facts: [{ label: "File", value: "Spring lamp" }], next: "p1" },
  ] },
  { agent: "Publisher", role: "Schedules and posts", tasks: [
    { id: "p0", title: "Pick hour", start: 9, end: 9.9, status: "success", logo: logo("instagram"), detail: "Your followers are around at half past six." },
    { id: "p1", title: "Publish post", start: 12.1, status: "waiting", logo: logo("instagram"), detail: "The post and the poster are ready. It can’t be taken back once people see it.", facts: [{ label: "Goes out", value: "Today, 18:30" }, { label: "Reaches", value: "2,140 people" }] },
  ] },
  { agent: "Support", role: "Answers customers", tasks: [
    { id: "s1", title: "Night’s mail", start: 8, end: 9.3, status: "success", logo: logo("gmail"), detail: "23 answers. Two people wrote back to say thanks.", facts: [{ label: "Answered", value: 23 }], next: "b1" },
    { id: "s2", title: "Follow up on 6 orders", start: 11, status: "running", logo: logo("whatsapp"), detail: "Four are on their way. It is asking the shop about the other two.", facts: [{ label: "Orders", value: "4 of 6" }] },
  ] },
  { agent: "Billing", role: "Looks after money", tasks: [
    { id: "b1", title: "Refund two orders", start: 9.6, end: 10.2, status: "success", logo: logo("stripe"), detail: "Both under your $50 limit, so it didn’t need to ask.", facts: [{ label: "Returned", value: "$74.00" }] },
    { id: "b2", title: "Invoices", start: 10.8, end: 11.9, status: "error", logo: logo("excel"), detail: "Two totals differ by $12.40. It needs the original receipts.", facts: [{ label: "Matched", value: "46 of 48" }] },
  ] },
];

function Mission() {
  return (
    <Desktop>
      <MissionScreen
        shell={useAcme("today")}
        title="Today"
        lanes={lanes}
        hours={[8, 14]}
        now={13.2}
        figures={[{ label: "Finished", value: 7 }, { label: "Working", value: 2 }, { label: "Needs you", value: 1 }, { label: "Spent today", value: "$3.18" }]}
        taskActions={(task) => task.status === "waiting" ? <Button size="lg" style={{ width: "100%" }} onClick={() => toast({ title: "It goes out at 18:30", tone: "success" })}>Publish it</Button> : task.status === "error" ? <Button variant="secondary" style={{ width: "100%" }} onClick={() => toast({ title: "Choose the receipts" })}>Add the receipts</Button> : null}
      />
    </Desktop>
  );
}

const directory: DirectoryApp[] = [
  { app: "gmail", category: "Mail and chat", can: "Reads threads and drafts replies", agents: ["Support", "Billing"] },
  { app: "slack", category: "Mail and chat", can: "Answers when someone mentions it", agents: ["Support", "Publisher"] },
  { app: "notion", category: "Files", can: "Looks things up in the handbook", agents: ["Researcher", "Writer", "Support"] },
  { app: "stripe", category: "Money", can: "Checks payments and returns up to $50", agents: ["Billing"] },
  { app: "google-drive", category: "Files", can: "Opens the folders you share with it", agents: ["Researcher", "Writer"] },
  { app: "instagram", category: "Social", can: "Schedules posts once you say yes", agents: ["Publisher"] },
  { app: "outlook", category: "Mail and chat", can: "Reads threads and drafts replies", agents: [] },
  { app: "google-calendar", category: "Planning", can: "Finds a free hour and suggests it", agents: [] },
  { app: "whatsapp", category: "Mail and chat", can: "Tells customers where their order is", agents: [] },
  { app: "figma", category: "Files", can: "Turns a brief into a first poster", agents: [] },
  { app: "shopify", category: "Money", can: "Keeps stock and orders up to date", agents: [] },
  { app: "linear", category: "Planning", can: "Opens issues with steps to repeat them", agents: [] },
  { app: "github", category: "Planning", can: "Reads issues and links to them", agents: [] },
  { app: "linkedin", category: "Social", can: "Schedules posts once you say yes", agents: [] },
  { app: "excel", category: "Files", can: "Fills in sheets and checks totals", agents: [] },
  { app: "salesforce", category: "Money", can: "Notes down what each customer said", agents: [] },
];
function Apps() {
  const [apps, setApps] = useState(directory);
  return (
    <Desktop>
      <AppsScreen
        shell={useAcme("apps")}
        apps={apps}
        onManage={() => toast({ title: "Open its permissions here" })}
        onConnect={async (item) => { await wait(1200); setApps((all) => all.map((other) => (other.app === item.app ? { ...other, agents: ["Support"] } : other))); }}
      />
    </Desktop>
  );
}

const inbox: Mail[] = [
  { id: "1", from: "Marta Leal", address: "marta@lojaleal.example", subject: "Forty lamps for our Lisbon shop", time: "09:12", app: "gmail", state: "you", note: "can’t promise a price for forty. Your last deal this size had 18% off.",
    body: ["Hi Ana,", "We sold the twelve lamps in nine days, and people keep asking. We’d like forty more for the spring window, ideally before the 14th.", "Is there anything you can do on the price for that amount?", "Marta"] },
  { id: "2", from: "Jonas Weber", address: "jonas@weber.example", subject: "The glass arrived cracked", time: "08:47", app: "gmail", state: "ready", note: "found the order and a new glass in stock. It can leave today.",
    body: ["Hello,", "My lamp came this morning and the glass has a crack near the base. The rest is fine. Can I get a new glass?", "Jonas"],
    drafts: [{ label: "Warm", text: "Hi Jonas,\n\nI’m sorry, that’s a sad thing to unwrap. A new glass leaves today and should reach you on Thursday. Keep the cracked one, there’s nothing to send back.\n\nAna" }, { label: "Short", text: "Hi Jonas,\n\nSorry about that. A new glass leaves today and arrives on Thursday. No need to return the old one.\n\nAna" }] },
  { id: "3", from: "Petit Bureau", address: "compta@petitbureau.example", subject: "Invoice 2041, new address", time: "08:20", app: "outlook", state: "ready", note: "changed the address and attached the new invoice from Stripe.",
    body: ["Bonjour,", "We moved offices last month. Could you send invoice 2041 again with the new address?"],
    drafts: [{ label: "Short", text: "Hello,\n\nHere is invoice 2041 with your new address. Good luck with the move.\n\nAna" }, { label: "Formal", text: "Dear team,\n\nPlease find attached invoice 2041, updated with your new address.\n\nKind regards,\nAna Ruiz" }] },
  { id: "4", from: "Inés Prado", address: "ines@prado.example", subject: "Where is my order?", time: "07:58", app: "gmail", state: "done", note: "sent her the tracking link", body: ["Hi, it’s been five days. Do you know where my lamp is?"] },
  { id: "5", from: "Oak & Wire", address: "hello@oakwire.example", subject: "June cable prices", time: "07:31", app: "outlook", state: "done", note: "saved the list in Drive", body: ["The new price list is attached. Nothing changes for the two metre cable."] },
  { id: "6", from: "Tomás Gil", address: "tomas@gil.example", subject: "Thank you", time: "06:44", app: "gmail", state: "done", note: "said you’re welcome", body: ["The new shade fits perfectly. Thank you for being so quick."] },
];
function MailDemo() {
  const [mails, setMails] = useState(inbox);
  const finish = (id: string, note: string) => setMails((all) => all.map((mail) => (mail.id === id ? { ...mail, state: "done", note } : mail)));
  return (
    <Desktop>
      <MailScreen shell={useAcme("mail")} agent="Support" mails={mails} onDone={(id) => finish(id, "filed it")} onSend={async (id) => { await wait(1100); finish(id, "sent your answer"); }} />
    </Desktop>
  );
}

const steps: LiveStep[] = [
  { id: "open", label: "Opens the supplier’s portal", at: [38, 14] },
  { id: "month", label: "Chooses May", at: [31, 33], click: true },
  { id: "find", label: "Finds the two missing invoices", at: [58, 53] },
  { id: "first", label: "Selects the first one", at: [7, 52], click: true },
  { id: "second", label: "And the second", at: [7, 72], click: true },
  { id: "get", label: "Downloads both", at: [79, 32], click: true },
];
const invoices = [["2038", "2 May", "Cables, 60 units", "$312.00"], ["2041", "9 May", "Glass, 24 units", "$486.40"], ["2046", "17 May", "Brass rings", "$128.00"], ["2052", "28 May", "Glass, 12 units", "$255.60"]];
function Live() {
  const [step, setStep] = useState(0);
  const [driving, setDriving] = useState(false);
  const [mine, setMine] = useState<string[]>([]);
  useEffect(() => {
    if (driving) return;
    const timer = setTimeout(() => setStep((now) => (now >= steps.length ? 0 : now + 1)), step >= steps.length ? 6000 : 2600);
    return () => clearTimeout(timer);
  }, [step, driving]);
  const picked = new Set([...mine, ...(step > 3 ? ["2041"] : []), ...(step > 4 ? ["2052"] : [])]);
  return (
    <Desktop>
      <LiveScreen
        shell={useAcme("a-billing")}
        title="Billing is in a browser"
        agent="Billing"
        goal="Bring the two invoices missing from May"
        steps={steps}
        step={step}
        url="portal.oakwire.example/invoices"
        driving={driving}
        onDrivingChange={setDriving}
        result={<div className="oak__result">{logo("google-drive")}<span><strong>2 invoices saved</strong>In Drive, inside May</span></div>}
      >
        <div className="oak">
          <div className="oak__top"><strong>Oak &amp; Wire</strong><span>Orders</span><span data-on>Invoices</span><span>Help</span></div>
          <h4>Your invoices</h4>
          <div className="oak__tools"><div>{["April", "May", "June"].map((month) => <span key={month} data-on={month === (step > 1 ? "May" : "June") || undefined}>{month}</span>)}</div><button type="button" data-on={picked.size > 0 || undefined}>{step >= steps.length ? "Downloaded" : picked.size ? `Download ${picked.size}` : "Download"}</button></div>
          <div className="oak__rows" key={step > 1 ? "may" : "june"}>
            {step > 1 ? invoices.map(([id, day, what, sum]) => (
              <button type="button" key={id} aria-pressed={picked.has(id)} data-found={(step > 2 && (id === "2041" || id === "2052")) || undefined} onClick={() => setMine((all) => (all.includes(id) ? all.filter((other) => other !== id) : [...all, id]))}><i /><b>{id}</b><span>{day}</span><span>{what}</span><b>{sum}</b></button>
            )) : <p>No invoices in June yet.</p>}
          </div>
        </div>
      </LiveScreen>
    </Desktop>
  );
}

export const screens: Examples = {
  "mission-screen": [["Pull the clock back", <Mission />]],
  "apps-screen": [["Point at an agent or an app", <Apps />]],
  "mail-screen": [["Answer the morning’s mail", <MailDemo />]],
  "live-screen": [["Watch, then take over", <Live />]],
};
