import { notFound } from "next/navigation";
import { components } from "../../../content/components";
import { sectionOf } from "../../../content/sections";
import { Documentation } from "../../../site/documentation";
import { pieceData, pieceMeta, StructuredData } from "../../../site/seo";

type Props = { params: Promise<{ section: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => components
  .map(({ kind, slug }) => ({ section: sectionOf(kind), slug }));

async function find(params: Props["params"]) {
  const { section, slug } = await params;
  return components.find((doc) => doc.slug === slug && sectionOf(doc.kind) === section) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  return pieceMeta(await find(params));
}

export default async function DetailPage({ params }: Props) {
  const doc = await find(params);
  return <><StructuredData graph={pieceData(doc)} /><Documentation doc={doc} /></>;
}
