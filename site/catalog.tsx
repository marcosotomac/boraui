import { components } from "../content/components";
import { sections, type Section } from "../content/sections";
import { Gallery } from "./gallery";

export function Catalog({ section }: { section: Section }) {
  const items = sections[section].kinds.flatMap((kind) => components.filter((item) => item.kind === kind))
    .map(({ slug, name, kind, description }) => ({ slug, name, kind, description }));
  return <Gallery key={section} section={section} items={items} />;
}
