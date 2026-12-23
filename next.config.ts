import type { NextConfig } from "next";

const developing = process.env.NODE_ENV === "development";

// The site is plain files, so any host can serve it
export default {
  output: developing ? undefined : "export",
  pageExtensions: developing ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
} satisfies NextConfig;
