import Link from "next/link";
import { installCommand } from "../../content/agent-prompt";
import { sections } from "../../content/sections";
import { CopyCommand } from "../../site/copy-command";
import { IconPicker } from "../../site/icon-picker";

export const metadata = { title: sections.icons.title, description: sections.icons.description };

export default function Icons() {
  return (
    <div className="wrap catalog">
      <h1>Icons</h1>
      <p className="lead">{sections.icons.description}</p>
      <CopyCommand command={installCommand("agent-icon")} />
      <IconPicker />
      <Link href="/components/agent-icon">View Agent Icon props and usage</Link>
    </div>
  );
}
