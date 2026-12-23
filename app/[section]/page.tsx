import { notFound } from "next/navigation";
import { catalogSections } from "../../content/sections";
import { Catalog } from "../../site/catalog";
import { sectionData, sectionMeta, StructuredData } from "../../site/seo";

type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalogSections.map((section) => ({ section }));

async function getSection(params: Props["params"]) {
  const { section } = await params;
  return catalogSections.find((key) => key === section) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  return sectionMeta(await getSection(params));
}

export default async function CatalogPage({ params }: Props) {
  const section = await getSection(params);
  return <><StructuredData graph={sectionData(section)} /><Catalog section={section} /></>;
}
