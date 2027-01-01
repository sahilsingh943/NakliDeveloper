import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findVideo, videos } from "../../lib/catalog.ts";
import { lookUp } from "../../lib/outside.ts";
import { Watch } from "./watch.tsx";

type Props = { params: Promise<{ id: string }> };

// Videos from someone's own YouTube are not in the catalog. Their pages are made on the first visit.
const find = async (id: string) => findVideo(id) ?? (await lookUp(id));

export const generateStaticParams = () => videos.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find((await params).id))?.title };
}

export default async function Page({ params }: Props) {
  const video = await find((await params).id);
  if (!video) notFound();
  return <Watch key={video.id} video={video} />;
}
