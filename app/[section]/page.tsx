import { notFound } from "next/navigation";
import { catalogSections, sections } from "../../content/sections";
import { Catalog } from "../../site/catalog";

type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalogSections.map((section) => ({ section }));

async function getSection(params: Props["params"]) {
  const { section } = await params;
  return catalogSections.find((key) => key === section) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { title, description } = sections[await getSection(params)];
  return { title, description };
}

export default async function CatalogPage({ params }: Props) {
  const section = await getSection(params);
  return <Catalog section={section} />;
}
