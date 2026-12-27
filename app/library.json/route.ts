import { components } from "../../content/components";
import { detailPath, sectionOf, sections } from "../../content/sections";

export const dynamic = "force-static";

/** What the search of the header knows. It only travels when someone searches. */
export function GET() {
  return Response.json(components.map((item) => ({ name: item.name, path: detailPath(item), part: sections[sectionOf(item.kind)].title, words: `${item.slug} ${item.description}` })));
}
