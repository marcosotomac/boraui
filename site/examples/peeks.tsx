"use client";

import "./peeks.css";
import type { ReactNode } from "react";
import { Button } from "../../registry/boraui/button";
import { CommandMenu } from "../../registry/boraui/command-menu";
import { Dialog } from "../../registry/boraui/dialog";
import { Menu } from "../../registry/boraui/menu";
import { TextField } from "../../registry/boraui/text-field";
import { Toaster } from "../../registry/boraui/toast";

const nothing = () => {};
/** The closed component only brings its styles. The open one beside it is a picture. */
const picture = (styles: ReactNode, open: ReactNode) => <div inert className="peek"><div hidden>{styles}</div>{open}</div>;
const check = <svg className="bora-menu__check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-7" /></svg>;

/** Pieces that live closed are shown open in the gallery. */
export const peeks: Record<string, ReactNode> = {
  menu: picture(
    <Menu trigger="Model" items={[]} />,
    <div className="bora-menu">
      {[["Fast", "Short answers, right away"], ["Balanced", "Everyday work"], ["Deep", "Hard problems, takes longer"]].map(([name, note], index) => (
        <button key={name} type="button" style={index === 1 ? { background: "var(--_subtle)" } : undefined}><span className="bora-menu__text">{name}<small>{note}</small></span>{index === 1 && check}</button>
      ))}
    </div>,
  ),
  "command-menu": picture(
    <CommandMenu open={false} onOpenChange={nothing} commands={[]} hotkey={false} />,
    <div className="bora-command">
      <input placeholder="Search commands" readOnly tabIndex={-1} />
      <div className="bora-command__list">
        <div className="bora-command__group">Chats</div>
        {[["New chat", "N"], ["Archive this chat", ""], ["Go to runs", ""]].map(([label, key], index) => <div key={label} role="option" aria-selected={index === 0}><span className="bora-command__label">{label}</span>{key && <kbd>{key}</kbd>}</div>)}
      </div>
    </div>,
  ),
  dialog: picture(
    <Dialog open={false} onClose={nothing} title="" />,
    <div className="bora-dialog">
      <div className="bora-dialog__panel">
        <h2>Rename project</h2>
        <div className="bora-dialog__description">Everyone on the team sees the new name.</div>
        <div className="bora-dialog__body"><TextField label="Name" defaultValue="Pricing page" /></div>
        <div className="bora-dialog__footer"><Button variant="ghost">Cancel</Button><Button>Rename</Button></div>
      </div>
    </div>,
  ),
  toast: picture(
    <Toaster />,
    <div className="bora-toasts">
      <div className="bora-toast"><div className="bora-toast__text"><strong>Project archived</strong></div><button type="button">Undo</button></div>
      <div className="bora-toast" data-tone="success"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-7" /></svg><div className="bora-toast__text"><strong>Report sent</strong><span>To 3 people on the sales team.</span></div></div>
    </div>,
  ),
};
