import { notFound, redirect } from "next/navigation";
import { components } from "../../../content/components";
import { detailPath, sectionOf } from "../../../content/sections";
import { Documentation } from "../../../site/documentation";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => components.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return components.find((c) => c.slug === slug);
};

export async function generateMetadata({ params }: Props) {
  const doc = await find(params);
  return { title: doc?.name, description: doc?.description };
}

export default async function ComponentPage({ params }: Props) {
  const doc = await find(params);
  if (!doc) notFound();
  if (sectionOf(doc.kind) !== "components") redirect(detailPath(doc));
  return <Documentation doc={doc} />;
}
