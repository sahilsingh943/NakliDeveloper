import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { genres } from "../../lib/catalog.ts";
import { Browse } from "./browse.tsx";

type Props = { params: Promise<{ list?: string[] }> };

const MY_LIST = "my-list";

export const dynamicParams = false;

export const generateStaticParams = () => [
  { list: [] },
  { list: [MY_LIST] },
  ...genres.map((g) => ({ list: [g.id] })),
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const list = (await params).list?.[0];
  return { title: list === MY_LIST ? "My List" : (genres.find((g) => g.id === list)?.job ?? "Browse") };
}

export default async function Page({ params }: Props) {
  const list = (await params).list?.[0];
  if (!list || list === MY_LIST) return <Browse list={list ? "my-list" : "home"} />;
  const genre = genres.find((g) => g.id === list);
  if (!genre) notFound();
  return <Browse list={genre.id} />;
}
