import { Reel } from "../../../site/reel";

/** The stage for scripts/film.ts. Pages ending in .dev.tsx only exist while developing. */
export default async function ReelPage({ params }: { params: Promise<{ shot: string }> }) {
  return <Reel shot={(await params).shot} />;
}
