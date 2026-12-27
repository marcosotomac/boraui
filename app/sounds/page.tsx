import Link from "next/link";
import { installCommand } from "../../content/agent-prompt";
import { sections } from "../../content/sections";
import { CopyCommand } from "../../site/copy-command";
import { sectionData, sectionMeta, StructuredData } from "../../site/seo";
import { SoundBoard } from "../../site/sound-board";
import "../../site/sounds.css";

export const metadata = sectionMeta("sounds");

export default function Sounds() {
  return (
    <div className="wrap catalog sounds">
      <StructuredData graph={sectionData("sounds")} />
      <header>
        <div><h1>Sounds</h1><p className="lead">{sections.sounds.description}</p></div>
        <div><CopyCommand command={installCommand("ui-sound")} /><Link href="/interactive/ui-sound">Props and usage of UI Sound</Link></div>
      </header>
      <SoundBoard />
    </div>
  );
}
