"use client";

import { IllustrationJar } from "../../registry/boraui/illustration-jar";
import { IllustrationKites } from "../../registry/boraui/illustration-kites";
import { IllustrationWindmill } from "../../registry/boraui/illustration-windmill";
import type { Examples } from "./shared";

export const scenes: Examples = {
  "illustration-windmill": [["Six models on six sails", <IllustrationWindmill />], ["Other models", <IllustrationWindmill brands={["qwen", "grok", "meta", "minimax", "zai"]} label="A windmill with five other models" />]],
  "illustration-kites": [["Five apps in the evening wind", <IllustrationKites />], ["Three apps", <IllustrationKites apps={["outlook", "teams", "excel"]} label="A creature flying Outlook, Teams and Excel" />]],
  "illustration-jar": [["Point at a light", <IllustrationJar />]],
};
