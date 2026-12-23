import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { components } from "../../../content/components";
import { creator } from "../../../content/creator";
import { isWide } from "../../../content/sections";
import { cards } from "../../../site/seo";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ["creator", ...Object.keys(cards)].map((name) => ({ file: `${name}.png` }));

const LEFT = 480;
const WIDTH = 820;
/** The pictures keep the rounded border of their stage. Here the paper goes on, so it stays out. */
const EDGE = 10;
const jpeg = (file: Buffer) => `data:image/jpeg;base64,${file.toString("base64")}`;

/** The size lives in the first "start of frame" of a JPEG. */
function heightOf(file: Buffer) {
  let at = 2;
  while (file[at + 1] < 0xc0 || file[at + 1] > 0xc2) at += 2 + file.readUInt16BE(at + 2);
  return Math.round((file.readUInt16BE(at + 5) / file.readUInt16BE(at + 7)) * WIDTH);
}

/** The picture of a shared link: the name of the piece, and the piece itself on the same paper. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.png$/, "");
  const card = cards[name] ?? { title: creator.name, text: "AI Software Engineer in Lima. I build AI agents, and the screens that help people trust them.", piece: undefined };
  const picture = card.piece ? await readFile(`mcp/previews/${card.piece}.jpg`) : undefined;
  const height = picture ? heightOf(picture) : 0;
  const whole = components.some((doc) => doc.slug === card.piece && isWide(doc.kind));
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f4f4f4", color: "#18181b" }}>
      <div style={{ display: "flex", position: "absolute", left: LEFT, top: 0, width: 1200 - LEFT, height: 630, overflow: "hidden", justifyContent: whole ? "flex-start" : "center", alignItems: "center" }}>
        {picture
          ? <div style={{ display: "flex", flexShrink: 0, width: WIDTH - 2 * EDGE, height: Math.min(630, height - 2 * EDGE), overflow: "hidden" }}><img src={jpeg(picture)} width={WIDTH} height={height} style={{ flexShrink: 0, margin: -EDGE }} /></div>
          : <img src={jpeg(await readFile(`public${creator.photo}`))} width={420} height={420} style={{ borderRadius: 210, objectFit: "cover" }} />}
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: LEFT, height: "100%", padding: "56px 28px 56px 60px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30 }}>
          <svg width="40" height="40" viewBox="0 0 64 64" fill="none" stroke="#18181b" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 14h30a9 9 0 0 1 0 18H18M8 32h34a9 9 0 0 1 0 18H8" /></svg>
          BoraUI
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 64, lineHeight: 1.04, letterSpacing: "-0.04em" }}>{card.title}</div>
          <div style={{ display: "flex", fontSize: 25, lineHeight: 1.4, color: "#5c5c63" }}>{card.text}</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#5c5c63" }}>boraui.pages.dev</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
