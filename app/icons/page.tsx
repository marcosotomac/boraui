import Link from "next/link";
import { installCommand } from "../../content/agent-prompt";
import { sections } from "../../content/sections";
import { CopyCommand } from "../../site/copy-command";
import { IconPicker } from "../../site/icon-picker";
import { sectionData, sectionMeta, StructuredData } from "../../site/seo";

export const metadata = sectionMeta("icons");

export default function Icons() {
  return (
    <div className="wrap catalog">
      <StructuredData graph={sectionData("icons")} />
      <h1>Icons</h1>
      <p className="lead">{sections.icons.description}</p>
      <CopyCommand command={installCommand("agent-icon")} />
      <IconPicker />
      <Link href="/components/agent-icon">View Agent Icon props and usage</Link>
    </div>
  );
}
