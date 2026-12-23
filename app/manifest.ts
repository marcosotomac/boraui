import type { MetadataRoute } from "next";

export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BoraUI",
    short_name: "BoraUI",
    description: "Open-source React components for AI agents and the apps around them.",
    start_url: "/",
    display: "browser",
    background_color: "#fbfbfb",
    theme_color: "#18181b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
