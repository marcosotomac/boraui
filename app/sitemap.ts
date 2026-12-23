import type { MetadataRoute } from "next";
import { addresses, picture, SITE } from "../site/seo";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return addresses.map(({ path, card }) => ({ url: path === "/" ? SITE : SITE + path, images: [SITE + picture(card)] }));
}
