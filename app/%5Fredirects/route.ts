import { components } from "../../content/components";
import { detailPath, sectionOf } from "../../content/sections";

export const dynamic = "force-static";

/** Every piece once lived under /components. Cloudflare sends those links to where the piece is now. */
export const GET = () => new Response(components
  .filter(({ kind }) => sectionOf(kind) !== "components")
  .map((doc) => `/components/${doc.slug} ${detailPath(doc)} 301\n`).join(""));
